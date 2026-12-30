import type { EntryKind, SiteLocale } from "@tgbox/shared";
import { botDirectoryUi } from "./ui-bot-directory.ts";
import { channelDirectoryUi } from "./ui-channel-directory.ts";
import { groupDirectoryUi } from "./ui-group-directory.ts";

/**
 * Search-facing copy: titles, meta descriptions, keyword sets, the auto-written entry summary
 * and the about-page FAQ. Kept apart from `ui.ts` because the wording is chosen for search
 * demand (see `docs/seo.md`), not for the on-screen layout — even where a page shows it too.
 */
const zh = {
  /** Appended to paged listings so page 2+ never repeats page 1's title. */
  pageSuffix: " · 第 {n} 页",
  /** Entry names injected into listing descriptions so no two listings read alike. */
  examples: { wrap: "（如{list}）", separator: "、" },
  home: {
    title: "TG搜索 · Telegram 电报频道、群组与机器人导航",
    description:
      "TG搜索是一个 Telegram（纸飞机）资源导航网站，已收录 {total} 个频道、群组和机器人。通过关键词搜索、分类和标签，查找感兴趣的电报频道、交流群和实用工具。",
  },
  kind: {
    channel: {
      title: channelDirectoryUi("zh").directory.title,
      description: channelDirectoryUi("zh").directory.description,
    },
    group: {
      title: groupDirectoryUi("zh").directory.title,
      description: groupDirectoryUi("zh").directory.description,
    },
    bot: {
      title: botDirectoryUi("zh").directory.title,
      description: botDirectoryUi("zh").directory.description,
    },
  } satisfies Record<EntryKind, { title: string; description: string }>,
  category: {
    title: "{category}{kind}目录 · Telegram {category}{kind}推荐",
    description:
      "TGsearch 收录的{category}类 Telegram {kind}共 {n} 个{examples}，按成员数排序，含成员数、简介、活跃度和标签，数据定期自动更新。",
  },
  tag: {
    title: "{tag} · Telegram 频道群组与机器人标签",
    description:
      "带有“{tag}”标签的 Telegram 频道、群组和机器人共 {n} 个{examples}，按成员数排序，可继续浏览相关标签发现更多电报频道。",
  },
  tags: {
    title: "Telegram 标签索引 · 按标签找频道群组和机器人",
    description:
      "TGsearch 的全部 {n} 个标签，按主题和属性分组，覆盖 {total} 个 Telegram 频道、群组和机器人。点开任意标签即可看到同一主题下的全部条目。",
  },
  rank: {
    title: "电报频道排名 · Telegram 群组与机器人排行榜",
    description:
      "电报频道排名：按周涨粉、月涨粉、最新收录和活跃度排列的 Telegram 频道、群组和机器人排行榜，数据随站点定期自动更新。",
  },
  guides: {
    title: "Telegram 使用指南 · 频道怎么找、怎么运营",
    description:
      "TGsearch 使用指南介绍频道筛选、频道群组与机器人的使用方式，以及准备收录资料的方法。结合公开说明与本站页面，逐步核对资源是否适合自己的用途。",
  },
  about: {
    title: "关于 TGsearch · 开源的 Telegram 综合资源导航",
    description:
      "了解 TGsearch 如何整理公开的 Telegram 资源、刷新条目资料、处理收录与反馈，以及本站代码和 tgbox 上游项目的来源。",
  },
  detail: {
    title: "{title}（@{username}）· Telegram {kind}",
  },
  /** Entry identity and optional facts for the detail summary. */
  summary: {
    lead: "{title}（@{username}）",
    members: "公开资料记录 {n} {noun}",
    created: "创建日期为 {date}",
    activity: "近期活跃程度为{tier}",
    language: "主要语言为{language}",
    topics: "主题标签为{topics}",
    topicSeparator: "、",
    updated: "资料更新于 {date}",
    separator: "，",
    terminator: "。",
  },
  keywords: {
    base: ["Telegram", "电报", "电报频道", "电报群", "电报机器人", "TGsearch"],
    kind: {
      channel: ["电报频道大全", "tg频道", "电报频道怎么搜索", "telegram频道", "电报频道排名"],
      group: ["电报群组", "tg群组分享", "电报群怎么搜索", "tg群组入口", "telegram群组"],
      bot: ["电报机器人索引", "tg机器人", "telegram bot", "电报机器人大全"],
    } satisfies Record<EntryKind, string[]>,
    rank: ["电报频道排名", "电报频道排行榜", "telegram频道排名", "电报涨粉排行"],
    tags: ["电报频道标签", "telegram标签", "电报频道分类", "按标签找电报频道"],
    guides: ["telegram 教程", "电报频道怎么找", "电报频道怎么运营", "telegram 频道群组区别"],
    /** "科技频道" / "Tech channels" — how a category and a kind read as one search term. */
    categoryKind: "{category}{kind}",
  },
  faqHeading: "常见问题",
  faq: [
    {
      question: "怎么找 Telegram 频道？",
      answer:
        "先在 TGsearch 按分类、标签或关键词找到候选，再查看详情页的简介、语言和公开数据。频道可结合最近消息判断主题与更新节奏，最后通过“直达”打开 Telegram 核对原始内容。",
    },
    {
      question: "怎么提交收录自己的频道、群组或机器人？",
      answer:
        "打开本站“提交收录说明”，使用页内的收录机器人发送公开 Telegram 链接。确认抓取到的资料并选择分类、标签，提交后等待审核通知。普通收录免费，通过审核的条目随网站构建发布。",
    },
    {
      question: "数据多久更新一次？",
      answer:
        "资料由定时任务从公开页面获取，再随网站构建发布。可用字段因条目类型和公开资料而异。成员趋势需要逐次积累。失效状态经重复检测确认后处理，详情与 Telegram 当前页面可能存在时间差。",
    },
    {
      question: "收录要收费吗？“推广”是什么意思？",
      answer:
        "普通收录免费，审核通过后进入相应分类。付费或合作展示使用“推广”标记，并按对应位置展示。选择条目时，可继续核对其简介、原始内容和使用条件。",
    },
    {
      question: "发现违规内容或想删除自己的条目怎么办？",
      answer:
        "使用本站收录机器人发送 /support，提供条目用户名、本站链接和需要更正或删除的原因，按机器人提示提交反馈。条目资料来自外部公开页面，相关内容由其发布者提供。",
    },
  ],
};

const en: typeof zh = {
  pageSuffix: " · Page {n}",
  examples: { wrap: " such as {list}", separator: ", " },
  home: {
    title: "TGsearch · Telegram Channels, Groups & Bots Directory",
    description:
      "TGsearch is a Telegram directory with {total} channels, groups and bots. Use search, categories and tags to explore and discover curated Telegram content.",
  },
  kind: {
    channel: {
      title: channelDirectoryUi("en").directory.title,
      description: channelDirectoryUi("en").directory.description,
    },
    group: {
      title: groupDirectoryUi("en").directory.title,
      description: groupDirectoryUi("en").directory.description,
    },
    bot: {
      title: botDirectoryUi("en").directory.title,
      description: botDirectoryUi("en").directory.description,
    },
  },
  category: {
    title: "{category} Telegram {kind} — List & Directory",
    description:
      "{n} Telegram {kind} in {category}{examples}, sorted by member count, with descriptions, activity levels and tags. Updated automatically.",
  },
  tag: {
    title: "{tag} — Telegram Channels, Groups & Bots",
    description:
      "{n} Telegram channels, groups and bots tagged “{tag}”{examples}, sorted by member count, plus related tags to keep exploring.",
  },
  tags: {
    title: "Telegram Tags — Browse Channels, Groups & Bots by Topic",
    description:
      "All {n} tags in use on TGsearch, grouped by topic and attribute, across {total} Telegram channels, groups and bots. Open a tag to see everything listed under it.",
  },
  rank: {
    title: "Telegram Rankings — Top & Fastest-growing Channels",
    description:
      "Telegram channels, groups and bots ranked by weekly and monthly growth, newest listings and activity level — refreshed automatically with the rest of the directory.",
  },
  guides: {
    title: "Telegram Guides — Finding, Comparing and Growing Channels",
    description:
      "TGsearch guides cover finding channels, using groups and bots, and preparing a listing. Use documented features and directory examples to check which resources fit your needs.",
  },
  about: {
    title: "About TGsearch — Open-source Telegram Directory",
    description:
      "Learn how TGsearch organizes public Telegram resources, refreshes entries and handles submissions and feedback. Find this site's code and its tgbox upstream project.",
  },
  detail: {
    title: "{title} (@{username}) — Telegram {kind}",
  },
  summary: {
    lead: "{title} (@{username})",
    members: "Public profile count: {n} {noun}",
    created: "Created on {date}",
    activity: "Recent activity: {tier}",
    language: "Primary language: {language}",
    topics: "Tags: {topics}",
    topicSeparator: " / ",
    updated: "Profile updated on {date}",
    separator: ". ",
    terminator: ".",
  },
  keywords: {
    base: ["telegram", "telegram directory", "telegram directory websites", "TGsearch"],
    kind: {
      channel: [
        "telegram channels list",
        "telegram channels search",
        "telegram channels to join",
        "find telegram channels",
        "telegram channel list 2026",
      ],
      group: [
        "telegram groups search",
        "telegram groups links list",
        "find telegram groups",
        "telegram groups to join",
      ],
      bot: ["telegram bots list", "telegram bot directory", "useful telegram bots"],
    },
    rank: [
      "top telegram channels",
      "fastest growing telegram channels",
      "telegram channel ranking",
    ],
    tags: ["telegram tags", "telegram channel tags", "browse telegram channels by topic"],
    guides: [
      "telegram guide",
      "how to find telegram channels",
      "channel vs group vs bot",
      "how to grow a telegram channel",
    ],
    categoryKind: "{category} {kind}",
  },
  faqHeading: "Frequently asked questions",
  faq: [
    {
      question: "How do I find good Telegram channels?",
      answer:
        "Build a shortlist using categories, tags or keywords on TGsearch. Check each description, language and available public data. For channels, review recent posts and their dates, then use the direct link to verify the original content on Telegram.",
    },
    {
      question: "How do I get my channel, group or bot listed?",
      answer:
        "Open the submission guide on this site and use its bot link to send a public Telegram URL. Check the fetched details, choose a category and optional tags, then submit for review. Regular listing is free. Approved entries are published with a site build.",
    },
    {
      question: "How often is the data updated?",
      answer:
        "Scheduled tasks fetch public information, which is published with a site build. Available fields depend on the entry type and source. Member history accumulates over time. Repeated checks confirm unavailable entries, and directory information may lag behind Telegram.",
    },
    {
      question: "Does listing cost anything? What does “Promoted” mean?",
      answer:
        "Regular listing is free, and approved entries appear in their categories. Paid or partner placements carry a “Promoted” label and appear in their assigned positions. Check the description, original content and usage conditions before choosing an entry.",
    },
    {
      question: "How do I report abuse or remove my entry?",
      answer:
        "Send /support to the submission bot linked on this site. Provide the username, directory URL and reason for the correction or removal, then follow the bot instructions. Entry information comes from external public pages and their publishers.",
    },
  ],
};

const zhHant: typeof zh = {
  ...zh,
  kind: {
    ...zh.kind,
    group: {
      title: groupDirectoryUi("zh-hant").directory.title,
      description: groupDirectoryUi("zh-hant").directory.description,
    },
    channel: {
      title: channelDirectoryUi("zh-hant").directory.title,
      description: channelDirectoryUi("zh-hant").directory.description,
    },
    bot: {
      title: botDirectoryUi("zh-hant").directory.title,
      description: botDirectoryUi("zh-hant").directory.description,
    },
  },
  home: {
    title: "TG搜尋 · Telegram 電報頻道、群組與機器人導覽",
    description:
      "TG搜尋是 Telegram 資源整合平台，已收錄 {total} 個頻道、群組與機器人，透過站內搜尋、分類與標籤，輕鬆探索電報精選內容，找到感興趣的主題。",
  },
};

const dictionaries: Record<SiteLocale, typeof zh> = { zh, "zh-hant": zhHant, en };

export function seoUi(locale: SiteLocale) {
  return dictionaries[locale];
}
