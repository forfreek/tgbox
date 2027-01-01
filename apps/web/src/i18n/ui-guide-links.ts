import type { SiteLocale } from "@tgbox/shared";

const zh = {
  label: "使用指南",
  search: "快搜使用指南与评测",
  verification: "Telegram 注册收不到验证码？",
  quality: "为什么收录的条目不多？",
  safety: "Telegram 防诈骗指南",
  rank: "查看增长排行",
  language: "设置 Telegram 中文",
  moderation: "了解群管权限与验证",
};
type Copy = Record<keyof typeof zh, string>;
const zhHant: Copy = {
  label: "使用指南",
  search: "快搜使用指南與評測",
  verification: "Telegram 收不到驗證碼？",
  quality: "為什麼收錄的項目不多？",
  safety: "Telegram 防詐騙指南",
  rank: "查看成長排行",
  language: "設定 Telegram 中文",
  moderation: "了解群組管理權限與驗證",
};
const en: Copy = {
  label: "Practical guides",
  search: "Kuai Search review and guide",
  verification: "Missing Telegram verification codes?",
  quality: "Why fewer listings?",
  safety: "Telegram scam prevention",
  rank: "Explore recent growth",
  language: "Set Telegram to Chinese",
  moderation: "Check moderation permissions",
};
const dictionaries: Record<SiteLocale, Copy> = { zh, "zh-hant": zhHant, en };

export function guideLinksUi(locale: SiteLocale) {
  return dictionaries[locale];
}
