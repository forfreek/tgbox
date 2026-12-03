import { afterEach, expect, test, vi } from "vitest";
import { loadReportConfig, ReportDraft, reportRequest } from "./report-client.ts";

afterEach(() => vi.unstubAllGlobals());
test("an unchanged failed draft retains its request ID; edits get a new ID", () => {
  const draft = new ReportDraft(),
    first = draft.request(1, "gone", " note ");
  expect(draft.request(1, "gone", "note")).toEqual(first);
  expect(draft.request(1, "changed", "note").requestId).not.toBe(first.requestId);
  expect(draft.request(2, "gone", "note").requestId).not.toBe(first.requestId);
});
test("runtime config rejects incomplete or inconsistent verification data", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        enabled: true,
        turnstileEnabled: true,
        sitekey: null,
        action: "entry_report",
      }),
    )
    .mockResolvedValueOnce(
      Response.json({ enabled: true, turnstileEnabled: false, sitekey: null, action: "other" }),
    )
    .mockResolvedValueOnce(
      Response.json({
        enabled: false,
        turnstileEnabled: false,
        sitekey: null,
        action: "entry_report",
      }),
    );
  vi.stubGlobal("fetch", fetcher);
  await expect(loadReportConfig()).rejects.toThrow("bad_config");
  await expect(loadReportConfig()).rejects.toThrow("bad_config");
  expect(await loadReportConfig()).toMatchObject({ enabled: false });
});
test("transport carries Mini App launch data only as a header", async () => {
  const fetcher = vi.fn().mockResolvedValue(Response.json({ ok: true }));
  vi.stubGlobal("fetch", fetcher);
  await reportRequest("/api/app/reports", { entryId: 1 }, "signed-launch");
  expect(fetcher).toHaveBeenCalledWith(
    "/api/app/reports",
    expect.objectContaining({
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: expect.objectContaining({ "X-Telegram-Init-Data": "signed-launch" }),
      body: '{"entryId":1}',
    }),
  );
});
