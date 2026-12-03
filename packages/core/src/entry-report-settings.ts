import { readEntryReportSettings, writeEntryReportSettings } from "@tgbox/db";
import { disabledEntryReportSettings, EntryReportSettings } from "@tgbox/shared";
import { audit } from "./audit.ts";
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

/** Server-only operation, like updateSettings: the future admin adapter must authenticate first. */
export async function saveEntryReportSettings(
  ctx: CoreContext,
  input: unknown,
  actor: Actor,
  readiness: { identitySecret?: string; sessionSecret?: string; turnstileSecret?: string },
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
  await writeEntryReportSettings(ctx.db, JSON.stringify(s), ctx.now());
  await audit(ctx, actor, "settings.update", "settings:entry_report", s);
  return { ok: true as const };
}
