import type { SiteLocale } from "@tgbox/shared";
import { groupDirectoryUi } from "./ui-group-directory.ts";

type AiCategoryStrings = {
  title: string;
  description: string;
  introduction: string;
  sorts: { members: string; latest: string };
  filters: string;
  promotions: string;
  missingDescription: string;
  members: string;
  unknownMembers: string;
  unknownLanguage: string;
  related: string;
  topics: string;
  resources: string;
  guideTitle: string;
  guideSummary: string;
};

const dictionaries: Record<
  SiteLocale,
  Omit<AiCategoryStrings, "title" | "description" | "introduction">
> = {
  zh: {
    sorts: {
      members: "当前按成员数排列，未获取成员数的条目排在其后。",
      latest: "当前按本站收录时间排列，较新收录的条目在前。",
    },
    filters: "语言和标签筛选仅作用于当前页，支持组合选择。标签旁的数量为当前页匹配条目数。",
    promotions: "站点置顶和本分类置顶优先展示，推广条目带有标记。",
    missingDescription: "@{username} 收录于 AI 群组分类，尚无简介。可进入详情页查看已有资料。",
    members: "{n} 名成员",
    unknownMembers: "成员数未获取",
    unknownLanguage: "语言未识别",
    related: "继续浏览 AI 资源",
    topics: "这些群组使用的标签",
    resources: "其他 AI 分类",
    guideTitle: "AI 交流群怎么选",
    guideSummary: "先按工具和问题找社群，再核对语言、群规和项目入口。",
  },
  "zh-hant": {
    sorts: {
      members: "目前依成員人數排序，尚未取得人數的項目列於後方。",
      latest: "目前依本站收錄日期排序，最近加入目錄的群組列於前方。",
    },
    filters: "語言與標籤可搭配篩選，範圍限於本頁。標籤旁的數字代表本頁符合的項目數。",
    promotions: "全站與本分類的置頂項目會優先顯示，推廣項目另有標示。",
    missingDescription: "@{username} 已列入 AI 群組分類，目前尚無簡介。詳細頁面提供現有資料。",
    members: "{n} 位成員",
    unknownMembers: "尚未取得成員人數",
    unknownLanguage: "尚未辨識語言",
    related: "探索更多 AI 資源",
    topics: "此分類群組的標籤",
    resources: "其他 AI 資源分類",
    guideTitle: "AI 討論群組怎麼找",
    guideSummary: "從正在使用的工具出發，再確認語言、群組規範和專案連結。",
  },
  en: {
    sorts: {
      members: "Ordered by member count, with unavailable counts placed last.",
      latest: "Ordered by the date added to TGsearch, with recent listings first.",
    },
    filters:
      "Language and tag filters can be combined and apply to this page only. Tag counts show matching listings on this page.",
    promotions: "Site-wide and category pins appear first. Promoted listings carry a label.",
    missingDescription:
      "@{username} is listed in the AI groups category. A description is not available yet. Open the listing for the details on file.",
    members: "{n} members",
    unknownMembers: "Member count unavailable",
    unknownLanguage: "Language undetected",
    related: "Explore related AI resources",
    topics: "Tags used by these groups",
    resources: "Other AI categories",
    guideTitle: "How to choose an AI discussion group",
    guideSummary: "Match your tool and question, then check the language, rules and project links.",
  },
};

export function aiCategoryUi(locale: SiteLocale): AiCategoryStrings {
  const copy = groupDirectoryUi(locale);
  return { ...dictionaries[locale], ...(copy.categories.ai ?? copy.directory) };
}
