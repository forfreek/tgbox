import type { SiteLocale } from "@tgbox/shared";

type BotPageCopy = {
  title: string;
  description: string;
  introduction: string;
  guideTitle?: string;
  guideSummary?: string;
};
type BotDirectoryCopy = { directory: BotPageCopy; categories: Record<string, BotPageCopy> };

const zh: BotDirectoryCopy = {
  directory: {
    title: "Telegram 电报机器人导航 · 按用途发现实用 Bot",
    description:
      "寻找实用的 Telegram 机器人：按用途浏览群组管理、AI 助手、翻译、搜索和订阅推送等工具，通过语言与标签筛选，找到适合自己的电报 Bot。",
    introduction:
      "想让 Telegram 帮你处理更多事情？从群组管理、AI 问答到翻译、搜索和订阅推送，这里按用途整理了各类电报机器人。先选一个想解决的问题，再结合功能简介、语言和标签，找到适合自己的工具。",
  },
  categories: {
    tools: {
      title: "Telegram 实用工具机器人 · 账号与日常小工具",
      description:
        "浏览 Telegram 实用工具机器人，寻找账号信息查询、投票与机器人管理等日常工具。结合功能简介、语言和标签，挑选适合自己用途的电报 Bot。",
      introduction:
        "查账号信息、创建投票，或管理自己的机器人，不一定要离开 Telegram。这里汇集了处理日常小任务的实用工具机器人，可以从功能简介入手，找一个能解决眼前问题的小帮手。",
    },
    messaging: {
      title: "Telegram 消息机器人 · 匿名留言与反馈收集",
      description:
        "寻找用于匿名留言、私信反馈和聊天互动的 Telegram 消息机器人。了解不同工具的消息收发方式，按沟通场景选择适合个人或社群的电报 Bot。",
      introduction:
        "想接收读者反馈、设置匿名留言入口，或尝试新的聊天方式？这些 Telegram 消息机器人提供了不同的沟通入口。可以先区分自己需要的是收集意见还是聊天互动，再查看各工具的使用方式。",
    },
    "group-admin": {
      title: "Telegram 群组管理机器人 · 验证、反垃圾与自动回复",
      guideTitle: "Rose、Shieldy 与入群验证设置指南",
      guideSummary: "先了解用途、管理员权限和停用前要检查的事项。",
      description:
        "寻找 Telegram 群组管理机器人，按入群验证、反垃圾消息、自动回复和定时发送等需求挑选工具，了解适合自己社群的电报群管功能。",
      introduction:
        "群里广告太多、新人入群需要验证，或想设置欢迎消息和自动回复？这里整理了用于 Telegram 群组管理的电报机器人，涵盖反垃圾消息、入群验证、定时发送与消息统计等用途，帮助群主按管理需求挑选合适的工具。",
    },
    search: {
      title: "Telegram 搜索机器人 · 查找频道、群组与内容",
      description:
        "浏览 Telegram 搜索机器人，寻找频道、群组、图片和其他内容的检索工具。按搜索范围和支持语言比较不同电报 Bot，选择适合自己的查找入口。",
      introduction:
        "只有一个关键词，却不知道去哪里找频道、群组或某类内容？这里的 Telegram 搜索机器人各有不同的检索范围，有的面向电报资源，有的用于图片或其他信息。先看清搜索对象，再挑选合适的入口。",
    },
    media: {
      title: "Telegram 影音下载机器人 · 视频与音乐工具",
      description:
        "寻找 Telegram 视频、音乐与影音下载机器人，查看不同工具支持的平台和文件类型，按保存视频、查找歌曲或处理音频的需求选择电报 Bot。",
      introduction:
        "想把视频或音乐整理到 Telegram 里，先确认工具支持哪种来源和文件类型。这里收录了影音下载与音乐相关机器人，方便按视频保存、歌曲查找等用途浏览，具体支持范围可从各条目的简介了解。",
    },
    ai: {
      title: "Telegram AI 机器人 · 问答、写作与图像创作",
      description:
        "探索 Telegram AI 机器人，按智能问答、辅助写作、图片视频生成和角色聊天等用途挑选工具，了解不同 AI 助手的功能与适用场景。",
      introduction:
        "想在 Telegram 里使用 AI 问答、辅助写作，或生成图片和视频？这里汇集了不同用途的 AI 机器人，包括多模型助手、内容创作工具和角色聊天应用。按功能浏览，找到适合日常提问、创作或娱乐的电报 AI 助手。",
    },
    giveaway: {
      title: "Telegram 抽奖机器人 · 社群抽奖与活动工具",
      description:
        "浏览 Telegram 抽奖机器人，寻找社群抽奖、邀请任务和互动活动工具。查看各工具的参与方式与功能简介，为群组或频道挑选合适的活动助手。",
      introduction:
        "准备给社群办一次抽奖，或用邀请任务带动活动参与？这里整理了 Telegram 抽奖与活动机器人，可以按参与方式、任务设置和使用语言寻找工具，为群组或频道安排互动活动。",
    },
    files: {
      title: "Telegram 文件机器人 · 网盘保存与文件处理",
      description:
        "查找 Telegram 文件与网盘机器人，按文件保存、网盘转存、下载和文件处理等用途浏览工具，了解支持的来源与操作方式，选择合适的电报 Bot。",
      introduction:
        "文件散落在聊天记录和网盘之间，想找一个更顺手的处理入口？这些 Telegram 机器人涉及文件保存、网盘转存、下载和文件处理等用途。可以先从文件来源与目标位置出发，再查看工具支持的操作。",
    },
    stickers: {
      title: "Telegram 贴纸机器人 · 表情制作与贴纸下载",
      description:
        "探索 Telegram 贴纸与表情机器人，寻找图片视频转贴纸、消息制图、表情制作和贴纸下载工具，为聊天创作与贴纸包管理挑选合适的电报 Bot。",
      introduction:
        "想把照片做成贴纸，把一句聊天消息变成图片，或整理喜欢的表情包？这里收录了 Telegram 贴纸与表情机器人，涵盖制作、查找和下载等用途，让聊天里的创意更容易变成可分享的贴纸。",
    },
    crypto: {
      title: "Telegram 加密钱包机器人 · 转账与支付工具",
      description:
        "浏览 Telegram 加密钱包机器人，了解与数字资产存储、转账和支付相关的工具，按支持币种、使用方式和功能简介寻找适合进一步了解的服务入口。",
      introduction:
        "想了解 Telegram 里的加密钱包和支付工具？本分类整理了涉及数字资产存储、转账与支付的机器人入口，便于比较不同服务的用途。选择前可以进一步了解其支持币种、费用与资产保管方式。",
    },
    games: {
      title: "Telegram 游戏机器人 · 答题与多人互动",
      description:
        "寻找 Telegram 游戏娱乐机器人，浏览知识问答、多人桌游和聊天小游戏等玩法，按个人休闲或群组互动场景，发现适合与朋友一起玩的电报 Bot。",
      introduction:
        "群聊想找点新玩法，或想和朋友来一局小游戏？从知识问答、井字棋到多人社交游戏，这里的 Telegram 游戏机器人提供了不同的互动方式。可以按参与人数和玩法，寻找适合个人休闲或群组活动的选择。",
    },
    analytics: {
      title: "Telegram 数据分析机器人 · 频道与群组统计",
      description:
        "探索 Telegram 数据分析机器人，了解频道统计、群聊发言记录和受众分析等工具，按运营观察与社群统计需求，寻找适合自己的电报数据助手。",
      introduction:
        "想了解频道表现，或看看群里的讨论和受众情况？这里整理了 Telegram 数据分析机器人，涉及频道统计、群聊发言统计与受众分析等用途，方便运营者根据想观察的指标选择工具。",
    },
    productivity: {
      title: "Telegram 效率机器人 · 提醒、签到与邮件工具",
      description:
        "浏览 Telegram 效率与提醒机器人，寻找签到考勤、邮件收发、通知和日常计算等工具，将常用任务带进聊天窗口，按工作与生活场景挑选助手。",
      introduction:
        "把一些琐碎任务交给聊天里的小工具，日常处理起来可能更顺手。这里收录了 Telegram 效率与提醒机器人，涉及签到考勤、邮件、通知和计算等场景，可以按自己的工作或生活习惯挑选。",
    },
    rss: {
      title: "Telegram RSS 机器人 · 订阅与更新推送",
      description:
        "寻找 Telegram RSS 订阅与推送机器人，了解网站订阅、社交动态转发和信息更新工具，按来源与接收方式选择助手，在 Telegram 集中关注内容更新。",
      introduction:
        "不想反复打开多个网站查看更新？这些 Telegram 订阅推送机器人可以作为关注 RSS 来源和社交动态的入口。先确认想订阅的内容来源，再比较推送位置和订阅方式，把关心的更新集中到聊天里。",
    },
    "channel-tools": {
      title: "Telegram 频道运营机器人 · 发布与订阅管理",
      description:
        "查找 Telegram 频道运营机器人，了解带按钮消息、内容发布、定时推送及付费订阅等工具，按频道日常运营需求选择合适的电报管理助手。",
      introduction:
        "运营频道时，排版发布、定时推送和订阅管理常常要反复操作。这里汇集了 Telegram 频道工具，涉及带按钮的消息、内容发布与付费订阅等用途，可以按日常运营流程寻找能帮上忙的机器人。",
    },
    translate: {
      title: "Telegram 翻译机器人 · 文字、群聊与语音翻译",
      description:
        "寻找 Telegram 翻译机器人，浏览文字翻译、群聊自动翻译、语音翻译及转文字工具，按外语阅读与多语言交流需求，挑选合适的电报语言助手。",
      introduction:
        "看不懂外语消息，或需要在多语言群组里交流？这里整理了 Telegram 翻译机器人，涵盖文字翻译、群聊自动翻译，以及部分语音翻译和转文字工具。无论是阅读外语内容，还是与不同语言的朋友聊天，都可以从这里寻找合适的语言助手。",
    },
    trading: {
      title: "Telegram 交易机器人 · 链上交易与订单工具",
      description:
        "了解 Telegram 链上交易机器人，按支持网络、跟单、限价单和自动卖出等功能浏览服务，比较不同工具的交易方式、费用与钱包连接要求。",
      introduction:
        "Telegram 里的交易机器人，支持的链和下单方式并不相同。本分类整理了链上交易工具入口，涉及跟单、限价单和自动卖出等功能，方便按交易流程了解不同服务，再核对费用和钱包连接要求。",
    },
  },
};

const zhHant: BotDirectoryCopy = {
  directory: {
    title: "Telegram 機器人導覽 · 依用途尋找實用 Bot",
    description:
      "尋找實用的 Telegram 機器人，依需求瀏覽群組管理、AI 助理、翻譯、搜尋與訂閱通知工具，搭配語言及標籤篩選，找到適合日常使用的電報 Bot。",
    introduction:
      "想讓 Telegram 幫忙處理更多日常大小事？從群組管理、AI 問答到翻譯、搜尋與訂閱通知，這裡依用途整理各類電報機器人。先選一項需求，再搭配功能簡介、語言與標籤，尋找適合自己的工具。",
  },
  categories: {
    tools: {
      title: "Telegram 實用工具機器人 · 帳號與日常小幫手",
      description:
        "探索 Telegram 實用工具機器人，尋找帳號資訊查詢、投票與機器人管理等日常小幫手，搭配功能簡介、語言及標籤，挑選符合需求的電報 Bot。",
      introduction:
        "查詢帳號資訊、建立投票，或管理自己的機器人，都能從 Telegram 裡的工具著手。這裡收錄處理日常小任務的實用機器人，不妨先看看功能簡介，找個能解決眼前問題的小幫手。",
    },
    messaging: {
      title: "Telegram 訊息機器人 · 匿名留言與意見回饋",
      description:
        "尋找匿名留言、私訊回饋與聊天互動用的 Telegram 機器人，了解各種訊息收發方式，依個人交流或社群互動需求，挑選合適的電報工具。",
      introduction:
        "想收集讀者的意見、設置匿名留言入口，或試試不同的聊天方式？這些 Telegram 訊息機器人提供多種溝通管道。先分清楚需要的是意見回饋還是聊天互動，再了解各項工具的使用方式。",
    },
    "group-admin": {
      title: "Telegram 群組管理機器人 · 入群驗證與自動回覆",
      guideTitle: "Rose、Shieldy 與入群驗證設定指南",
      guideSummary: "先了解功能用途、管理員權限，以及停用前的檢查事項。",
      description:
        "尋找 Telegram 群組管理機器人，依入群驗證、垃圾訊息攔截、自動回覆與排程發送等需求挑選工具，找到適合日常社群管理的電報小幫手。",
      introduction:
        "群裡廣告太多、新成員入群需要驗證，或想設定歡迎訊息與自動回覆？這裡整理了 Telegram 群組管理機器人，涵蓋垃圾訊息攔截、入群驗證、排程發送與訊息統計等用途，讓管理員依社群需求挑選工具。",
    },
    search: {
      title: "Telegram 搜尋機器人 · 尋找頻道、群組與內容",
      description:
        "探索 Telegram 搜尋機器人，尋找頻道、群組、圖片及其他內容的查詢工具，依搜尋範圍與支援語言比較功能，找到適合自己的電報搜尋入口。",
      introduction:
        "手上只有關鍵字，卻不知道去哪裡找頻道、群組或特定內容？這裡的 Telegram 搜尋機器人各有不同範圍，有些用來找電報資源，有些提供圖片或其他資訊查詢。先確認想找的內容，再選擇搜尋入口。",
    },
    media: {
      title: "Telegram 影音下載機器人 · 影片與音樂工具",
      description:
        "尋找 Telegram 影音下載與音樂機器人，了解各工具支援的平台及檔案格式，依儲存影片、查找歌曲或處理音訊等需求，挑選合適的電報 Bot。",
      introduction:
        "想把影片或音樂整理到 Telegram，先看看工具支援哪些來源與檔案格式。這裡收錄影音下載及音樂相關機器人，可依影片儲存、歌曲查詢等用途瀏覽，並從各項簡介了解實際支援範圍。",
    },
    ai: {
      title: "Telegram AI 機器人 · 問答、寫作與圖像創作",
      description:
        "探索 Telegram AI 機器人，依智慧問答、寫作輔助、圖片影片生成與角色聊天等需求挑選工具，了解不同 AI 助理的功能與適用情境。",
      introduction:
        "想在 Telegram 裡使用 AI 問答、輔助寫作，或生成圖片與影片？這裡整理了不同用途的 AI 機器人，包括多模型助理、內容創作工具及角色聊天應用。依功能瀏覽，尋找適合日常提問、創作或休閒的 AI 小幫手。",
    },
    giveaway: {
      title: "Telegram 抽獎機器人 · 社群活動與互動工具",
      description:
        "尋找 Telegram 抽獎機器人，探索社群抽獎、邀請任務與互動活動工具，了解參加方式及功能，為群組或頻道挑選合適的活動小幫手。",
      introduction:
        "準備替社群辦場抽獎，或透過邀請任務增加活動參與？這裡整理了 Telegram 抽獎及活動機器人，可依參加方式、任務設定與使用語言尋找工具，替群組或頻道安排互動活動。",
    },
    files: {
      title: "Telegram 檔案機器人 · 雲端硬碟與檔案處理",
      description:
        "尋找 Telegram 檔案及雲端硬碟機器人，依檔案儲存、轉存、下載與處理等需求瀏覽工具，了解支援來源與操作方式，挑選合適的電報 Bot。",
      introduction:
        "檔案散落在聊天紀錄與雲端硬碟之間，想找個順手的整理入口？這些 Telegram 機器人提供檔案儲存、轉存、下載及處理等不同用途。先想好檔案從哪裡來、要放到哪裡，再查看工具支援的操作。",
    },
    stickers: {
      title: "Telegram 貼圖機器人 · 表情符號與貼圖製作",
      description:
        "探索 Telegram 貼圖與表情符號機器人，尋找照片影片轉貼圖、訊息製圖及貼圖下載工具，為聊天創作與貼圖包管理挑選合適的小幫手。",
      introduction:
        "想把照片做成貼圖、把一句聊天訊息變成圖片，或整理喜歡的貼圖包？這裡收錄 Telegram 貼圖與表情符號機器人，涵蓋製作、搜尋及下載等用途，讓聊天時的靈感更容易變成能分享的貼圖。",
    },
    crypto: {
      title: "Telegram 加密錢包機器人 · 轉帳與支付工具",
      description:
        "瀏覽 Telegram 加密錢包機器人，了解數位資產儲存、轉帳與支付相關工具，依支援幣種、使用方式及功能簡介，尋找想進一步了解的服務。",
      introduction:
        "想了解 Telegram 裡的加密錢包與支付工具？這裡整理了涉及數位資產儲存、轉帳及支付的機器人入口，方便比較各項服務的用途。選擇前可進一步了解支援幣種、費用與資產保管方式。",
    },
    games: {
      title: "Telegram 遊戲機器人 · 問答與多人互動",
      description:
        "尋找 Telegram 遊戲娛樂機器人，探索知識問答、多人桌遊與聊天小遊戲，依個人休閒或群組互動情境，發現適合和朋友一起玩的電報 Bot。",
      introduction:
        "想替群聊找點新玩法，或和朋友來一場小遊戲？從知識問答、井字遊戲到多人社交遊戲，這裡的 Telegram 遊戲機器人提供不同的互動方式。可依參與人數及玩法，挑選適合休閒或社群活動的選擇。",
    },
    analytics: {
      title: "Telegram 數據分析機器人 · 頻道與群組統計",
      description:
        "探索 Telegram 數據分析機器人，了解頻道統計、群聊發言次數與受眾分析等工具，依經營觀察及社群統計需求，尋找適合的電報數據助手。",
      introduction:
        "想了解頻道表現，或觀察群組的討論與受眾情況？這裡整理了 Telegram 數據分析機器人，涉及頻道統計、群聊發言統計及受眾分析等用途，方便經營者依想觀察的指標挑選工具。",
    },
    productivity: {
      title: "Telegram 效率機器人 · 提醒、簽到與郵件工具",
      description:
        "尋找 Telegram 效率與提醒機器人，探索簽到出勤、電子郵件、通知與日常計算等工具，依工作及生活需求，讓聊天視窗成為處理小任務的入口。",
      introduction:
        "把日常瑣事交給聊天裡的小工具，處理起來或許更順手。這裡收錄 Telegram 效率與提醒機器人，涉及簽到出勤、電子郵件、通知及計算等情境，可以依工作流程與生活習慣挑選。",
    },
    rss: {
      title: "Telegram RSS 機器人 · 訂閱與更新通知",
      description:
        "尋找 Telegram RSS 訂閱與通知機器人，探索網站訂閱、社群動態轉發及內容更新工具，依來源與接收方式挑選，在 Telegram 集中追蹤關心的資訊。",
      introduction:
        "不想反覆打開好幾個網站查看更新？這些 Telegram 訂閱通知機器人可作為追蹤 RSS 來源與社群動態的入口。先確認想訂閱的內容，再比較通知位置及訂閱方式，把關心的更新集中到聊天裡。",
    },
    "channel-tools": {
      title: "Telegram 頻道經營機器人 · 發文與訂閱管理",
      description:
        "探索 Telegram 頻道經營機器人，了解含按鈕訊息、內容發布、排程發送及付費訂閱工具，依頻道日常經營需求，尋找合適的電報管理小幫手。",
      introduction:
        "經營頻道時，排版發文、排程發布與訂閱管理常常需要重複操作。這裡整理了 Telegram 頻道工具，涵蓋含按鈕的訊息、內容發布及付費訂閱等用途，可依日常經營流程尋找能幫上忙的機器人。",
    },
    translate: {
      title: "Telegram 翻譯機器人 · 文字、群聊與語音翻譯",
      description:
        "尋找 Telegram 翻譯機器人，探索文字翻譯、群聊自動翻譯、語音翻譯與語音轉文字工具，依外語閱讀及跨語言交流需求，挑選合適的語言小幫手。",
      introduction:
        "看不懂外語訊息，或需要在多語言群組裡交流？這裡整理了 Telegram 翻譯機器人，涵蓋文字翻譯、群聊自動翻譯，以及部分語音翻譯和轉文字工具。不論是閱讀外語內容，還是和使用不同語言的朋友聊天，都能從這裡尋找合適的語言小幫手。",
    },
    trading: {
      title: "Telegram 交易機器人 · 鏈上交易與訂單工具",
      description:
        "了解 Telegram 鏈上交易機器人，依支援網路、跟單、限價單及自動賣出等功能瀏覽服務，比較交易方式、費用與錢包連線需求，尋找想了解的工具。",
      introduction:
        "Telegram 裡的交易機器人，支援的區塊鏈與下單方式各不相同。這裡整理了鏈上交易工具入口，涉及跟單、限價單及自動賣出等功能，可依交易流程了解各項服務，再核對費用與錢包連線需求。",
    },
  },
};

const en: BotDirectoryCopy = {
  directory: {
    title: "Telegram Bots Directory · Find Bots by Purpose",
    description:
      "Find Telegram bots for group management, AI, translation, search and RSS feeds. Browse by purpose and filter by language or tag to find tools that fit your needs.",
    introduction:
      "What would you like Telegram to help you do? Explore bots for managing groups, asking AI questions, translating messages, finding content and following updates. Start with a task, then use descriptions, languages and tags to narrow your choices.",
  },
  categories: {
    tools: {
      title: "Telegram Utility Bots · Everyday Tools",
      description:
        "Find Telegram utility bots for account information, polls and bot management. Explore descriptions, languages and tags to pick a tool for your next everyday task.",
      introduction:
        "Need to look up account details, create a poll or manage a bot of your own? These Telegram utilities handle a variety of small tasks inside your chats. Start with the description to find a tool that solves the problem at hand.",
    },
    messaging: {
      title: "Telegram Messaging Bots · Feedback & Anonymous Messages",
      description:
        "Explore Telegram bots for anonymous messages, reader feedback and chat interactions. Compare how each tool handles messages to find an option for your conversations.",
      introduction:
        "Collect reader feedback, set up an anonymous inbox or try a different way to chat. These Telegram messaging bots offer different communication channels. Decide whether you need to gather responses or start conversations, then check how each tool works.",
    },
    "group-admin": {
      title: "Telegram Group Management Bots · Moderation Tools",
      guideTitle: "Rose, Shieldy and join verification settings",
      guideSummary: "Understand their scope, administrator permissions and checks before removal.",
      description:
        "Find Telegram group management bots for spam filtering, join verification, automatic replies and scheduled messages. Explore tools for your community's needs.",
      introduction:
        "Too much spam, new members to verify or welcome messages to set up? Explore Telegram group management bots for spam filtering, join checks, automatic replies, scheduled messages and chat statistics. Choose tools around the tasks your community needs help with.",
    },
    search: {
      title: "Telegram Search Bots · Find Channels, Groups & Content",
      description:
        "Discover Telegram search bots for channels, groups, images and other content. Compare search scope and supported languages to find a useful starting point.",
      introduction:
        "Have a keyword but no idea where to look? Telegram search bots cover different sources: some help find channels and groups, while others search images or other information. Check what a bot searches before choosing where to start.",
    },
    media: {
      title: "Telegram Media Bots · Video Downloads & Music Tools",
      description:
        "Explore Telegram media bots for video downloads, song searches and audio tasks. Check supported platforms and file types to find a tool for the content you use.",
      introduction:
        "Want to keep videos or music in Telegram? Start by checking which sources and file types a tool supports. This category brings together media download and music bots, so you can browse by tasks such as saving a video or finding a song.",
    },
    ai: {
      title: "Telegram AI Bots · Chat, Writing & Image Generation",
      description:
        "Explore Telegram AI bots for questions, writing, image and video generation, and character chat. Find assistants and creative tools by the tasks you want to do.",
      introduction:
        "Ask questions, get help with writing or create images and videos inside Telegram. Explore AI bots ranging from multi-model assistants to creative tools and character chats, then choose by the kind of help or entertainment you are looking for.",
    },
    giveaway: {
      title: "Telegram Giveaway Bots · Contests & Community Events",
      description:
        "Find Telegram giveaway bots for community draws, invitation tasks and interactive events. Explore entry methods and features to choose a tool for your group.",
      introduction:
        "Planning a community giveaway or an event with invitation tasks? Explore Telegram bots for draws and participation-based activities. Compare entry methods, task options and languages to find a tool that fits your group or channel's event.",
    },
    files: {
      title: "Telegram File Bots · Cloud Storage & File Tools",
      description:
        "Browse Telegram bots for saving files, cloud transfers, downloads and file processing. Check source support and workflows to find a tool for handling your files.",
      introduction:
        "Files scattered across chats and cloud storage? These Telegram bots cover saving, transferring, downloading and processing files. Start with where your file is and where you want it to go, then check which operations each tool supports.",
    },
    stickers: {
      title: "Telegram Sticker Bots · Create Stickers & Emoji",
      description:
        "Discover Telegram bots for creating stickers and emoji, turning messages into images and downloading sticker packs. Find tools for your next chat creation.",
      introduction:
        "Turn a photo into a sticker, make an image from a memorable message or organize a favorite sticker pack. Explore Telegram bots for creating, finding and downloading stickers and emoji, and bring new ideas into your chats.",
    },
    crypto: {
      title: "Telegram Crypto Wallet Bots · Transfers & Payments",
      description:
        "Explore Telegram crypto wallet bots for digital asset storage, transfers and payments. Compare supported assets and service features before looking into a wallet.",
      introduction:
        "Looking into crypto wallets and payment tools inside Telegram? Browse bot services for storing, transferring and paying with digital assets. Use the descriptions to understand their purpose, then check supported assets, fees and custody arrangements.",
    },
    games: {
      title: "Telegram Game Bots · Quizzes & Multiplayer Fun",
      description:
        "Find Telegram game bots for quizzes, multiplayer games and casual chat activities. Browse different ways to play alone, with friends or in your community.",
      introduction:
        "Give a group chat a new activity or challenge a friend to a quick game. From quizzes and tic-tac-toe to multiplayer social games, these Telegram bots offer different ways to play. Choose by the number of players and the kind of game you enjoy.",
    },
    analytics: {
      title: "Telegram Analytics Bots · Channel & Group Statistics",
      description:
        "Find Telegram analytics bots for channel statistics, chat activity and audience analysis. Explore tools around the metrics you want to understand about a community.",
      introduction:
        "Want a clearer view of channel performance or group activity? Explore Telegram analytics bots for channel statistics, message counts and audience analysis. Start with the metric you want to understand, then find a tool that covers it.",
    },
    productivity: {
      title: "Telegram Productivity Bots · Reminders & Daily Tasks",
      description:
        "Explore Telegram productivity bots for attendance, email, notifications and calculations. Find small tools that bring everyday work and personal tasks into your chats.",
      introduction:
        "Some small tasks are easier to handle from a chat. Browse Telegram productivity bots covering attendance, email, notifications and calculations, and look for helpers that fit the way you work or organize your day.",
    },
    rss: {
      title: "Telegram RSS Bots · Feeds & Update Notifications",
      description:
        "Find Telegram RSS bots and feed tools for website updates and social posts. Compare sources and delivery options to follow the content you care about in one place.",
      introduction:
        "Tired of reopening websites to see what changed? These Telegram feed bots provide ways to follow RSS sources and social updates. Check the sources you want to follow, then compare subscription methods and where the updates will arrive.",
    },
    "channel-tools": {
      title: "Telegram Channel Bots · Publishing & Subscriptions",
      description:
        "Discover Telegram channel tools for posts with buttons, scheduled publishing and paid subscriptions. Find bots around the tasks involved in running your channel.",
      introduction:
        "Formatting posts, scheduling updates and managing subscriptions can become repetitive. Explore Telegram channel bots for messages with buttons, publishing workflows and paid subscriptions, and find a tool that fits your channel's routine.",
    },
    translate: {
      title: "Telegram Translation Bots · Text, Groups & Voice",
      description:
        "Find Telegram translation bots for text, multilingual group chats, voice translation and transcription. Explore language tools for reading and conversations.",
      introduction:
        "Reading messages in another language or chatting in a multilingual group? Explore Telegram bots for text and automatic group translation, alongside tools for voice translation and transcription. Find a language helper for the way you read and communicate.",
    },
    trading: {
      title: "Telegram Trading Bots · On-Chain Trades & Order Tools",
      description:
        "Explore Telegram trading bots by supported network, copy trading, limit orders and automatic selling. Compare workflows, fees and wallet connection requirements.",
      introduction:
        "Telegram trading bots differ in the networks and order types they support. This category brings together on-chain trading services with features such as copy trading, limit orders and automatic selling. Compare the workflow, then check fees and wallet connections.",
    },
  },
};

const dictionaries: Record<SiteLocale, BotDirectoryCopy> = { zh, "zh-hant": zhHant, en };

export function botDirectoryUi(locale: SiteLocale) {
  return dictionaries[locale];
}

export function botCategoryUi(locale: SiteLocale, slug: string | undefined) {
  return slug === undefined ? undefined : dictionaries[locale].categories[slug];
}
