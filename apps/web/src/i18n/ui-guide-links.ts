import type { SiteLocale } from "@tgbox/shared";

const zh = {
  label: "使用指南",
  search: "快搜使用指南与评测",
  safety: "Telegram 防诈骗指南",
  rank: "查看增长排行",
  language: "设置 Telegram 中文",
  channels: "挑选值得订阅的频道",
  moderation: "了解群管权限与验证",
};
type Copy = Record<keyof typeof zh, string>;
const zhHant: Copy = {
  label: "使用指南",
  search: "快搜使用指南與評測",
  safety: "Telegram 防詐騙指南",
  rank: "查看成長排行",
  language: "設定 Telegram 中文",
  channels: "挑選值得訂閱的頻道",
  moderation: "了解群組管理權限與驗證",
};
const en: Copy = {
  label: "Practical guides",
  search: "Kuai Search review and guide",
  safety: "Telegram scam prevention",
  rank: "Explore recent growth",
  language: "Set Telegram to Chinese",
  channels: "Find channels worth following",
  moderation: "Check moderation permissions",
};
const dictionaries: Record<SiteLocale, Copy> = { zh, "zh-hant": zhHant, en };

export function guideLinksUi(locale: SiteLocale) {
  return dictionaries[locale];
}
