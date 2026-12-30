import type { EntryKind, SiteLocale } from "@tgbox/shared";

const zh = {
  heading: "查找 Telegram 频道、群组和机器人",
  lead: "TG搜索收录公开的 Telegram（纸飞机）频道、群组和机器人，支持关键词搜索和分类浏览。我们结合自动检测与人工复核维护资料。链接和内容可能变化，发现问题可在详情页反馈。",
  searchPlaceholder: "搜索 Telegram 频道、群组、机器人…",
  hotCategories: "按分类浏览",
  featured: "精选资源",
  featuredKinds: { channel: "频道", group: "群组", bot: "机器人" } satisfies Record<
    EntryKind,
    string
  >,
  featuredVerified: "已认证",
  featuredPause: "暂停滚动",
  featuredResume: "继续滚动",
  sponsored: "赞助商推广",
  dismissPromos: "隐藏推广",
  hot: { channel: "频道", group: "群组", bot: "机器人" } satisfies Record<EntryKind, string>,
  shuffle: "换一换",
  latest: "新近收录",
  latestDescription: "查看刚加入目录的条目，按用途挑选感兴趣的内容",
  latestMore: "查看更多",
  latestLess: "收起",
  statsLabel: "收录统计",
  total: "已收录",
  ctaEyebrow: "免费收录",
  ctaTitle: "把公开频道、群组或机器人提交到目录",
  ctaText: "发送 Telegram 链接，确认资料并选择分类。审核结果由机器人私信通知。",
  ctaButton: "打开收录机器人",
  ctaGuide: "查看收录说明",
  more: "查看全部",
  rankings: "查看涨粉与活跃排行",
};

const en: typeof zh = {
  heading: "Find public Telegram channels, groups and bots",
  lead: "Browse public Telegram channels, groups and bots by keyword or category. Automated checks and human review help us maintain the directory. Links and content can change; report problems from the resource's detail page.",
  searchPlaceholder: "Search Telegram channels, groups and bots…",
  hotCategories: "Browse by category",
  featured: "Featured Resources",
  featuredKinds: { channel: "Channel", group: "Group", bot: "Bot" },
  featuredVerified: "Verified",
  featuredPause: "Pause scrolling",
  featuredResume: "Resume scrolling",
  sponsored: "Sponsored",
  dismissPromos: "Hide sponsored",
  hot: { channel: "Channels", group: "Groups", bot: "Bots" },
  shuffle: "Shuffle",
  latest: "Recently listed",
  latestDescription: "Explore recent additions and choose entries that fit your interests",
  latestMore: "Show more",
  latestLess: "Show less",
  statsLabel: "Directory stats",
  total: "Listed",
  ctaEyebrow: "Free listing",
  ctaTitle: "Submit a public channel, group or bot",
  ctaText:
    "Send a Telegram link, check the fetched details and choose a category. The bot sends your review result by private message.",
  ctaButton: "Open the submit bot",
  ctaGuide: "How submission works",
  more: "View all",
  rankings: "See growth and activity rankings",
};

const zhHant: typeof zh = {
  ...zh,
  sponsored: "贊助商推廣",
  dismissPromos: "隱藏推廣",
  heading: "尋找 Telegram 頻道、群組與機器人",
  lead: "TG搜尋整理公開的 Telegram 頻道、群組與機器人，可用關鍵字搜尋，也能依分類瀏覽。我們透過自動檢查與人工查核維護資料。連結和內容可能變動，發現問題時可在詳細資料頁回報。",
  searchPlaceholder: "搜尋頻道、群組或機器人…",
  hotCategories: "依分類瀏覽",
  featured: "精選資源",
  featuredKinds: { channel: "頻道", group: "群組", bot: "機器人" },
  featuredVerified: "已認證",
  featuredPause: "暫停捲動",
  featuredResume: "繼續捲動",
  latest: "最新收錄",
  latestMore: "查看更多",
  latestLess: "收起",
};

const dictionaries: Record<SiteLocale, typeof zh> = { zh, "zh-hant": zhHant, en };

export function homeUi(locale: SiteLocale) {
  return dictionaries[locale];
}
