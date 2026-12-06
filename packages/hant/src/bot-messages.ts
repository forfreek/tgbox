import { categories, tags } from "@tgbox/shared";
import { toHant } from "./index.ts";

/**
 * The bot's Traditional dictionary, generated from its Simplified one: the bot runs in a Worker,
 * which can't afford OpenCC at request time, so the conversion is committed as source instead.
 */
export function botHantSource(zhSource: string): string {
  const converted = toHant(zhSource.replace(/\r\n?/g, "\n"))
    // Local wording for the welcome policy; preserved when regenerating the dictionary.
    .replace(
      /無實質內容、僅[^。]+均不予收錄。/,
      "缺乏實質內容、僅複製貼上他人內容的資源，以及成員未滿 200 人的群組、訂閱人數未滿 200 人的頻道，皆不予收錄。",
    )
    .replace("普通收錄免費，審核結果會通過私信通知。", "一般收錄免費，審核結果會以私訊通知。")
    // One public export per dictionary file; the helper types stay module-private here.
    .replace(/^export (type|const) (?!zh = )/gm, "$1 ")
    .replace(/^export const zh = /m, "export const zhHant = ");
  // Seed taxonomy names; a name an admin has since changed in D1 falls back to its Simplified form.
  const names = Object.fromEntries(
    [...categories, ...tags]
      .map((item) => [item.nameZh, toHant(item.nameZh)] as const)
      .filter(([zh, hant]) => zh !== hant)
      // Stable source output across OS/ICU defaults; this is not a user-facing sort.
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
  );
  return [
    "// Generated from zh.ts by `pnpm --filter @tgbox/hant gen:bot`. Edit zh.ts, then regenerate.",
    converted.trimEnd(),
    "",
    "/** Traditional names of the seed categories and tags, keyed by their Simplified names. */",
    `export const hantNames: Record<string, string> = ${JSON.stringify(names, null, 2)};`,
    "",
  ].join("\n");
}

export const botPaths = {
  zh: new URL("../../../apps/bot/src/bot/i18n/zh.ts", import.meta.url),
  hant: new URL("../../../apps/bot/src/bot/i18n/zh-hant.gen.ts", import.meta.url),
};
