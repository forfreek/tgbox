import { readEntryReportSettings, saveEntryReportSettingsAudited } from "@tgbox/db";
import { disabledEntryReportSettings, EntryReportSettings } from "@tgbox/shared";
import type { Actor, CoreContext } from "./context.ts";

/** No process cache: every API operation reads the primary D1 row. Invalid storage fails closed. */
export async function loadEntryReportSettings(ctx: Pick<CoreContext, "db">) {
  const raw = await readEntryReportSettings(ctx.db);
  try {
    const parsed = EntryReportSettings.safeParse(
      raw === null ? disabledEntryReportSettings : JSON.parse(raw),
    );
    return { raw, value: parsed.success ? parsed.data : disabledEntryReportSettings };
  } catch {
    return { raw, value: disabledEntryReportSettings };
  }
}

/** Server-only operation, like updateSettings: the admin adapter must authenticate first. */
export async function saveEntryReportSettings(
  ctx: CoreContext,
  input: unknown,
  actor: Actor,
  readiness: { identitySecret?: string; sessionSecret?: string; turnstileSecret?: string },
  expectedRaw?: string | null,
) {
  const result = EntryReportSettings.safeParse(input);
  if (!result.success) return { ok: false as const, error: "invalid" as const };
  const s = result.data;
  if (
    (s.enabled &&
      ((readiness.identitySecret?.length ?? 0) < 32 ||
        (readiness.sessionSecret?.length ?? 0) < 32 ||
        readiness.identitySecret === readiness.sessionSecret)) ||
    (s.turnstileEnabled && !readiness.turnstileSecret)
  ) {
    return { ok: false as const, error: "not_configured" as const };
  }
  if (
    !(await saveEntryReportSettingsAudited(
      ctx.db,
      JSON.stringify(s),
      actor,
      ctx.now(),
      expectedRaw,
    ))
  )
    return { ok: false as const, error: "conflict" as const };
  return { ok: true as const };
}
