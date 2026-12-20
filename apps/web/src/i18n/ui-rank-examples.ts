import type { EntryKind, SiteLocale } from "@tgbox/shared";

type RankExampleStrings = {
  title: string;
  intro: string;
  period: { weekly: string; monthly: string };
  metric: Record<EntryKind, string>;
  baseline: string;
  current: string;
  age: string;
  earlier: string;
  zero: string;
  history: string;
  metricNote: string;
  caution: string;
};

const dictionaries: Record<SiteLocale, RankExampleStrings> = {
  zh: {
    title: "本期增长怎么算",
    intro: "以下取各增长榜首条可比较记录，列出用于计算的两个数值。",
    period: { weekly: "周榜示例", monthly: "月榜示例" },
    metric: { channel: "订阅人数", group: "成员数", bot: "月活跃用户数" },
    baseline: "历史基线",
    current: "本次榜单数值",
    age: "基线距榜单更新 {days} 天。",
    earlier: "基线早于榜单标注的周期，请结合日期阅读增量。",
    zero: "基线为零，仅显示增加数，不计算百分比。",
    history: "查看历史采样",
    metricNote: "机器人的增长比较的是月活跃用户数变化，不是新增注册人数。",
    caution:
      "小基数容易出现较高涨幅，请同时看增加数。突然变化可回详情页查看前后采样；增长本身不能证明内容质量。当前数值的采集时间未提供，快照时间不是各条目的采集时间。",
  },
  "zh-hant": {
    title: "這次成長怎麼算",
    intro: "從週榜與月榜各取第一筆可比較的紀錄，列出計算使用的兩個數值。",
    period: { weekly: "週榜範例", monthly: "月榜範例" },
    metric: { channel: "訂閱人數", group: "成員人數", bot: "每月活躍使用者數" },
    baseline: "歷史基準值",
    current: "本次排行數值",
    age: "基準值距離這次排行更新 {days} 天。",
    earlier: "基準日期早於榜單標示的週期，閱讀增加量時請一併確認日期。",
    zero: "基準值為零，只顯示增加人數，不計算成長率。",
    history: "查看歷史取樣",
    metricNote: "機器人成長比較的是每月活躍使用者數的變化，不是新增註冊人數。",
    caution:
      "起點較低時，成長率容易顯得很高，建議同時看增加人數。突然變化可到詳細頁面查看前後取樣，成長本身不代表內容品質。現有資料未提供目前數值的採集時間，快照時間不能當作每筆資料的採集時間。",
  },
  en: {
    title: "How these changes are calculated",
    intro:
      "The first comparable entry from each growth list shows the two values used in the calculation.",
    period: { weekly: "Weekly example", monthly: "Monthly example" },
    metric: { channel: "Subscribers", group: "Members", bot: "Monthly active users" },
    baseline: "Historical baseline",
    current: "Value in this ranking update",
    age: "The baseline is {days} days before this ranking update.",
    earlier:
      "The baseline predates the period in the list label. Read the change alongside its date.",
    zero: "The baseline is zero, so only the increase is shown; a percentage is not calculated.",
    history: "View historical samples",
    metricNote: "Bot growth measures a change in monthly active users, not newly registered users.",
    caution:
      "A small baseline can produce a large percentage; consider the absolute increase too. Check surrounding historical samples for sudden changes. Growth alone does not establish content quality. Collection times for current values are unavailable; the snapshot time is not each entry's collection time.",
  },
};

export const rankExamplesUi = (locale: SiteLocale) => dictionaries[locale];
