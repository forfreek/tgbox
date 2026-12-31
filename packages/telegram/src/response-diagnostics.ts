function titleKind(title: string | undefined) {
  if (!title) return "missing";
  if (/^Telegram: Contact @/i.test(title)) return "contact";
  if (/^Telegram: View @/i.test(title)) return "view";
  if (/^Telegram: Launch @/i.test(title)) return "launch";
  return "other";
}

export function profileSignals(html: string, matchesTarget: boolean) {
  return {
    matchesTarget,
    titleKind: titleKind(/<title>([^<]*)<\/title>/i.exec(html)?.[1]),
    ogTitleKind: titleKind(/<meta property="og:title" content="([^"]*)"/i.exec(html)?.[1]),
  };
}

export function cacheSignals(headers: Headers) {
  const status = headers.get("cf-cache-status")?.toUpperCase();
  const age = headers.get("age");
  return {
    cacheStatus: !status
      ? "missing"
      : [
            "HIT",
            "MISS",
            "BYPASS",
            "DYNAMIC",
            "EXPIRED",
            "REVALIDATED",
            "STALE",
            "UPDATING",
          ].includes(status)
        ? status
        : "other",
    ageSeconds: age && /^\d{1,9}$/.test(age) ? Number(age) : null,
  };
}

/** Structural evidence for an unreadable public page; never returns page text or header values. */
export function responseStructure(html: string) {
  const trimmed = html.trim();
  const hasProfileContainer = /<div\b[^>]*\bclass\s*=\s*["'][^"']*\btgme_page\b[^"']*["']/i.test(
    html,
  );
  return {
    bodyChars: html.length,
    emptyBody: trimmed.length === 0,
    looksLikeHtml: /<(?:!doctype\s+html|html|head|body|div)\b/i.test(trimmed),
    exactProfileContainer: html.includes('<div class="tgme_page">'),
    hasProfileContainer,
    hasProfileTitle: /\btgme_page_title\b/.test(html),
    hasProfileExtra: /\btgme_page_extra\b/.test(html),
    hasProfilePhoto: /\btgme_page_photo_image\b/.test(html),
    hasTelegramResolve: /tg:\/\/resolve\?domain=/i.test(html),
    hasTelegramBrand: /\btgme_|telegram\.org/i.test(html),
    hasChallengeMarker: /cf-chl-|\/cdn-cgi\/challenge-platform|g-recaptcha|h-captcha/i.test(html),
    hasRateLimitText: /too many requests|rate limit exceeded|flood_wait/i.test(html),
  };
}

export function responseMediaType(header: string | null) {
  const value = header?.split(";", 1)[0]?.trim().toLowerCase();
  switch (value) {
    case undefined:
    case "":
      return "missing";
    case "text/html":
    case "application/xhtml+xml":
    case "text/plain":
    case "application/json":
      return value;
    default:
      return "other";
  }
}
