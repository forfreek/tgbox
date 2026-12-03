import type { SiteLocale } from "@tgbox/shared";
import { FlagIcon, XIcon } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { telegramInitData } from "@/components/app/telegram.ts";
import { Button } from "@/components/coss/ui/button";
import { reportUi } from "@/i18n/ui-report.ts";
import {
  loadReportConfig,
  type ReportConfig,
  ReportDraft,
  reportRequest,
} from "@/lib/report-client.ts";
import { loadReportTurnstile, type ReportTurnstile } from "@/lib/report-turnstile.ts";
import "./report.css";

export type ReportSubject = { id?: number; username: string; title: string };
type Props = {
  subject: ReportSubject;
  locale: SiteLocale;
  botUrl: string;
  source?: "web" | "miniapp";
  onClose: () => void;
};

function Verification({
  config,
  locale,
  revision,
  onToken,
  onError,
}: {
  config: ReportConfig;
  locale: SiteLocale;
  revision: number;
  onToken: (token: string) => void;
  onError: (reason: "expired" | "verification") => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancelled = false,
      api: ReportTurnstile | undefined,
      id: string | undefined;
    onToken("");
    void loadReportTurnstile()
      .then((value) => {
        if (cancelled || !container.current) return;
        api = value;
        const fail = () => {
          if (!cancelled) {
            onToken("");
            onError("verification");
          }
        };
        id = api.render(container.current, {
          sitekey: config.sitekey ?? "",
          action: config.action,
          theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
          size: window.matchMedia("(max-width:420px)").matches ? "compact" : "flexible",
          language: locale === "zh-hant" ? "zh-tw" : locale === "zh" ? "zh-cn" : "en",
          "response-field": false,
          callback: (token) => {
            if (!cancelled) onToken(token);
          },
          "error-callback": fail,
          "timeout-callback": fail,
          "expired-callback": () => {
            if (!cancelled) {
              onToken("");
              onError("expired");
            }
          },
        });
      })
      .catch(() => {
        if (!cancelled) onError("verification");
      });
    return () => {
      cancelled = true;
      if (api && id) api.remove(id);
    };
  }, [config, locale, revision, onToken, onError]);
  return <div ref={container} className="min-h-16" data-report-verification />;
}

export function ReportDialog({ subject, locale, botUrl, source = "web", onClose }: Props) {
  const text = reportUi(locale),
    base = useId(),
    dialog = useRef<HTMLDialogElement>(null),
    draft = useRef(new ReportDraft());
  const [config, setConfig] = useState<ReportConfig | null>(null),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false);
  const [reason, setReason] = useState(""),
    [note, setNote] = useState(""),
    [token, setToken] = useState(""),
    [revision, setRevision] = useState(0);
  const [error, setError] = useState<keyof Omit<typeof text, "reasons"> | null>(null),
    [success, setSuccess] = useState(false);
  const [supported, setSupported] = useState(true);
  const mounted = useRef(true),
    inFlight = useRef(false),
    launch = useRef<string | null>(null),
    sessionReady = useRef(false);
  const details = `${locale === "en" ? "/en" : locale === "zh-hant" ? "/zh-hant" : ""}/detail/${encodeURIComponent(subject.username)}/`;
  useEffect(() => {
    mounted.current = true;
    try {
      launch.current =
        source === "miniapp"
          ? new URLSearchParams(window.location.hash.slice(1)).get("tgWebAppData") ||
            window.Telegram?.WebApp?.initData ||
            telegramInitData()
          : null;
    } catch {
      launch.current = null;
    }
    const node = dialog.current;
    if (node && typeof node.showModal === "function") node.showModal();
    else setSupported(false);
    return () => {
      mounted.current = false;
      if (node?.open) node.close();
    };
  }, [source]);
  const refresh = useCallback(async () => {
    if (
      typeof HTMLDialogElement === "undefined" ||
      typeof HTMLDialogElement.prototype.showModal !== "function"
    )
      return;
    setLoading(true);
    setError(null);
    setToken("");
    try {
      const next = await loadReportConfig();
      if (!mounted.current) return;
      setConfig(next);
      if (next.enabled && !launch.current && !sessionReady.current) {
        const session = await reportRequest("/api/reports/session", {});
        if (!session.response.ok || session.value.ok !== true) throw new Error("session");
        sessionReady.current = true;
      }
    } catch {
      if (mounted.current) {
        setConfig(null);
        setError("unavailable");
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  const verificationError = useCallback(
    (message: "expired" | "verification") => setError(message),
    [],
  );
  const verificationToken = useCallback((value: string) => {
    setToken(value);
    if (value)
      setError((current) =>
        current === "verification" || current === "expired" || current === "required"
          ? null
          : current,
      );
  }, []);

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || !config?.enabled || !subject.id) return;
    if (config.turnstileEnabled && !token) {
      setError("required");
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setError(null);
    try {
      const body = draft.current.request(subject.id, reason, note, subject.username);
      const result = await reportRequest(
        launch.current ? "/api/app/reports" : "/api/reports/",
        { ...body, ...(token ? { turnstileToken: token } : {}) },
        launch.current,
      );
      if (!mounted.current) return;
      if (result.response.ok && result.value.ok === true) {
        setSuccess(true);
        return;
      }
      const code = result.value.error;
      if (code === "configuration_changed" || code === "verification_required") {
        await refresh();
        if (mounted.current) setError("changed");
      } else if (code === "identity") {
        sessionReady.current = false;
        setError("identity");
      } else if (code === "limited" || code === "unavailable_or_limited") setError("limited");
      else if (code === "verification_failed" || code === "verification_unavailable")
        setError("verification");
      else if (code === "closed") {
        setConfig({ ...config, enabled: false });
        setError("closed");
      } else if (code === "invalid" || code === "request_conflict") setError("invalid");
      else if (code === "banned") setError("identity");
      else setError("unavailable");
      setToken("");
      setRevision((value) => value + 1);
    } catch {
      if (mounted.current) {
        setError("unavailable");
        setToken("");
        setRevision((value) => value + 1);
      }
    } finally {
      inFlight.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  if (!supported)
    return (
      <div role="status" className="rounded-2xl border border-border bg-card p-4 text-sm">
        <p>{text.unsupported}</p>
        <a href={botUrl} className="underline">
          {text.bot}
        </a>
        <Button type="button" variant="ghost" onClick={onClose}>
          {text.close}
        </Button>
      </div>
    );
  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby={`${base}-title`}
      aria-describedby={`${base}-intro`}
      className="report-dialog m-auto max-h-[calc(100dvh-2rem)] w-[min(30rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl border border-border bg-popover p-5 text-popover-foreground shadow-float sm:p-6"
    >
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h1 id={`${base}-title`} className="flex items-center gap-2 font-semibold text-lg">
            <FlagIcon className="size-4 shrink-0 text-warning-foreground" aria-hidden />
            {text.title}
          </h1>
          <p className="mt-2 break-words text-sm" dir="auto">
            {subject.title} <span className="text-muted-foreground">@{subject.username}</span>
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={text.close}
          onClick={() => dialog.current?.close()}
        >
          <XIcon aria-hidden />
        </Button>
      </header>
      <p id={`${base}-intro`} className="mb-4 text-muted-foreground text-sm leading-relaxed">
        {text.intro}
      </p>
      {success ? (
        <>
          <p role="status" className="rounded-xl bg-success/12 p-4 text-success-foreground">
            {text.success}
          </p>
          <Button type="button" className="mt-4 w-full" onClick={() => dialog.current?.close()}>
            {text.close}
          </Button>
        </>
      ) : (
        <form onSubmit={submit} className="space-y-4" aria-busy={busy}>
          {loading && (
            <p role="status" className="text-muted-foreground text-sm">
              {text.loading}
            </p>
          )}
          {!subject.id ? (
            <p className="text-sm">
              {text.missing}{" "}
              <a href={details} className="underline">
                {text.details}
              </a>
              {" · "}
              <a href={botUrl} className="underline">
                {text.bot}
              </a>
            </p>
          ) : (
            <fieldset disabled={busy} className="space-y-1">
              <legend className="mb-1 font-medium text-sm">{text.reason}</legend>
              {Object.entries(text.reasons).map(([value, label]) => (
                <label
                  key={value}
                  className="flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-2 py-2 text-sm hover:bg-muted"
                >
                  <input
                    type="radio"
                    name={`${base}-reason`}
                    required
                    value={value}
                    checked={reason === value}
                    onChange={() => setReason(value)}
                    className="size-4 shrink-0 accent-primary"
                  />
                  {label}
                </label>
              ))}
            </fieldset>
          )}
          <div>
            <label htmlFor={`${base}-note`} className="mb-1.5 block font-medium text-sm">
              {text.note}
            </label>
            <textarea
              id={`${base}-note`}
              name="note"
              rows={3}
              maxLength={500}
              value={note}
              disabled={busy}
              onChange={(event) => setNote(event.target.value)}
              aria-describedby={`${base}-hint`}
              className="min-h-24 w-full resize-y rounded-xl border border-input bg-background p-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-primary/40"
            />
            <p id={`${base}-hint`} className="mt-1 text-muted-foreground text-xs">
              {text.hint} <span>{note.length}/500</span>
            </p>
          </div>
          {!loading && config?.enabled && config.turnstileEnabled && (
            <div className="space-y-2">
              <p className="text-muted-foreground text-sm">{text.verify}</p>
              <Verification
                config={config}
                locale={locale}
                revision={revision}
                onToken={verificationToken}
                onError={verificationError}
              />
            </div>
          )}
          <div role="status" aria-live="polite" className="text-sm leading-relaxed">
            {error ? text[error] : !loading && config && !config.enabled ? text.closed : null}
          </div>
          {(!config?.enabled || error) && (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <button
                type="button"
                onClick={() => {
                  void refresh();
                  setRevision((value) => value + 1);
                }}
                className="rounded-md text-primary-accent underline focus-visible:ring-3"
              >
                {text.retry}
              </button>
              <a
                href={botUrl}
                target="_blank"
                rel="noopener"
                className="text-primary-accent underline"
              >
                {text.bot}
              </a>
            </div>
          )}
          <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="outline" onClick={() => dialog.current?.close()}>
              {text.cancel}
            </Button>
            <Button type="submit" disabled={busy || loading || !config?.enabled || !subject.id}>
              {busy ? text.sending : text.submit}
            </Button>
          </div>
        </form>
      )}
    </dialog>
  );
}

export default function ReportEntry({
  subject,
  locale,
  botUrl,
}: {
  subject: ReportSubject;
  locale: SiteLocale;
  botUrl: string;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const host = trigger.current?.closest<HTMLElement>("astro-island");
    if (host?.hasAttribute("data-report-pending")) {
      delete host.dataset.reportPending;
      setOpen(true);
    }
  }, []);
  return (
    <>
      <button
        type="button"
        data-report-trigger
        ref={trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-sm text-warning-foreground outline-none transition-colors hover:bg-warning/15 focus-visible:ring-3 focus-visible:ring-outline/40"
      >
        <FlagIcon className="size-4" aria-hidden />
        {reportUi(locale).trigger}
      </button>
      <a data-report-load-fallback hidden href={botUrl} rel="noopener" target="_blank">
        {reportUi(locale).bot}
      </a>
      {open && (
        <ReportDialog
          subject={subject}
          locale={locale}
          botUrl={botUrl}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
