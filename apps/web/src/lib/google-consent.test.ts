import { runInNewContext } from "node:vm";
import { afterEach, expect, test, vi } from "vitest";
import { installGoogleConsent } from "./google-consent.ts";

const fields = [
  "adStoragePurposeConsentStatus",
  "adUserDataPurposeConsentStatus",
  "adPersonalizationPurposeConsentStatus",
  "analyticsStoragePurposeConsentStatus",
];
const mode = (value: number) => Object.fromEntries(fields.map((key) => [key, value]));
function fixture(advertising = true, search = "") {
  const scripts: { src: string; dataset: Record<string, string> }[] = [];
  const reload = vi.fn();
  const doc = {
    location: { origin: "https://tgsearch.app", search, reload },
    referrer: "https://example.org/private?q=secret#fragment",
    querySelector: () => ({ href: "https://tgsearch.app/guides/test/?q=secret#fragment" }),
    createElement: () => ({ src: "", async: false, dataset: {} }),
    head: { appendChild: (script: (typeof scripts)[number]) => scripts.push(script) },
  };
  let current = mode(0);
  let listener: ((data: { eventStatus?: string }, ok: boolean) => void) | undefined;
  const callbacks: Record<string, () => void>[] = [];
  const browser: Parameters<typeof installGoogleConsent>[0] = {
    googlefc: { callbackQueue: callbacks, getGoogleConsentModeValues: () => current },
    __tcfapi: (_command, _version, callback) => {
      listener = callback;
    },
  };
  const config = {
    cmpSrc: "https://cmp.test/sdk",
    gtmSrc: "https://gtm.test/tag",
    adsenseSrc: advertising ? "https://ads.test/tag" : null,
    measurementId: "G-TEST",
  };
  const install = () => installGoogleConsent(browser, doc as unknown as Document, config);
  const ready = () => {
    for (const item of [...callbacks]) item.CONSENT_MODE_DATA_READY?.();
  };
  const apiReady = () =>
    callbacks.forEach((item) => {
      item.CONSENT_API_READY?.();
    });
  install();
  return {
    browser,
    doc,
    config,
    scripts,
    reload,
    install,
    ready,
    apiReady,
    set: (next: Record<string, number>) => {
      current = next;
    },
    event: (status: string, ok = true) => listener?.({ eventStatus: status }, ok),
  };
}
afterEach(() => vi.useRealTimers());

test("default denial precedes the only initial request, CMP; installation is idempotent", () => {
  const f = fixture();
  expect(Array.from(f.browser.dataLayer?.[0] as ArrayLike<unknown>)).toEqual([
    "consent",
    "default",
    expect.objectContaining({ analytics_storage: "denied", ad_storage: "denied" }),
  ]);
  expect(f.scripts.map((s) => s.src)).toEqual([f.config.cmpSrc]);
  f.install();
  expect(f.scripts).toHaveLength(1);
});
test.each([0, 2, 4, 99, -1])("state %d cannot unlock analytics or ads", (value) => {
  const f = fixture();
  f.set(mode(value));
  f.ready();
  expect(f.scripts).toHaveLength(1);
  expect(f.browser["ga-disable-G-TEST"]).toBe(true);
});
test.each([1, 3])(
  "explicit grant or inapplicability (%d) loads approved tags only once",
  (value) => {
    const f = fixture();
    f.set(mode(value));
    f.ready();
    f.ready();
    expect(f.scripts.map((s) => s.src)).toEqual([
      f.config.cmpSrc,
      f.config.gtmSrc,
      f.config.adsenseSrc,
    ]);
    expect(f.browser["ga-disable-G-TEST"]).toBe(false);
    expect(
      f.browser.dataLayer?.map((item) =>
        Array.isArray(item) ? item : Array.from(item as ArrayLike<unknown>),
      ),
    ).toContainEqual([
      "set",
      { page_location: "https://tgsearch.app/guides/test/", page_referrer: "https://example.org/" },
    ]);
  },
);
test("analytics-only consent does not authorize advertising", () => {
  const f = fixture();
  f.set({ ...mode(2), analyticsStoragePurposeConsentStatus: 1 });
  f.ready();
  expect(f.scripts.map((s) => s.src)).toEqual([f.config.cmpSrc, f.config.gtmSrc]);
});
test("forced GDPR preview cannot grant from the visitor's real inapplicable region", () => {
  const f = fixture(true, "?fc=alwaysshow&fctype=gdpr");
  f.set(mode(3));
  f.ready();
  expect(f.scripts.every((s) => s.src === f.config.cmpSrc)).toBe(true);
  f.set(mode(1));
  f.ready();
  expect(f.scripts.filter((s) => s.src === f.config.gtmSrc)).toHaveLength(1);
});
test("a delayed data-ready callback cannot reopen collection while choices are visible", () => {
  const f = fixture();
  f.apiReady();
  f.event("cmpuishown");
  f.set(mode(1));
  f.ready();
  expect(f.scripts).toHaveLength(1);
  expect(f.browser["ga-disable-G-TEST"]).toBe(true);
  f.event("useractioncomplete");
  f.ready();
  expect(f.scripts).toHaveLength(3);
});
test("ad-only consent does not authorize analytics, and excluded views never load ads", () => {
  const f = fixture(false);
  f.set(mode(1));
  f.ready();
  expect(f.scripts.map((s) => s.src)).toEqual([f.config.cmpSrc, f.config.gtmSrc]);
  const g = fixture();
  g.set({ ...mode(2), adStoragePurposeConsentStatus: 1 });
  g.ready();
  expect(g.scripts.map((s) => s.src)).toEqual([g.config.cmpSrc, g.config.adsenseSrc]);
});
test("withdrawing consent disables GA before one reload, and cannot revive this document", () => {
  const f = fixture();
  f.set(mode(1));
  f.ready();
  f.set(mode(2));
  f.ready();
  f.ready();
  expect(f.reload).toHaveBeenCalledTimes(1);
  expect(f.browser["ga-disable-G-TEST"]).toBe(true);
  f.set(mode(1));
  f.ready();
  expect(f.reload).toHaveBeenCalledTimes(1);
  expect(f.scripts).toHaveLength(3);
});
test("opening choices suspends GA; completed choices are reread after provider handlers", () => {
  vi.useFakeTimers();
  const f = fixture();
  f.apiReady();
  f.set(mode(1));
  f.ready();
  f.event("cmpuishown");
  expect(f.browser["ga-disable-G-TEST"]).toBe(true);
  expect(f.reload).not.toHaveBeenCalled();
  f.event("useractioncomplete");
  f.set(mode(2));
  vi.runAllTimers();
  f.ready();
  expect(f.reload).toHaveBeenCalledTimes(1);
});
test("CMP failures never open the gate and stop an already running container", () => {
  const f = fixture();
  if (!f.browser.googlefc) throw new Error("Missing CMP");
  f.browser.googlefc.getGoogleConsentModeValues = () => {
    throw new Error("offline");
  };
  f.ready();
  expect(f.scripts).toHaveLength(1);
  expect(f.reload).not.toHaveBeenCalled();
  const g = fixture();
  g.apiReady();
  g.set(mode(1));
  g.ready();
  g.event("useractioncomplete", false);
  expect(g.browser["ga-disable-G-TEST"]).toBe(true);
  expect(g.reload).toHaveBeenCalledTimes(1);
});

test("the inline bootstrap is self-contained after serialization", () => {
  const f = fixture();
  const browser = {};
  runInNewContext(`(${installGoogleConsent.toString()})(browser, document, config)`, {
    browser,
    document: f.doc,
    config: f.config,
    URL,
    setTimeout,
  });
  expect(f.scripts.filter((s) => s.src === f.config.cmpSrc)).toHaveLength(2);
});

test("later changes use Google's live queue after the SDK replaces the initial array", () => {
  vi.useFakeTimers();
  const f = fixture();
  f.apiReady();
  f.set(mode(1));
  f.ready();
  if (!f.browser.googlefc) throw new Error("Missing CMP");
  f.browser.googlefc.callbackQueue = {
    push: (item) => {
      item.CONSENT_MODE_DATA_READY?.();
    },
  };
  f.set(mode(2));
  f.event("useractioncomplete");
  vi.runAllTimers();
  expect(f.reload).toHaveBeenCalledTimes(1);
});
