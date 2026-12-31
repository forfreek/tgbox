import {
  type Entry,
  getEntryWithStats,
  type HealthSource,
  listEntryHealth,
  readHealthSources,
  recordFunctionCheck,
  recordHealthObservation,
  recordHealthSource,
  recordIdentityReview,
  unverifiedHealth,
} from "@tgbox/db";
import { FunctionCheck, IdentityReview, nextHealthSource } from "@tgbox/shared";
import {
  type EntrySnapshot,
  fetchEntrySnapshot,
  type SnapshotOptions,
  type SnapshotSourceResult,
} from "@tgbox/telegram";
import type { Actor, CoreContext } from "./context.ts";

export const healthResultRank = {
  parsed: 0,
  transport_error: 1,
  parse_error: 1,
  server_error: 1,
  rate_limited: 2,
};
export type SourceResults = Partial<Record<HealthSource, SnapshotSourceResult>>;
export function mergeSourceResults(target: SourceResults, observed: SourceResults) {
  for (const source of ["tme_profile", "tme_preview"] as const) {
    const next = observed[source],
      old = target[source];
    if (
      next &&
      (!old ||
        healthResultRank[next.outcome] > healthResultRank[old.outcome] ||
        (healthResultRank[next.outcome] === healthResultRank[old.outcome] &&
          (next.retryAfterMs ?? 0) > (old.retryAfterMs ?? 0)))
    )
      target[source] = next;
  }
}
export type HealthTrigger =
  | "bot_submit"
  | "profile_control"
  | "submission"
  | "submission_approve"
  | "admin_preview"
  | "admin_add"
  | "admin_refresh"
  | "review_preview"
  | "cron_refresh"
  | "cron_avatar"
  | "interactive";
export function sourceFailureLogger(
  trigger: HealthTrigger,
): NonNullable<SnapshotOptions["onSourceResult"]> {
  return (source, result) => {
    if (result.outcome === "parsed") {
      if (result.diagnostic?.retryOf)
        console.info({
          event: "health_source_retry_result",
          subject: `health_source_v1:${source}`,
          observedAt: result.at,
          outcome: result.outcome,
          trigger,
          source,
          ...result.diagnostic,
        });
      return;
    }
    console.warn({
      event: "health_source_failure",
      subject: `health_source_v1:${source}`,
      source,
      trigger,
      observedAt: result.at,
      outcome: result.outcome,
      retryAfterMs: result.retryAfterMs ?? null,
      parserVersion: "tme-profile-v2",
      ...result.diagnostic,
    });
  };
}
// A malformed submission is only a signal about that page until a separate
// known channel fails. Never return a control profile as the submitted resource.
async function confirmProfileFailure(ctx: CoreContext, failed: SnapshotSourceResult) {
  const target = failed.diagnostic?.target === "telegram" ? "durov" : "telegram";
  const control = await fetchEntrySnapshot(target, {
    fetch: ctx.fetch,
    now: new Date(ctx.now()),
    knownKind: "channel",
    needCreatedAt: false,
    purpose: "avatar",
    onSourceResult: sourceFailureLogger("profile_control"),
  });
  const result = control.sourceResults.tme_profile;
  // A placeholder, redirect or 404 is not proof of recovery or an outage.
  const decision =
    result && result.outcome !== "parsed"
      ? "backoff"
      : control.liveness === "active" && control.kind === "channel"
        ? "healthy"
        : "inconclusive";
  console.info({
    event: "health_profile_control",
    subject: "health_source_v1:tme_profile",
    source: "tme_profile",
    observedAt: result?.at,
    httpStatus: result?.diagnostic?.httpStatus,
    durationMs: result?.diagnostic?.durationMs,
    outcome: result?.outcome,
    pageShape: control.profile?.pageShape,
    checkId: failed.diagnostic?.checkId,
    controlCheckId: result?.diagnostic?.checkId,
    target,
    decision,
  });
  return { decision, result, subrequests: control.subrequests };
}

export async function saveSourceResults(
  ctx: Pick<CoreContext, "db">,
  controls: Awaited<ReturnType<typeof readHealthSources>>,
  results: SourceResults,
  trigger: HealthTrigger = "interactive",
) {
  let subrequests = 0;
  for (const source of ["tme_profile", "tme_preview"] as const) {
    const result = results[source];
    if (result) {
      const saved = await recordHealthSource(ctx.db, source, controls[source], result);
      subrequests += saved.subrequests;
      if (saved.accepted && result.outcome === "parsed" && controls[source].state.failures > 0) {
        console.info({
          event: "health_source_recovered",
          subject: `health_source_v1:${source}`,
          eventId: `health_source_v1:${source}:${result.at}:accessible`,
          source,
          trigger,
          observedAt: result.at,
          previousFailures: controls[source].state.failures,
          previousFailureAt: controls[source].state.lastObservedAt,
          notBefore: 0,
          ...result.diagnostic,
        });
      }
      if (result.outcome !== "parsed") {
        const next = nextHealthSource(controls[source].state, result);
        console.info({
          event: "health_source_backoff",
          subject: `health_source_v1:${source}`,
          source,
          trigger,
          observedAt: result.at,
          checkId: result.diagnostic?.checkId,
          accepted: saved.accepted,
          proposedFailures: next.failures,
          proposedNotBefore: next.notBefore,
        });
      }
    }
  }
  return subrequests;
}
/** Used by interactive acquisition as well as submission previews; the server owns the clock. */
export async function fetchResourceSnapshot(
  ctx: CoreContext,
  username: string,
  options: Omit<
    SnapshotOptions,
    "fetch" | "now" | "cooldowns" | "onSourceResult" | "retryIncompleteProfile"
  > & {
    trigger?: HealthTrigger;
  },
) {
  const trigger = options.trigger ?? "interactive";
  const controls = await readHealthSources(ctx.db);
  const snapshot = await fetchEntrySnapshot(username, {
    ...options,
    retryIncompleteProfile: trigger === "bot_submit" && options.knownKind === null,
    onSourceResult: sourceFailureLogger(trigger),
    fetch: ctx.fetch,
    now: new Date(ctx.now()),
    cooldowns: {
      tme_profile: controls.tme_profile.state.notBefore,
      tme_preview: controls.tme_preview.state.notBefore,
    },
  });
  const profile = snapshot.sourceResults.tme_profile;
  const results = { ...snapshot.sourceResults };
  const control =
    (trigger === "bot_submit" || trigger === "submission" || trigger === "interactive") &&
    profile?.outcome === "parse_error" &&
    profile.retryAfterMs === undefined &&
    !profile.diagnostic?.responseStructure?.hasChallengeMarker &&
    !profile.diagnostic?.responseStructure?.hasRateLimitText
      ? await confirmProfileFailure(ctx, profile)
      : undefined;
  if (control) {
    snapshot.subrequests += control.subrequests;
    if (control.decision === "inconclusive" || !control.result) delete results.tme_profile;
    else results.tme_profile = control.result;
  }
  await saveSourceResults(ctx, controls, results, control ? "profile_control" : trigger);
  return snapshot;
}
export async function saveEntryObservation(
  ctx: Pick<CoreContext, "db">,
  entry: Pick<Entry, "id" | "username" | "kind">,
  snapshot: EntrySnapshot,
) {
  if (!snapshot.health)
    return { accepted: false, publicState: null, rowsWritten: 0, subrequests: 0 };
  return recordHealthObservation(ctx.db, entry.id, {
    ...snapshot.health,
    targetUsername: entry.username,
    expectedKind: entry.kind,
  });
}
export async function currentEntryHealth(ctx: Pick<CoreContext, "db">, id: number) {
  return (await listEntryHealth(ctx.db, [id])).get(id) ?? unverifiedHealth();
}

function requireHuman(actor: Actor) {
  if (actor === "system")
    throw new Error("Human verification requires an authenticated administrator");
}
export async function verifyEntryFunction(
  ctx: CoreContext,
  input: {
    id: number;
    expectedRevision: number;
    result: "responded" | "no_response" | "reported_issue";
    action: string;
    scope: string;
    note: string;
    actor: Actor;
  },
) {
  requireHuman(input.actor);
  const row = await getEntryWithStats(ctx.db, input.id);
  if (row?.entry.kind !== "bot") return { ok: false as const, error: "not_bot" as const };
  const record = FunctionCheck.parse({
    observationId: crypto.randomUUID(),
    targetUsername: row.entry.username,
    observedAt: ctx.now(),
    result: input.result,
    action: input.action,
    scope: input.scope,
    note: input.note,
    actor: input.actor,
  });
  const saved = await recordFunctionCheck(ctx.db, input.id, record, input.expectedRevision);
  return saved.accepted
    ? { ok: true as const }
    : { ok: false as const, error: "conflict" as const };
}
export async function confirmEntryIdentity(
  ctx: CoreContext,
  input: { id: number; expectedRevision: number; scope: string; note: string; actor: Actor },
) {
  requireHuman(input.actor);
  const row = await getEntryWithStats(ctx.db, input.id);
  if (!row) return { ok: false as const, error: "not_found" as const };
  const record = IdentityReview.parse({
    observationId: crypto.randomUUID(),
    targetUsername: row.entry.username,
    expectedKind: row.entry.kind,
    observedAt: ctx.now(),
    action: "confirm_identity",
    scope: input.scope,
    note: input.note,
    actor: input.actor,
  });
  const saved = await recordIdentityReview(ctx.db, input.id, input.expectedRevision, record);
  return saved.accepted
    ? { ok: true as const }
    : { ok: false as const, error: "conflict" as const };
}
