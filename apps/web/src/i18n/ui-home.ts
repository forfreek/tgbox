import type { EntryKind, SiteLocale } from "@tgbox/shared";

const zh = {
  heading: "查找 Telegram 频道、群组和机器人",
  lead: "TG搜索是一个中文 Telegram（电报）资源搜索与导航平台，提供精选的群组、频道和机器人目录。通过高效的搜索引擎与分类导航，帮助用户快速发现优质资源。结合自动化检测与人工审核机制，持续清理失效资源，确保收录内容的质量与可用性。",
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
  lead: "TGSearch is a Telegram search engine and resource directory featuring curated groups, channels, and bots. Discover relevant Telegram resources through efficient search and organized categories. Automated availability checks and human moderation help maintain a reliable, high-quality directory.",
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
  lead: "TG搜尋是專為 Telegram 打造的資源搜尋與導覽平台，提供精選群組、頻道及機器人目錄。透過快速搜尋與分類瀏覽，輕鬆探索各類優質資源。結合自動化檢測與人工審核機制，定期清除失效連結，維護收錄資源的品質與可用性。",
  searchPlaceholder: "搜尋頻道、群組或機器人…",
  hotCategories: "依分類瀏覽",
  featured: "精選資源",
  featuredKinds: { channel: "頻道", group: "群組", bot: "機器人" },
  featuredVerified: "已認證",
  featuredPause: "暫停捲動",
  featuredResume: "繼續捲動",
  latest: "最新收錄",
};

const dictionaries: Record<SiteLocale, typeof zh> = { zh, "zh-hant": zhHant, en };

export function homeUi(locale: SiteLocale) {
  return dictionaries[locale];
}
