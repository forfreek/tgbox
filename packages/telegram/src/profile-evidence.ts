// Build an inert HTML excerpt from fixed tokens only. Never copy free text, URLs,
// attributes, scripts or form values from a response into persistent diagnostics.
const classes = new Set([
  "tgme_page",
  "tgme_page_title",
  "tgme_page_extra",
  "tgme_page_photo",
  "tgme_page_photo_image",
  "tgme_page_description",
  "tgme_page_action",
  "tgme_action_button_new",
  "tgme_page_additional",
  "tgme_page_context_link",
  "tgme_page_icon",
  "tgme_page_wrap",
  "tgme_page_error",
  "tgme_username_link",
]);
const phrases = [
  "If you have",
  "you can contact",
  "right away",
  "Send Message",
  "View in Telegram",
  "Start Bot",
  "Join Group",
  "Preview channel",
  "Too Many Requests",
  "Access Denied",
  "This channel can't be displayed",
  "This group can't be displayed",
  "Please try again later",
  "Just a moment",
  "Verify you are human",
  "Username not found",
  "Page not found",
];

function titleInfo(value: string | undefined, target: string) {
  if (value === undefined) return null;
  const match = /^Telegram:\s*(Contact|View|Join|Launch|Open)\s+@([\w]+)\s*$/i.exec(value.trim());
  return {
    masked: match ? `Telegram: ${match[1]?.toLowerCase()} @[…]` : "[redacted]",
    chars: value.length,
    matchesTarget: match ? match[2]?.toLowerCase() === target.toLowerCase() : null,
  };
}

export function profileEvidence(html: string, target: string) {
  const sample = html.slice(0, 65536);
  const title = /<title\b[^>]*>([^<]*)<\/title>/i.exec(sample)?.[1];
  const og = [...sample.matchAll(/<meta\b[^>]*>/gi)].find(([tag]) =>
    /\bproperty\s*=\s*["']og:title["']/i.test(tag),
  )?.[0];
  const ogTitle = og && /\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(og);
  const domain = /tg:\/\/resolve\?domain=([\w]+)/i.exec(sample)?.[1];
  const body = sample
    .slice(Math.max(0, sample.search(/<body\b/i)))
    .replace(/<(script|style)\b[^<>]*>[\s\S]*?(?:<\/\1>|$)/gi, "");
  let excerpt = "";
  let truncated = sample.length < html.length;
  for (const [token, closing, tag] of body.matchAll(
    /<(\/?)(div|a|span|img|p|button|form|h1|br|strong|b)\b[^<>]*>|<[^<>]*>|[^<>]+/gi,
  )) {
    if (tag) {
      const names = /\bclass\s*=\s*["']([^"']*)/i
        .exec(token)?.[1]
        ?.split(/\s+/)
        .filter((name) => classes.has(name))
        .slice(0, 3);
      excerpt += `<${closing}${tag.toLowerCase()}${names?.length ? ` class="${names.join(" ")}"` : ""}>`;
    } else if (!token.startsWith("<") && token.trim()) {
      const lower = token.toLowerCase();
      excerpt += phrases.filter((p) => lower.includes(p.toLowerCase())).join(" ") || "[…]";
    }
    if (excerpt.length >= 2048) {
      truncated = true;
      break;
    }
  }
  return {
    parseReason: html.includes('<div class="tgme_page">')
      ? "no_entity_or_matching_placeholder"
      : "missing_exact_profile_container",
    title: titleInfo(title, target),
    ogTitle: titleInfo(ogTitle?.[1] ?? ogTitle?.[2], target),
    exactView: /^Telegram: View @/i.test(title ?? ""),
    exactContact: /<meta property="og:title" content="Telegram: Contact @/i.test(sample),
    resolveMatchesTarget: domain ? domain.toLowerCase() === target.toLowerCase() : null,
    html: excerpt.slice(0, 2048),
    truncated,
  };
}
