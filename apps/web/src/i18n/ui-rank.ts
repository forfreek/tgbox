import type { SiteLocale } from "@tgbox/shared";
import { rankMethodUi } from "./ui-rank-method.ts";

/** Strings for the rankings page. */
const zh = {
  title: "排行榜",
  heading: "Telegram 资源排行榜",
  updated: "更新于 {date}",
  tabsLabel: "榜单",
  tabs: { weekly: "周增长", monthly: "月增长", newest: "最新收录", active: "活跃频道" },
  kindsLabel: "类型",
  all: "全部",
  empty: "这里暂时还没有条目。",
  kindEmpty: "该类型暂无上榜条目。",
  growthTitle: "较上次采样的成员变化",
};

const hant: typeof zh = {
  title: "排行榜",
  heading: "Telegram 資源排行榜",
  updated: "更新於 {date}",
  tabsLabel: "榜單",
  tabs: { weekly: "週成長", monthly: "月成長", newest: "新收錄", active: "活躍頻道" },
  kindsLabel: "類型",
  all: "全部",
  empty: "目前還沒有項目。",
  kindEmpty: "目前沒有這種類型的上榜項目。",
  growthTitle: "相較前次取樣的數值變化",
};

const en: typeof zh = {
  title: "Rankings",
  heading: "Telegram rankings",
  updated: "Updated {date}",
  tabsLabel: "Rankings",
  tabs: {
    weekly: "Weekly growth",
    monthly: "Monthly growth",
    newest: "Newest",
    active: "Active channels",
  },
  kindsLabel: "Type",
  all: "All",
  empty: "Nothing listed here yet.",
  kindEmpty: "No ranked entries of this type yet.",
  growthTitle: "Member change since the earlier sample",
};

const dictionaries: Record<SiteLocale, typeof zh> = { zh, "zh-hant": hant, en };

export function rankUi(locale: SiteLocale) {
  return { ...dictionaries[locale], ...rankMethodUi(locale) };
}
