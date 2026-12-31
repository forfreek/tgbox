import {
  type ActivityTier,
  type EntryKind,
  entryKinds,
  HEALTH_POLICY_VERSION,
  type HealthObservation,
  type HealthSourceResult,
  healthRedirectTarget,
  type Liveness,
  type PostView,
} from "@tgbox/shared";
import { activityTier } from "./activity.ts";
import { parseChannelPage, parseCreatedAt } from "./channel.ts";
import { detectLanguage } from "./language.ts";
import { classifyLiveness, usernameFromPage } from "./liveness.ts";
import { type Profile, type ProfileKind, parseProfile } from "./profile.ts";
import { profileEvidence } from "./profile-evidence.ts";
import {
  cacheSignals,
  profileSignals,
  responseMediaType,
  responseStructure,
} from "./response-diagnostics.ts";

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const TIMEOUT_MS = 8_000;
type Fetch = (input: string, init?: RequestInit) => Promise<Response>;
type Source = "tme_profile" | "tme_preview";
export type SourceDiagnostic = {
  checkId: string;
  retryOf?: string;
  repeatedIncomplete?: boolean;
  cache?: ReturnType<typeof cacheSignals>;
  page?: ReturnType<typeof profileSignals> & {
    shape: Profile["pageShape"] | null;
    kind: ProfileKind | null;
  };
  requestStartedAt: number;
  target: string;
  requestKind: "profile" | "preview" | "first_post";
  httpStatus: number | null;
  phase: "fetch" | "body";
  durationMs: number;
  errorName: "TimeoutError" | "AbortError" | "TypeError" | "Error" | null;
  errorCode: string | null;
  responseMediaType?: ReturnType<typeof responseMediaType>;
  responseStructure?: ReturnType<typeof responseStructure>;
  evidence?: ReturnType<typeof profileEvidence>;
};
export type SnapshotSourceResult = HealthSourceResult & { diagnostic?: SourceDiagnostic };
export type SnapshotOptions = {
  fetch: Fetch;
  now: Date;
  knownKind: EntryKind | null;
  needCreatedAt: boolean;
  purpose?: "full" | "avatar";
  retryIncompleteProfile?: boolean;
  onSourceResult?: (source: Source, result: SnapshotSourceResult) => void;
  cooldowns?: Partial<Record<Source, number>>;
};
export type EntrySnapshot = {
  liveness: Liveness;
  kind: ProfileKind | null;
  profile: Profile | null;
  posts: PostView[] | null;
  createdAt: string | null;
  lang: string | null;
  activityTier: ActivityTier | null;
  subrequests: number;
  rateLimited: boolean;
  health: HealthObservation | null;
  sourceResults: Partial<Record<Source, SnapshotSourceResult>>;
  deferredUntil: number | null;
};
type Page = {
  status: number;
  html: string;
  redirected: boolean;
  redirectTarget?: string;
  retryAfterMs?: number;
} | null;
export async function fetchEntrySnapshot(
  username: string,
  options: SnapshotOptions,
): Promise<EntrySnapshot> {
  const at = options.now.getTime();
  let subrequests = 0;
  let rateLimited = false;
  let diagnostic: SourceDiagnostic;
  async function get(path: string, requestKind: SourceDiagnostic["requestKind"]): Promise<Page> {
    const started = Date.now();
    diagnostic = {
      checkId: crypto.randomUUID(),
      requestStartedAt: started,
      target: username.toLowerCase(),
      requestKind,
      httpStatus: null,
      phase: "fetch",
      durationMs: 0,
      errorName: null,
      errorCode: null,
    };
    subrequests++;
    try {
      const res = await options.fetch(`https://t.me${path}`, {
        headers: { "user-agent": USER_AGENT, "accept-language": "en" },
        redirect: "manual",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      diagnostic.httpStatus = res.status;
      if (requestKind === "profile") diagnostic.cache = cacheSignals(res.headers);
      diagnostic.responseMediaType = responseMediaType(res.headers.get("content-type"));
      if (res.status === 429) rateLimited = true;
      const redirected = res.status >= 300 && res.status < 400;
      const header = res.headers.get("retry-after");
      const delay =
        header === null
          ? undefined
          : /^\d+$/.test(header)
            ? Number(header) * 1000
            : Math.max(0, Date.parse(header) - at);
      const retryAfterMs =
        delay !== undefined && Number.isSafeInteger(delay) && delay >= 0 ? delay : undefined;
      if (!redirected) diagnostic.phase = "body";
      return {
        status: res.status,
        html: redirected ? "" : await res.text(),
        redirected,
        redirectTarget:
          redirected && res.headers.has("location")
            ? healthRedirectTarget(res.headers.get("location") ?? "")
            : undefined,
        retryAfterMs,
      };
    } catch (error) {
      // No arbitrary messages, stacks, URLs, response bodies or headers enter diagnostics.
      const name = error instanceof Error || error instanceof DOMException ? error.name : "Error";
      diagnostic.errorName =
        name === "TimeoutError" || name === "AbortError" || name === "TypeError" ? name : "Error";
      const cause = error instanceof Error ? error.cause : null;
      const code =
        error && typeof error === "object" && "code" in error
          ? error.code
          : cause && typeof cause === "object" && "code" in cause
            ? cause.code
            : null;
      diagnostic.errorCode =
        typeof code === "string" &&
        [
          "ECONNRESET",
          "ECONNREFUSED",
          "ETIMEDOUT",
          "ENOTFOUND",
          "EAI_AGAIN",
          "UND_ERR_CONNECT_TIMEOUT",
          "UND_ERR_SOCKET",
        ].includes(code)
          ? code
          : null;
      return null;
    } finally {
      diagnostic.durationMs = Math.max(0, Date.now() - started);
    }
  }
  const snapshot: EntrySnapshot = {
    liveness: "unknown",
    kind: null,
    profile: null,
    posts: null,
    createdAt: null,
    lang: null,
    activityTier: null,
    subrequests: 0,
    rateLimited: false,
    health: null,
    sourceResults: {},
    deferredUntil: null,
  };
  if ((options.cooldowns?.tme_profile ?? 0) > at) {
    snapshot.deferredUntil = options.cooldowns?.tme_profile ?? null;
    return snapshot;
  }
  const sourceResult = (source: Source, page: Page, malformed = false): SnapshotSourceResult => {
    if (page?.status === 200 && malformed) {
      diagnostic.responseStructure = responseStructure(page.html);
      if (source === "tme_profile") {
        diagnostic.evidence = profileEvidence(page.html, username);
      }
    }
    const result: SnapshotSourceResult = {
      at,
      outcome: !page
        ? "transport_error"
        : page.status === 429
          ? "rate_limited"
          : page.status >= 500 || page.status === 403 || page.status === 401
            ? "server_error"
            : malformed
              ? "parse_error"
              : "parsed",
      retryAfterMs: page?.retryAfterMs,
      diagnostic: { ...diagnostic },
    };
    options.onSourceResult?.(source, result);
    return result;
  };
  async function readProfile(retryOf?: string) {
    // The trailing slash requests the same public profile through a distinct URL.
    const page = await get(`/${username}${retryOf ? "/" : ""}`, "profile");
    if (retryOf) diagnostic.retryOf = retryOf;
    const html = page?.status === 200 ? page.html : null;
    const sameTarget =
      html !== null && usernameFromPage(html).toLowerCase() === username.toLowerCase();
    const profile = html !== null && (!retryOf || sameTarget) ? parseProfile(html, username) : null;
    if (html !== null && (retryOf || profile?.pageShape === "malformed")) {
      diagnostic.page = {
        ...profileSignals(html, sameTarget),
        shape: profile?.pageShape ?? null,
        kind: profile?.kind ?? null,
      };
    }
    // A redirect or unrelated 4xx on retry cannot establish a recovered source.
    const malformed = html !== null ? !profile || profile.pageShape === "malformed" : !!retryOf;
    const result = sourceResult("tme_profile", page, malformed);
    const structure = result.diagnostic?.responseStructure;
    const incomplete =
      sameTarget &&
      structure?.hasTelegramResolve &&
      result.diagnostic?.responseMediaType === "text/html" &&
      page?.retryAfterMs === undefined &&
      structure?.exactProfileContainer &&
      !structure.hasProfileTitle &&
      !structure.hasProfileExtra &&
      !structure.hasProfilePhoto &&
      !structure.hasChallengeMarker &&
      !structure.hasRateLimitText;
    return { page, profile, result, incomplete };
  }
  let attempt = await readProfile();
  if (options.retryIncompleteProfile && attempt.incomplete) {
    attempt = await readProfile(attempt.result.diagnostic?.checkId);
    // Keep the final result for the single independent control check in core.
    if (attempt.incomplete && attempt.result.diagnostic)
      attempt.result.diagnostic.repeatedIncomplete = true;
  }
  const { page: profilePage, profile, result } = attempt;
  snapshot.profile = profile;
  snapshot.sourceResults.tme_profile = result;
  const verdict = classifyLiveness({
    profileResponse: profile ? profilePage : null,
    previousKind: options.knownKind,
  });
  const shape = profile?.pageShape ?? null;
  let previewUnavailable = false;
  if (options.purpose !== "avatar" && verdict.liveness === "active" && verdict.kind === "channel") {
    if ((options.cooldowns?.tme_preview ?? 0) > at) previewUnavailable = true;
    else {
      const preview = await get(`/s/${username}`, "preview");
      const page = preview?.status === 200 ? parseChannelPage(preview.html) : null;
      const structured =
        page?.hasPreview ||
        (preview?.status === 200 && parseProfile(preview.html, username).pageShape !== "malformed");
      snapshot.sourceResults.tme_preview = sourceResult(
        "tme_preview",
        preview,
        preview?.status === 200 && !structured,
      );
      previewUnavailable = !page?.hasPreview;
      if (page?.hasPreview) {
        snapshot.posts = page.posts;
        snapshot.activityTier = activityTier(page.posts, options.now);
        if (options.needCreatedAt) {
          const first = await get(`/s/${username}/1`, "first_post");
          const firstResult = sourceResult("tme_preview", first);
          if (firstResult.outcome !== "parsed") snapshot.sourceResults.tme_preview = firstResult;
          if (first?.status === 200) snapshot.createdAt = parseCreatedAt(first.html);
        }
      }
    }
  }
  if (
    options.purpose !== "avatar" &&
    verdict.liveness === "active" &&
    verdict.kind === "group" &&
    options.needCreatedAt &&
    (options.cooldowns?.tme_preview ?? 0) <= at
  ) {
    const first = await get(`/${username}/1?embed=1&mode=tme`, "first_post");
    snapshot.sourceResults.tme_preview = sourceResult("tme_preview", first);
    if (first?.status === 200) snapshot.createdAt = parseCreatedAt(first.html);
  }
  snapshot.liveness = verdict.liveness;
  snapshot.kind = verdict.kind;
  if (verdict.liveness !== "not_found" && verdict.liveness !== "banned" && snapshot.profile) {
    const lang = detectLanguage(
      [
        snapshot.profile.title,
        snapshot.profile.description,
        ...(snapshot.posts ?? []).map((p) => p.text),
      ].join("\n"),
    );
    snapshot.lang = lang === "und" ? null : lang;
  }
  const expectedKind = options.knownKind ?? entryKinds.find((k) => k === verdict.kind);
  if (expectedKind && options.purpose !== "avatar") {
    const recognized = verdict.liveness === "active" && verdict.kind === expectedKind;
    const changed = verdict.liveness === "type_changed";
    const reason = recognized
      ? "profile_recognized"
      : changed
        ? "kind_mismatch"
        : !profilePage
          ? "transport_error"
          : profilePage.status === 429
            ? "rate_limited"
            : profilePage.redirected
              ? "profile_redirect"
              : profilePage.status !== 200
                ? "http_error"
                : shape === "view"
                  ? "view_placeholder"
                  : shape === "contact"
                    ? "contact_placeholder"
                    : "parse_error";
    snapshot.health = {
      observationId: crypto.randomUUID(),
      targetUsername: username.toLowerCase(),
      expectedKind,
      startedAt: at,
      completedAt: Math.max(at, Date.now()),
      parserVersion: "tme-profile-v2",
      policyVersion: HEALTH_POLICY_VERSION,
      outcome: recognized ? "recognized" : changed ? "identity_changed" : "uncertain",
      reason,
      httpStatus: profilePage?.status ?? null,
      pageShape: shape,
      detectedKind: snapshot.profile?.kind ?? null,
      previewUnavailable,
      ...(profilePage?.redirectTarget ? { redirectTarget: profilePage.redirectTarget } : {}),
      ...(profilePage?.retryAfterMs !== undefined
        ? { retryAfterMs: profilePage.retryAfterMs }
        : {}),
    };
  }
  snapshot.subrequests = subrequests;
  snapshot.rateLimited = rateLimited;
  return snapshot;
}
