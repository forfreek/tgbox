type Mode = Record<string, unknown>;
type QueueItem = Record<string, () => void>;
type ConsentWindow = {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  googlefc?: {
    callbackQueue?: { push: (item: QueueItem) => unknown };
    getGoogleConsentModeValues?: () => Mode;
  };
  __tcfapi?: (
    command: string,
    version: number,
    callback: (data: { eventStatus?: string }, ok: boolean) => void,
  ) => void;
  [key: string]: unknown;
};
export type GoogleConsentConfig = {
  cmpSrc: string;
  gtmSrc: string;
  adsenseSrc: string | null;
  measurementId: string;
};

/** Self-contained: serialized into the head to run before any Google network tag. */
export function installGoogleConsent(
  browser: ConsentWindow,
  document: Document,
  config: GoogleConsentConfig,
) {
  if (browser.tgsearchGoogleConsent) return;
  browser.tgsearchGoogleConsent = true;
  const fields = {
    ad_storage: "adStoragePurposeConsentStatus",
    ad_user_data: "adUserDataPurposeConsentStatus",
    ad_personalization: "adPersonalizationPurposeConsentStatus",
    analytics_storage: "analyticsStoragePurposeConsentStatus",
  };
  const denied = Object.fromEntries(Object.keys(fields).map((key) => [key, "denied"]));
  browser.dataLayer = browser.dataLayer || [];
  browser.gtag =
    browser.gtag ||
    function () {
      // biome-ignore lint/complexity/noArguments: Google's command queue uses Arguments objects.
      browser.dataLayer?.push(arguments);
    };
  const tag = browser.gtag;
  const disableKey = `ga-disable-${config.measurementId}`;
  browser[disableKey] = true;
  tag("consent", "default", denied);
  tag("set", "ads_data_redaction", true);
  // Do not put query strings, fragments or full referrer paths into default page views.
  const safeLocation = () => {
    const origin = document.location.origin;
    try {
      const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      const url = new URL(canonical?.href || "/", origin);
      return url.origin === origin ? url.origin + url.pathname : `${origin}/`;
    } catch {
      return `${origin}/`;
    }
  };
  const safeReferrer = () => {
    try {
      const url = new URL(document.referrer);
      return /^https?:$/.test(url.protocol) ? `${url.origin}/` : "";
    } catch {
      return "";
    }
  };
  const loaded = new Set<string>();
  const parameters = new URL(document.location.origin + (document.location.search || ""))
    .searchParams;
  // A forced GDPR preview can initially report the visitor's real, inapplicable region.
  // Wait for a real grant in that preview instead of loading tags before its dialog opens.
  const gdprPreview =
    parameters.get("fc") === "alwaysshow" && parameters.get("fctype")?.split(",").includes("gdpr");
  let choosing = false;
  let stopped = false;
  let previous: Record<string, string> = denied;
  const load = (src: string, kind: string) => {
    if (stopped || loaded.has(kind)) return;
    loaded.add(kind);
    const script = document.createElement("script");
    script.async = true;
    script.src = src;
    script.dataset.googleConsentTag = kind;
    if (kind === "advertising") script.crossOrigin = "anonymous";
    document.head.appendChild(script);
  };
  browser.googlefc = browser.googlefc || {};
  const fc = browser.googlefc;
  fc.callbackQueue = fc.callbackQueue || ([] as QueueItem[]);
  const refresh = () => {
    if (stopped) return;
    try {
      const mode = fc.getGoogleConsentModeValues?.();
      if (!mode) throw new Error("consent-unavailable");
      if (choosing) {
        browser[disableKey] = true;
        tag("consent", "update", denied);
        return;
      }
      // Google: 1=granted, 3=not applicable. Unknown/denied/unconfigured never grant.
      const current = Object.fromEntries(
        Object.entries(fields).map(([key, field]) => [
          key,
          mode[field] === 1 || (mode[field] === 3 && !gdprPreview) ? "granted" : "denied",
        ]),
      );
      browser[disableKey] = current.analytics_storage !== "granted";
      tag("consent", "update", current);
      const revoked = Object.keys(fields).some(
        (key) => previous[key] === "granted" && current[key] !== "granted",
      );
      const hadTags = loaded.has("analytics") || loaded.has("advertising");
      previous = current;
      if (revoked && hadTags) {
        stopped = true;
        browser[disableKey] = true;
        // A running container cannot be unloaded by deleting its script element.
        // Reload once into the persisted CMP decision; the new document starts denied.
        document.location.reload();
        return;
      }
      if (current.analytics_storage === "granted" && !loaded.has("analytics")) {
        tag("set", { page_location: safeLocation(), page_referrer: safeReferrer() });
        browser.dataLayer?.push({ "gtm.start": Date.now(), event: "gtm.js" });
        load(config.gtmSrc, "analytics");
      }
      if (current.ad_storage === "granted" && config.adsenseSrc) {
        load(config.adsenseSrc, "advertising");
      }
    } catch {
      browser[disableKey] = true;
      tag("consent", "update", denied);
      if (loaded.has("analytics") || loaded.has("advertising")) {
        stopped = true;
        document.location.reload();
      }
    }
  };
  fc.callbackQueue?.push({ CONSENT_MODE_DATA_READY: refresh });
  fc.callbackQueue?.push({
    CONSENT_API_READY: () => {
      browser.__tcfapi?.("addEventListener", 2, (data, ok) => {
        if (stopped) return;
        if (!ok) {
          browser[disableKey] = true;
          tag("consent", "update", denied);
          if (loaded.has("analytics") || loaded.has("advertising")) {
            stopped = true;
            document.location.reload();
          }
          return;
        }
        if (data.eventStatus === "cmpuishown") {
          choosing = true;
          browser[disableKey] = true;
          tag("consent", "update", denied);
        } else {
          choosing = false;
          // Read after Google's own consent event handlers, through the supported queue.
          setTimeout(() => fc.callbackQueue?.push({ CONSENT_MODE_DATA_READY: refresh }), 0);
        }
      });
    },
  });
  // Independent CMP bootstrap: it must also work on pages ineligible for ads.
  load(config.cmpSrc, "cmp");
}
