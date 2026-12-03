import { afterEach, beforeEach, expect, test, vi } from "vitest";

class Script extends EventTarget {
  src = "";
  async = false;
  removed = false;
  remove() {
    this.removed = true;
  }
}

let existing: Script | null;
let appended: Script[];
let browser: { turnstile?: ReturnType<typeof provider> };
function scriptAt(index: number) {
  const script = appended[index];
  if (!script) throw new Error(`Missing appended script ${index}`);
  return script;
}
function provider() {
  return {
    ready: vi.fn(() => {
      throw new Error("Remove async/defer before using turnstile.ready()");
    }),
    render: vi.fn(() => "widget"),
    remove: vi.fn(),
  };
}
beforeEach(() => {
  vi.resetModules();
  existing = null;
  appended = [];
  browser = {};
  vi.stubGlobal("window", browser);
  vi.stubGlobal("document", {
    querySelector: () => existing,
    createElement: () => new Script(),
    head: { appendChild: (script: Script) => appended.push(script) },
  });
});
afterEach(() => vi.unstubAllGlobals());

test("async provider resolves after load without the forbidden ready call", async () => {
  const { loadReportTurnstile } = await import("./report-turnstile.ts");
  const pending = loadReportTurnstile();
  expect(appended).toHaveLength(1);
  expect(scriptAt(0).async).toBe(true);
  browser.turnstile = provider();
  scriptAt(0).dispatchEvent(new Event("load"));
  await expect(pending).resolves.toBe(browser.turnstile);
  expect(browser.turnstile.ready).not.toHaveBeenCalled();
});

test("already loaded provider is reused without ready or an extra script", async () => {
  browser.turnstile = provider();
  const { loadReportTurnstile } = await import("./report-turnstile.ts");
  await expect(loadReportTurnstile()).resolves.toBe(browser.turnstile);
  expect(appended).toHaveLength(0);
  expect(browser.turnstile.ready).not.toHaveBeenCalled();
});

test("shared provider still loading is awaited and concurrent callers share one promise", async () => {
  existing = new Script();
  const { loadReportTurnstile } = await import("./report-turnstile.ts");
  const first = loadReportTurnstile();
  expect(loadReportTurnstile()).toBe(first);
  expect(appended).toHaveLength(0);
  browser.turnstile = provider();
  existing.dispatchEvent(new Event("load"));
  await expect(first).resolves.toBe(browser.turnstile);
  expect(existing.removed).toBe(false);
});

test("a failed owned script is removed and the next attempt can load again", async () => {
  const { loadReportTurnstile } = await import("./report-turnstile.ts");
  const failed = loadReportTurnstile();
  const rejection = expect(failed).rejects.toThrow("verification_unavailable");
  scriptAt(0).dispatchEvent(new Event("error"));
  await rejection;
  expect(scriptAt(0).removed).toBe(true);
  const retry = loadReportTurnstile();
  expect(appended).toHaveLength(2);
  browser.turnstile = provider();
  scriptAt(1).dispatchEvent(new Event("load"));
  await expect(retry).resolves.toBe(browser.turnstile);
});
