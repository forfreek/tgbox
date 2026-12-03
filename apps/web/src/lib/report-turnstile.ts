type Options = {
  sitekey: string;
  action: string;
  theme: "light" | "dark";
  size: "compact" | "flexible";
  language: string;
  callback: (token: string) => void;
  "error-callback": () => void;
  "expired-callback": () => void;
  "timeout-callback": () => void;
  "response-field": false;
};
export type ReportTurnstile = {
  render: (container: HTMLElement, options: Options) => string;
  remove: (id: string) => void;
};
// Reuse an existing provider script (e.g. search verification) without giving it another owner.
const current = () => (window as Window & { turnstile?: ReportTurnstile }).turnstile;
let loading: Promise<ReportTurnstile> | undefined;
export function loadReportTurnstile(): Promise<ReportTurnstile> {
  if (loading) return loading;
  const promise = new Promise<ReportTurnstile>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]',
    );
    const script = existing ?? document.createElement("script");
    const timer = setTimeout(() => fail(), 10000);
    const clean = () => {
      clearTimeout(timer);
      script.removeEventListener("load", done);
      script.removeEventListener("error", fail);
    };
    const fail = () => {
      clean();
      if (!existing) script.remove();
      reject(new Error("verification_unavailable"));
    };
    const done = () => {
      const api = current();
      if (!api) {
        fail();
        return;
      }
      // The load event runs after this async script executes. ready() rejects async/defer scripts.
      clean();
      resolve(api);
    };
    if (current()) {
      done();
      return;
    }
    script.addEventListener("load", done, { once: true });
    script.addEventListener("error", fail, { once: true });
    if (!existing) {
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      document.head.appendChild(script);
    }
  }).catch((error) => {
    loading = undefined;
    throw error;
  });
  loading = promise;
  return promise;
}
