import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { toHant } from "@tgbox/hant";
import { localizePath } from "../i18n/locale.ts";

// Links to other sites keep their exact bytes: a converted character in a URL is a different URL.
// Site paths are converted with the page, so a `/?q=…` search link matches the Traditional index.
const EXTERNAL_URL_ATTR = /(\s(?:href|src)=")((?!\/(?!\/)|#)[^"]*)(")/g;
// Only generated plain-text AI paragraphs: escaped '<' stays text, no nested markup protected.
const APPROVED_TEXT =
  /<p\b(?=[^>]*\sdata-ai-summary(?:="true")?(?:\s|>))(?=[^>]*\sdata-ai-summary-preserve="true"(?:\s|>))[^>]*>[^<]*<\/p>/g;
const CARD_INTRO_TEXT =
  /<p\b(?=[^>]*\sdata-card-introduction(?:="true")?(?:\s|>))(?=[^>]*\sdata-card-intro-preserve="true"(?:\s|>))[^>]*>[^<]*<\/p>/g;

/** A rendered zh page in Traditional Chinese, leaving external URLs untouched. */
export function toTraditionalPage(html: string): string {
  // The selected human Traditional introduction also supplies meta and JSON-LD descriptions.
  // Protect those values along with the body; leave navigation and other metadata convertible.
  const protectedText: string[] = [];
  let marker = "TGBOX_PRESERVED_TEXT";
  while (html.includes(marker)) marker += "_";
  const protect = (value: string) => `\uE000${marker}${protectedText.push(value) - 1}\uE001`;
  // Card excerpts preserve human hant without suppressing conversion of the host page's metadata.
  html = html.replace(CARD_INTRO_TEXT, protect);
  html = html.replace(
    /<p\b(?=[^>]*\bdata-guide-summary\b)(?=[^>]*\bdata-guide-locale="zh-hant")[^>]*>[^<]*<\/p>/g,
    protect,
  );
  if (html.match(APPROVED_TEXT)) {
    html = html.replace(APPROVED_TEXT, protect);
    html = html.replace(/<meta\b(?:[^>"']|"[^"]*"|'[^']*')*>/g, (tag) =>
      /\s(?:name|property)="(?:description|og:description|twitter:description)"/.test(tag)
        ? protect(tag)
        : tag,
    );
    html = html.replace(
      /<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g,
      (script) =>
        script.replace(
          /"description"\s*:\s*("(?:[^"\\]|\\.)*")/g,
          (_match, value: string) => `"description":${protect(value)}`,
        ),
    );
  }
  // Markdown has root-relative links, while the surrounding Astro template is localized already.
  html = html.replace(
    /(<article\b[^>]*data-guide-content[^>]*>)([\s\S]*?)(<\/article>)/g,
    (_, open: string, body: string, close: string) =>
      open +
      body.replace(
        /(\shref=")(\/(?!\/)[^"]*)(")/g,
        (_, start: string, href: string, end: string) =>
          start + localizePath(href, "zh-hant") + end,
      ) +
      close,
  );
  // Authored Traditional prose already uses local vocabulary. Preserve it, including literal
  // Simplified search queries, after localizing its site links above.
  html = html.replace(
    /<article\b(?=[^>]*\bdata-guide-content\b)(?=[^>]*\bdata-guide-locale="zh-hant")[^>]*>[\s\S]*?<\/article>/g,
    protect,
  );
  return convertChunk(html).replace(
    new RegExp(`\uE000${marker}(\\d+)\uE001`, "g"),
    (_match, index: string) => protectedText[Number(index)] ?? "",
  );
}

function convertChunk(html: string): string {
  let out = "";
  let last = 0;
  for (const match of html.matchAll(EXTERNAL_URL_ATTR)) {
    const valueStart = match.index + (match[1]?.length ?? 0);
    out += toHant(html.slice(last, valueStart)) + (match[2] ?? "");
    last = valueStart + (match[2]?.length ?? 0);
  }
  return out + toHant(html.slice(last));
}

/** Converts every HTML page and JSON file under `dir` in place; returns how many there were. */
export async function convertTraditionalPages(dir: string): Promise<number> {
  const files = (await readdir(dir, { recursive: true })).filter((file) =>
    /\.(html|json)$/.test(file),
  );
  for (const file of files) {
    const target = path.join(dir, file);
    await writeFile(target, toTraditionalPage(await readFile(target, "utf8")));
  }
  return files.length;
}
