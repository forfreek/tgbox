import type { SiteLocale } from "@tgbox/shared";

type PrivacyCopy = {
  description: string;
  intro: string;
  sections: { title: string; paragraphs: string[] }[];
  providers: string;
  googleServices: string;
  googlePrivacy: string;
  cloudflarePrivacy: string;
  contactTitle: string;
  contact: string;
  orBot: string;
  support: string;
  removal: string;
  changesTitle: string;
  changes: string;
};

const zh: PrivacyCopy = {
  description: "了解网站访问、搜索统计、内容反馈及第三方服务如何处理数据，以及联系和删除方式。",
  intro:
    "浏览 TGsearch 无需注册本站账号。使用网站、搜索、收录机器人或反馈功能时，会按相应功能处理数据。以下分别说明。",
  sections: [
    {
      title: "网站访问与本机存储",
      paragraphs: [
        "为提供访问、缓存内容和防范滥用，本站及 Cloudflare 等基础设施服务商会处理 IP 地址、请求地址和浏览器等请求信息。这与站内搜索统计台账是不同的数据处理环节。",
        "浏览器会保存主题、语言和公告关闭状态等偏好。小程序还会使用会话存储保存 Telegram 提供的登录资料和短期账户缓存，用于完成当前会话的请求。清除浏览器存储可能重置偏好或需要重新打开小程序。",
      ],
    },
    {
      title: "Google 统计与广告服务",
      paragraphs: [
        "网站通过 Google Tag Manager 接入 Google Analytics，并在部分内容页接入 Google AdSense 广告服务。加载广告脚本不代表页面一定展示广告。",
        "Google 服务可能读取或设置 Cookie，并处理访问页面的地址、IP 地址、来源、设备及浏览器信息和互动事件。标签的自动测量设置还可能处理站内搜索、表单互动及页面中可识别的用户信息。请勿在搜索框或反馈说明中填写密码、证件号码等敏感信息。",
        "Google 数据的用途和处理方式受其服务设置、适用政策及你的相关选择影响。下方提供 Google 对合作网站数据处理方式的说明。",
      ],
    },
    {
      title: "站内搜索统计",
      paragraphs: [
        "网站、小程序及机器人的搜索统计与 Google Analytics 是独立的系统。相应统计开启时，搜索词和搜索事件会发送到本站服务器，用于搜索结果复核、汇总热门搜索及改进服务。客户端会发送事件编号、搜索词、语言、触发方式和是否有结果等信息。",
        "服务器会校验和规范化搜索词，并使用从会话、IP 或 Telegram 身份派生的标识进行去重和限流。搜索统计台账不保存明文 IP 或 Telegram 用户 ID，但这种处理不等于所有记录完全匿名，也不能保证识别出所有敏感输入。",
        "网页搜索统计可能设置短期会话 Cookie。小程序和机器人会处理 Telegram 提供的身份信息，以完成请求和防范滥用；不能将 inline 搜索理解为从不产生统计记录。",
      ],
    },
    {
      title: "提交收录与内容反馈",
      paragraphs: [
        "提交收录时，会处理 Telegram 用户 ID、用户名、界面语言，以及你主动提交的链接、分类和标签，用于审核、通知结果和限制滥用。",
        "使用“报告失效”时，会处理目标条目、所选原因、补充说明、提交来源和时间，并使用会话或身份相关标识限制重复提交。反馈提交后由管理员核查，不会自动下架内容。相关会话 Cookie 或人机验证会按功能配置使用。",
      ],
    },
    {
      title: "公开条目与第三方链接",
      paragraphs: [
        "条目的名称、简介、头像、成员数据和可获取的近期公开消息来自 Telegram 公开页面，并随维护任务更新。资料可能存在缺失或时间差，失效状态需要检测和处理。",
        "打开 Telegram 或其他外部网站后，相应服务会按自己的政策处理访问。本站的公开收录不代表对外部内容、可用性或数据处理方式作出保证。",
      ],
    },
    {
      title: "存储、保存与浏览器选择",
      paragraphs: [
        "本站使用 Cloudflare 的数据库和文件存储等服务保存业务数据。保存期限取决于业务用途、后台保留设置及相应服务政策；第三方统计和广告数据的保存也受对应服务设置约束。",
        "你可以使用浏览器的隐私设置管理 Cookie，或清除本站本地存储。这可能影响偏好和验证会话；清除本机数据不会自动删除已经保存在服务器或第三方服务中的记录。",
      ],
    },
  ],
  providers: "服务商说明",
  googleServices: "Google 如何使用合作网站或应用中的信息",
  googlePrivacy: "Google 隐私政策",
  cloudflarePrivacy: "Cloudflare 隐私政策",
  contactTitle: "查询、更正与删除请求",
  contact: "如需查询数据处理方式、更正资料或申请删除记录，请联系",
  orBot: "，或私聊本站机器人",
  support: "并发送 /support。",
  removal:
    "请说明相关条目或记录，以及你的具体请求，避免发送不必要的敏感资料。为防止误删他人内容，处理前可能需要核实你与该条目或记录的关系。",
  changesTitle: "政策更新",
  changes: "数据处理方式或使用的服务发生变化时，我们会更新本页及顶部日期。",
};

const hant: PrivacyCopy = {
  description: "了解網站瀏覽、搜尋統計、內容回報與第三方服務如何處理資料，以及聯絡和刪除方式。",
  intro:
    "瀏覽 TGsearch 不必註冊本站帳號。使用網站、搜尋、收錄機器人或回報功能時，我們會依各項功能處理資料，以下分別說明。",
  sections: [
    {
      title: "網站瀏覽與本機儲存",
      paragraphs: [
        "為提供網站連線、快取內容及防止濫用，本站與 Cloudflare 等基礎設施服務商會處理 IP 位址、請求網址和瀏覽器等連線資訊。這與站內搜尋統計紀錄屬於不同的資料處理環節。",
        "瀏覽器會儲存佈景主題、語言及公告關閉狀態等偏好設定。小程式也會透過工作階段儲存空間，保留 Telegram 提供的登入資料與短期帳號快取，以完成目前的請求。清除瀏覽器資料可能重設偏好，或需要重新開啟小程式。",
      ],
    },
    {
      title: "Google 統計與廣告服務",
      paragraphs: [
        "網站透過 Google Tag Manager 串接 Google Analytics，並在部分內容頁使用 Google AdSense 廣告服務。載入廣告程式不代表頁面一定會顯示廣告。",
        "Google 服務可能讀取或設定 Cookie，並處理瀏覽頁面的網址、IP 位址、流量來源、裝置與瀏覽器資訊及互動事件。標籤的自動評估設定也可能處理站內搜尋、表單互動，以及頁面中可辨識使用者的資訊。請勿在搜尋欄或回報說明中填寫密碼、證件號碼等敏感資料。",
        "Google 資料的用途與處理方式，會受到服務設定、適用政策及你的相關選擇影響。下方提供 Google 如何處理合作網站資料的說明。",
      ],
    },
    {
      title: "站內搜尋統計",
      paragraphs: [
        "網站、小程式與機器人的搜尋統計，和 Google Analytics 是不同的系統。相關統計開啟時，搜尋字詞與搜尋事件會傳送至本站伺服器，用於核對搜尋結果、彙整熱門搜尋及改善服務。用戶端會傳送事件編號、搜尋字詞、語言、觸發方式及是否有結果等資訊。",
        "伺服器會驗證並正規化搜尋字詞，再使用依工作階段、IP 或 Telegram 身分衍生的識別碼進行去重與流量限制。搜尋統計紀錄不儲存明文 IP 或 Telegram 使用者 ID，但不代表所有紀錄都完全匿名，也無法保證辨識出所有敏感輸入。",
        "網頁搜尋統計可能設定短期工作階段 Cookie。小程式與機器人會處理 Telegram 提供的身分資訊，以完成請求並防止濫用；inline 搜尋也可能產生統計紀錄。",
      ],
    },
    {
      title: "提交收錄與內容回報",
      paragraphs: [
        "提交收錄時，我們會處理 Telegram 使用者 ID、使用者名稱、介面語言，以及你主動提供的連結、分類與標籤，用於審核、通知結果及防止濫用。",
        "使用「回報失效」時，系統會處理目標項目、所選原因、補充說明、提交來源與時間，並使用工作階段或身分相關識別碼限制重複提交。回報由管理員查核，不會自動下架內容。相關工作階段 Cookie 或人機驗證會依功能設定使用。",
      ],
    },
    {
      title: "公開項目與第三方連結",
      paragraphs: [
        "項目的名稱、簡介、頭像、成員資料與可取得的近期公開訊息，來自 Telegram 公開頁面，並隨維護作業更新。資料可能缺漏或有時間差，失效狀態需要經過檢測與處理。",
        "開啟 Telegram 或其他外部網站後，該服務會依自己的政策處理瀏覽資料。本站公開收錄不代表對外部內容、可用性或資料處理方式提供保證。",
      ],
    },
    {
      title: "儲存、保留與瀏覽器設定",
      paragraphs: [
        "本站使用 Cloudflare 的資料庫與檔案儲存等服務保存業務資料。保留期限取決於業務用途、後台保留設定及相關服務政策；第三方統計與廣告資料的保留方式，也受到各服務設定規範。",
        "你可以透過瀏覽器的隱私權設定管理 Cookie，或清除本站的本機儲存資料。這可能影響偏好與驗證工作階段；清除本機資料不會自動刪除伺服器或第三方服務已保存的紀錄。",
      ],
    },
  ],
  providers: "服務商說明",
  googleServices: "Google 如何使用合作網站或應用程式中的資訊",
  googlePrivacy: "Google 隱私權政策",
  cloudflarePrivacy: "Cloudflare 隱私權政策",
  contactTitle: "查詢、更正與刪除申請",
  contact: "如需了解資料處理方式、更正資訊或申請刪除紀錄，請聯絡",
  orBot: "，或私訊本站機器人",
  support: "並傳送 /support。",
  removal:
    "請說明相關項目或紀錄及具體需求，避免提供不必要的敏感資料。為避免誤刪他人內容，處理前可能需要確認你與該項目或紀錄的關係。",
  changesTitle: "政策更新",
  changes: "資料處理方式或使用的服務有所調整時，我們會更新本頁內容及上方日期。",
};

const en: PrivacyCopy = {
  description:
    "How browsing, search statistics, content reports and third-party services handle data, and how to contact us about removal.",
  intro:
    "You do not need a site account to browse TGsearch. The website, search, submission bot and reporting features process data for their respective functions, as described below.",
  sections: [
    {
      title: "Browsing and browser storage",
      paragraphs: [
        "To serve and cache content and prevent abuse, the site and infrastructure providers such as Cloudflare process request information, including IP addresses, requested URLs and browser information. This processing is separate from the site's search statistics records.",
        "Your browser stores preferences such as theme, language and dismissed announcements. The Mini App also uses session storage for login data supplied by Telegram and short-lived account information needed for the current session. Clearing browser data may reset preferences or require reopening the Mini App.",
      ],
    },
    {
      title: "Google analytics and advertising services",
      paragraphs: [
        "The site uses Google Analytics through Google Tag Manager and includes Google AdSense on some content pages. Loading an advertising script does not mean that an ad will appear.",
        "Google services may read or set cookies and process visited URLs, IP addresses, referrers, device and browser information, and interaction events. Automatic tag measurement settings may also process site searches, form interactions and information that identifies a user on a page. Do not enter passwords, identity document numbers or other sensitive information in search or report fields.",
        "How Google uses this data depends on its service settings, applicable policies and your related choices. Links below explain Google's handling of information from partner sites.",
      ],
    },
    {
      title: "The site's search statistics",
      paragraphs: [
        "Search statistics for the website, Mini App and bot are separate from Google Analytics. When enabled for the relevant service, search terms and events are sent to our server to check search results, aggregate trending searches and improve the service. The client sends an event ID, search term, language, trigger and whether results were found.",
        "The server validates and normalizes search terms and uses identifiers derived from a session, IP address or Telegram identity for deduplication and rate limits. Search statistics records do not store plaintext IP addresses or Telegram user IDs. This does not make all records fully anonymous or guarantee detection of every sensitive input.",
        "Website search statistics may set a short-lived session cookie. The Mini App and bot process identity information provided by Telegram to handle requests and prevent abuse. Inline searches may also generate statistics records.",
      ],
    },
    {
      title: "Submissions and content reports",
      paragraphs: [
        "For submissions, we process your Telegram user ID, username, interface language and the links, categories and tags you provide to review the submission, notify you of the result and prevent abuse.",
        "A content report includes its target entry, selected reason, additional details, source and submission time. Session or identity-related identifiers limit duplicate submissions. An administrator reviews reports; submitting one does not automatically remove content. Session cookies or verification services are used according to the feature's configuration.",
      ],
    },
    {
      title: "Public entries and external links",
      paragraphs: [
        "Entry names, descriptions, avatars, member information and available recent public posts come from public Telegram pages and are refreshed through maintenance tasks. Information may be missing or delayed, and unavailable entries require checks and processing.",
        "When you open Telegram or another external site, that service processes your visit under its own policies. A directory listing does not guarantee the external content, availability or data practices.",
      ],
    },
    {
      title: "Storage, retention and browser choices",
      paragraphs: [
        "The site uses services including Cloudflare databases and file storage for operational data. Retention depends on the business purpose, configured retention settings and relevant service policies. Third-party analytics and advertising data are also subject to those services' settings.",
        "You can manage cookies through your browser's privacy settings or clear this site's local storage. This may affect preferences and verification sessions. Clearing browser data does not automatically delete records already stored on servers or by third-party services.",
      ],
    },
  ],
  providers: "Provider information",
  googleServices: "How Google uses information from partner sites and apps",
  googlePrivacy: "Google Privacy Policy",
  cloudflarePrivacy: "Cloudflare Privacy Policy",
  contactTitle: "Access, corrections and removal requests",
  contact: "For questions about data processing, corrections or removal requests, contact",
  orBot: " or message our bot",
  support: " and send /support.",
  removal:
    "Identify the relevant entry or record and explain your request without sending unnecessary sensitive information. We may need to verify your connection to it before taking action to avoid removing someone else's content.",
  changesTitle: "Changes to this policy",
  changes: "When data practices or services change, we will update this page and the date above.",
};

export function privacyUi(locale: SiteLocale): PrivacyCopy {
  return locale === "zh-hant" ? hant : locale === "en" ? en : zh;
}
