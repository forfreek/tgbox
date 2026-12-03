export type ReportConfig = {
  enabled: boolean;
  turnstileEnabled: boolean;
  sitekey: string | null;
  action: "entry_report";
};
export async function reportRequest(path: string, body?: unknown, initData?: string | null) {
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(path, {
      method: body === undefined ? "GET" : "POST",
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(initData ? { "X-Telegram-Init-Data": initData } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const value: unknown = await response.json();
    if (!value || typeof value !== "object") throw new Error("bad_response");
    return { response, value: value as Record<string, unknown> };
  } finally {
    clearTimeout(timer);
  }
}
export async function loadReportConfig(): Promise<ReportConfig> {
  const { response, value } = await reportRequest("/api/reports/config");
  if (
    !response.ok ||
    typeof value.enabled !== "boolean" ||
    typeof value.turnstileEnabled !== "boolean" ||
    value.action !== "entry_report" ||
    (value.sitekey !== null && typeof value.sitekey !== "string") ||
    (value.turnstileEnabled && !value.sitekey)
  )
    throw new Error("bad_config");
  return value as ReportConfig;
}
/** Retain one idempotency key for an unchanged draft, including an ambiguous network failure. */
export class ReportDraft {
  private value = "";
  private id = "";
  request(entryId: number, reason: string, note: string, expectedUsername?: string) {
    const draft = {
        entryId,
        reason,
        note: note.trim(),
        ...(expectedUsername ? { expectedUsername } : {}),
      },
      value = JSON.stringify(draft);
    if (value !== this.value) {
      this.value = value;
      this.id = crypto.randomUUID();
    }
    return { ...draft, requestId: this.id };
  }
}
