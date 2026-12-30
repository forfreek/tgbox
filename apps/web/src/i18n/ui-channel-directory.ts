import type { SiteLocale } from "@tgbox/shared";

type ChannelPageCopy = { title: string; description: string; introduction: string };
type ChannelDirectoryCopy = {
  directory: ChannelPageCopy;
  categories: Record<string, ChannelPageCopy>;
};

const zh: ChannelDirectoryCopy = {
  directory: {
    title: "Telegram 电报频道导航 · 新闻、技术与日常阅读",
    description:
      "浏览 Telegram（纸飞机）频道，关注新闻资讯、科技动态、软件更新、编程开发和生活分享。按主题、语言和标签查找电报频道，查看频道简介，部分频道还提供近期消息预览。",
    introduction:
      "想在纸飞机上找一些值得关注的频道？这里按主题整理了各类 Telegram 频道，从新闻快讯、软件更新到读书摘录和日常见闻。你可以先读读频道简介，有些频道还能预览近期消息，方便你决定是否订阅。",
  },
  categories: {
    news: {
      title: "Telegram 新闻频道 · 时事、科技与产品动态",
      description:
        "Telegram 新闻资讯频道，涵盖国际时事、科技消息、体育动态与产品公告。查看频道简介及可用的消息预览，了解不同来源关注的话题与更新内容。",
      introduction:
        "国际时事、科技快讯和体育消息之外，这个分类也收录产品更新与机构公告频道。有的追踪突发事件，有的长期关注一个领域，读到的内容和视角会很不一样。",
    },
    video: {
      title: "Telegram 影视频道 · 电影、剧集与音乐分享",
      description:
        "Telegram 影音频道，收录电影、剧集、纪录片、动画与音乐相关分享，包含网盘整理和影视发布信息。通过简介了解各频道的内容类型与更新方向。",
      introduction:
        "电影、剧集、纪录片和动画是这一类的主要内容，也能看到音乐分享与影视发布消息。部分频道偏向画质与版本整理，部分围绕特定题材更新，喜欢的内容不同，适合关注的频道也不同。",
    },
    software: {
      title: "Telegram 软件频道 · 应用更新、工具与使用技巧",
      description:
        "Telegram 软件频道，关注客户端公告、应用更新、工具推荐与自动化分享，包含 Telegram 使用技巧和开源工具相关内容，便于按平台与用途查找。",
      introduction:
        "从 Telegram 新功能和第三方客户端公告，到手机应用、开源工具与自动化脚本，软件频道各有侧重。既有项目维护者发布的更新，也有爱好者的使用记录和折腾心得。",
    },
    resources: {
      title: "Telegram 资源分享频道 · 网站、工具与数字收藏",
      description:
        "Telegram 资源分享频道，收录网站发现、软件工具、浏览器插件、教程与数字内容收藏。了解不同分享者的选题，寻找持续关注的电报资源频道。",
      introduction:
        "A姐分享、极客分享、飞鱼资源分享这类频道，内容往往横跨软件、网站、插件和教程。它们更像不断更新的网络收藏夹，选题也带着分享者自己的兴趣，并不局限于某一种文件或工具。",
    },
    learning: {
      title: "Telegram 学习频道 · 英语、课程与知识阅读",
      description:
        "Telegram 知识学习频道，包含英语学习、课程信息、历史阅读、科普与升学资讯。按学习主题和语言浏览，寻找适合平时阅读或持续跟进的频道。",
      introduction:
        "英语音视频、课程信息、历史照片和冷知识在这里都有位置，香港升学资讯也是其中一部分。可以把这些频道当作日常阅读的补充，按自己的学习方向挑几项持续跟进。",
    },
    fun: {
      title: "Telegram 搞笑频道 · 段子、趣图与网友投稿",
      description:
        "Telegram 搞笑趣味频道，收录网络段子、程序员笑话、趣图、网友提问与投稿。看看不同社群的幽默和日常见闻，找到合自己口味的轻松读物。",
      introduction:
        "程序员笑话、网友的离谱经历、树洞提问，还有一张图就能讲完的段子。这类频道的乐趣常在评论和投稿里，幽默风格各不相同，翻几条消息比看名字更容易知道合不合口味。",
    },
    books: {
      title: "Telegram 读书频道 · 电子书、期刊与漫画",
      description:
        "Telegram 书报刊漫频道，包含电子书、有声书、期刊杂志、漫画与阅读笔记，也有阅读软件和书源相关信息，方便按阅读兴趣查找电报频道。",
      introduction:
        "电子书、有声书、期刊和漫画之外，这里也有读书笔记与阅读软件的更新消息。有的频道专注轻小说，有的分享杂志资料，也有作者记录自己读过什么、为什么值得读。",
    },
    blog: {
      title: "Telegram 博客频道 · 作者随笔、观点与生活记录",
      description:
        "Telegram 博客杂谈频道，浏览个人随笔、行业观察、匿名投稿与项目近况，读作者和社群分享的日常见闻，关注持续更新的观点与话题。",
      introduction:
        "个人随笔、行业观察与匿名投稿在这里交错出现，也有项目近况和社群消息。有人记下日常，有人分享技术和社会见闻，内容常常随着作者或社群的兴趣变化。",
    },
    wallpaper: {
      title: "Telegram 壁纸图片频道 · 桌面主题、插画与头像",
      description:
        "Telegram 壁纸图片频道，收录桌面主题、动漫插画、壁纸与头像素材。按题材和画风浏览频道简介，寻找适合日常换壁纸或欣赏图片的内容。",
      introduction:
        "桌面主题、动漫插画、头像和壁纸都在这一类。有人按排行榜整理图片，有人偏爱某种画风，也有人把图片与心情文字放在一起；找壁纸之外，随手翻翻也像看一本小画册。",
    },
    tech: {
      title: "Telegram 编程频道 · 开发技术、API 与开源项目",
      description:
        "Telegram 开发编程频道，关注 Bot API、编程竞赛、计算机科学、开源项目与技术社区更新，包含开发笔记和工程经验等面向程序员的内容。",
      introduction:
        "Bot API 更新、编程竞赛、计算机科学文章，以及开发社区的新话题，都可以在这些频道里读到。内容从项目公告延伸到工程实践，更适合围绕自己正在用的技术持续跟进。",
    },
    ai: {
      title: "Telegram AI 频道 · 模型动态、应用与创作分享",
      description:
        "探索 Telegram（纸飞机）AI 频道，关注大模型动态、人工智能工具、AIGC 应用和图像创作，查找分享 AI 资讯、使用教程与实践经验的频道。",
      introduction:
        "在纸飞机上关注 AI 动态，有些频道专门跟进模型发布和产品更新，有些则侧重工具教程、实际应用和创作分享。可以根据自己的兴趣，挑选适合长期关注的 Telegram AI 频道。",
    },
    deals: {
      title: "Telegram 优惠频道 · 商品折扣、应用限免与促销",
      description:
        "Telegram 商品优惠频道，整理商品折扣、软件限免、会员合租通知与购物促销信息，包含好市多等不同消费场景，方便按平台和商品类型查找。",
      introduction:
        "好市多新品与折扣、应用限免、会员合租通知，优惠信息的范围比单纯的购物券更广。各频道关注的平台和品类不同，关注自己常买常用的那几项，比接收所有促销消息更省心。",
    },
    games: {
      title: "Telegram 游戏频道 · 游戏资讯、Steam 与 Galgame",
      description:
        "Telegram 游戏频道，收录游戏社区动态、Steam 快讯、Galgame 资讯与作品分享，也有 Telegram 游戏项目消息，方便按游戏类型浏览相关内容。",
      introduction:
        "这里既有 Telegram 游戏社区的动态，也有 Steam 消息和 Galgame 资讯、推荐与作品分享。不同频道面向的玩家差异很大，可以顺着熟悉的游戏类型去读。",
    },
    stickers: {
      title: "Telegram 表情贴纸频道 · 贴纸包与聊天表情",
      description:
        "Telegram 表情贴纸频道，浏览贴纸包分享、热门聊天表情与不同风格的贴纸收藏。查看频道内容和可用预览，给日常聊天找一些新的表情。",
      introduction:
        "贴纸包更新、聊天表情和各种画风的小收藏，适合聊天时总觉得表情不够用的人。与制作贴纸的机器人不同，这些频道主要负责分享和发现，看到喜欢的再加入自己的收藏。",
    },
    nav: {
      title: "Telegram 导航频道 · 机器人列表与专题索引",
      description:
        "Telegram 导航索引频道，包含机器人列表、频道合集、专题链接与站点导航。沿着不同维护者整理的目录，继续寻找相关电报内容和工具入口。",
      introduction:
        "BotsArchive、BOTLIST 这类频道持续整理机器人入口，其他导航则围绕频道合集、专题资料或网站链接展开。这一类更像目录的目录，适合沿着一个主题继续往下找。",
    },
    giveaway: {
      title: "Telegram 抽奖福利频道 · 活动通知与免费资源",
      description:
        "Telegram 抽奖福利频道，关注应用抽奖、社群活动、赠送信息与免费资源分享。了解活动主题和发布来源，按自己的兴趣跟进相关电报频道。",
      introduction:
        "应用抽奖、社群赠送和免费资源消息集中在这一类。与抽奖机器人的区别是，这些频道发布的是活动和参与信息；每场活动的时间、条件和主办方，需要看具体公告。",
    },
    crypto: {
      title: "Telegram 加密货币频道 · 行业新闻与项目公告",
      description:
        "Telegram 加密货币频道，关注行业新闻、交易所公告、钱包动态及 Web3 项目信息，包含中文与其他语言来源，便于按关注领域查找资讯频道。",
      introduction:
        "交易所公告、钱包更新、项目社区消息和行业媒体快讯，是加密货币频道里的几种常见来源。公告侧重服务与项目变化，媒体侧重新闻与观点，阅读时可以把它们分开看。",
    },
    vpn: {
      title: "Telegram 网络工具频道 · VPN、代理与客户端更新",
      description:
        "Telegram VPN 与代理相关频道，包含 MTProto 代理、网络客户端更新、服务测速和使用经验。了解不同频道侧重的工具与信息类型，查找相关讨论线索。",
      introduction:
        "MTProto 代理、Hiddify 与 Clash Verge Rev 的更新消息，以及网络服务测速和使用记录，都出现在这个分类。客户端项目、代理分享与服务观察各有用途，先分清自己关注哪一种信息。",
    },
    "cloud-drive": {
      title: "Telegram 网盘频道 · 阿里云盘、夸克与资料归档",
      description:
        "Telegram 网盘资源频道，包含阿里云盘、夸克、百度网盘相关分享与资料归档，影视内容较常见。通过频道简介了解主要网盘来源及内容主题。",
      introduction:
        "这一类以网盘分享和资料归档为主，常见阿里云盘、夸克、百度网盘等来源，影视相关内容占有一定比重。与泛资源频道相比，它们更关注文件放在哪里，以及按什么主题整理。",
    },
    jobs: {
      title: "Telegram 招聘频道 · 远程工作、Web3 与岗位信息",
      description:
        "Telegram 招聘求职频道，收录远程工作、Web3 岗位、人才信息与香港公务员招聘资讯，方便按地区、行业和工作方式查找相关职位发布来源。",
      introduction:
        "远程工作、Web3 岗位、人才信息，也有香港公务员招聘提醒，几类招聘信息在这里交汇。地区、语言和用工方式差别不小，先按自己的求职方向筛选，再细看岗位要求与发布来源。",
    },
    life: {
      title: "Telegram 生活频道 · 交通、移居与日常见闻",
      description:
        "Telegram 生活日常频道，浏览交通消息、移居资讯、生活经验和日常图文分享，包含不同地区与作者视角，寻找与自己生活相关的电报内容。",
      introduction:
        "交通路况、移居消息、生活经验，还有从日常里摘出来的图文片段。这里没有统一的话题进度，更多是不同地区的人在记录自己的生活，或分享身边用得上的消息。",
    },
  },
};

const zhHant: ChannelDirectoryCopy = {
  directory: {
    title: "Telegram 電報頻道導覽 · 新聞、科技與日常閱讀",
    description:
      "瀏覽 Telegram 頻道，關注新聞快訊、軟體更新、程式開發、閱讀與生活分享。依主題、語言及標籤查找電報頻道，閱讀簡介與可用的近期貼文預覽。",
    introduction:
      "新聞快訊、軟體更新、開發筆記，也有閱讀摘錄與生活見聞，Telegram 頻道裡的內容不只一種。這裡依主題分類，方便順著興趣慢慢看；頻道簡介及部分項目的近期貼文預覽，能幫忙判斷是否值得訂閱。",
  },
  categories: {
    news: {
      title: "Telegram 新聞頻道 · 時事、科技與產品動態",
      description:
        "Telegram 新聞資訊頻道，涵蓋國際時事、科技消息、體育動態與產品公告。閱讀頻道簡介及可用的貼文預覽，了解不同來源關注的議題與更新內容。",
      introduction:
        "國際時事、科技快訊與體育消息之外，這個分類也收錄產品更新及機構公告頻道。有些追蹤突發事件，有些長期關注特定領域，讀到的內容與觀點各有不同。",
    },
    video: {
      title: "Telegram 影視頻道 · 電影、影集與音樂分享",
      description:
        "Telegram 影音頻道，收錄電影、影集、紀錄片、動畫與音樂相關分享，包含雲端硬碟整理及影視發布資訊。透過簡介認識各頻道的內容類型與更新方向。",
      introduction:
        "電影、影集、紀錄片與動畫是這一類的主要內容，也能看到音樂分享及影視發布消息。有些頻道著重畫質與版本整理，有些圍繞特定題材更新，喜歡的作品不同，適合追蹤的頻道也不同。",
    },
    software: {
      title: "Telegram 軟體頻道 · 應用更新、工具與使用技巧",
      description:
        "Telegram 軟體頻道，關注用戶端公告、應用程式更新、工具推薦與自動化分享，包含 Telegram 使用技巧和開源工具內容，可依平台與用途查找。",
      introduction:
        "從 Telegram 新功能與第三方用戶端公告，到手機應用程式、開源工具及自動化腳本，軟體頻道各有側重。既有專案維護者發布的更新，也有使用者親自嘗試的心得。",
    },
    resources: {
      title: "Telegram 資源分享頻道 · 網站、工具與數位收藏",
      description:
        "Telegram 資源分享頻道，收錄網站發現、軟體工具、瀏覽器擴充功能、教學及數位內容收藏。認識不同分享者的選題，尋找值得持續追蹤的電報頻道。",
      introduction:
        "A姐分享、極客分享、飛魚資源分享這類頻道，內容經常橫跨軟體、網站、瀏覽器擴充功能與教學。它們像持續更新的網路收藏夾，選題帶著分享者自己的興趣，並不限於某一種檔案或工具。",
    },
    learning: {
      title: "Telegram 學習頻道 · 英語、課程與知識閱讀",
      description:
        "Telegram 知識學習頻道，包含英語學習、課程資訊、歷史閱讀、科普與升學消息。依學習主題及語言瀏覽，尋找適合平時閱讀或持續追蹤的內容。",
      introduction:
        "英語影音、課程資訊、歷史照片和冷知識在這裡都有位置，香港升學消息也是其中一部分。這些頻道適合補充日常閱讀，可以依自己的學習方向，挑幾項持續追蹤。",
    },
    fun: {
      title: "Telegram 搞笑頻道 · 笑話、趣圖與網友投稿",
      description:
        "Telegram 搞笑趣味頻道，收錄網路笑話、工程師幽默、趣圖、網友提問與投稿。看看不同社群的日常見聞，找些合自己口味的輕鬆讀物。",
      introduction:
        "工程師笑話、網友的離奇經歷、樹洞提問，還有一張圖就能說完的梗。這類頻道的趣味常藏在留言與投稿裡，幽默風格各不相同，翻幾則貼文比看名稱更容易知道合不合口味。",
    },
    books: {
      title: "Telegram 閱讀頻道 · 電子書、期刊與漫畫",
      description:
        "Telegram 書報刊漫頻道，包含電子書、有聲書、期刊雜誌、漫畫與閱讀筆記，也有閱讀軟體及書源相關消息，方便依閱讀興趣查找電報頻道。",
      introduction:
        "電子書、有聲書、期刊與漫畫之外，這裡也有閱讀筆記及閱讀軟體的更新消息。有些頻道專注輕小說，有些分享雜誌資料，也有作者記下自己讀了什麼、為什麼值得讀。",
    },
    blog: {
      title: "Telegram 部落格頻道 · 隨筆、觀點與生活紀錄",
      description:
        "Telegram 部落格與雜談頻道，閱讀個人隨筆、產業觀察、匿名投稿及專案近況，看看作者與社群分享的日常見聞，追蹤持續更新的觀點和話題。",
      introduction:
        "個人隨筆、產業觀察與匿名投稿在這裡交錯出現，也有專案近況和社群消息。有人記下日常，有人分享科技與社會見聞，內容經常隨著作者或社群的興趣變化。",
    },
    wallpaper: {
      title: "Telegram 桌布圖片頻道 · 桌面主題、插畫與頭像",
      description:
        "Telegram 桌布圖片頻道，收錄桌面主題、動漫插畫、桌布與頭像素材。依題材及畫風認識不同頻道，尋找適合更換桌布或欣賞圖片的內容。",
      introduction:
        "桌面主題、動漫插畫、頭像與桌布都在這一類。有人依排行榜整理圖片，有人偏愛特定畫風，也有人把圖片與心情文字放在一起；除了換桌布，隨手翻翻也像看一本小畫冊。",
    },
    tech: {
      title: "Telegram 程式開發頻道 · API、技術與開源專案",
      description:
        "Telegram 程式開發頻道，關注 Bot API、程式競賽、計算機科學、開源專案與技術社群更新，包含開發筆記及工程經驗等面向開發者的內容。",
      introduction:
        "Bot API 更新、程式競賽、計算機科學文章，以及開發社群的新話題，都能在這些頻道讀到。內容從專案公告延伸到工程實務，適合圍繞自己正在使用的技術持續追蹤。",
    },
    ai: {
      title: "Telegram AI 頻道 · 模型動態、應用與創作分享",
      description:
        "Telegram AI 頻道，關注大型語言模型消息、AIGC 工具、AI 應用與圖像創作分享。瀏覽不同選題，追蹤人工智慧相關資訊、教學與作品。",
      introduction:
        "模型消息、AIGC 工具、新應用與圖像作品，是這批 AI 頻道常見的內容。資訊型頻道關注變化，創作型頻道展示嘗試與成果，兩種都看，更容易理解 AI 正被如何運用。",
    },
    deals: {
      title: "Telegram 優惠頻道 · 商品折扣、App 限免與促銷",
      description:
        "Telegram 商品優惠頻道，整理商品折扣、App 限免、會員合租通知與購物促銷，包含好市多等不同消費情境，方便依平台及商品類型查找。",
      introduction:
        "好市多新品與折扣、App 限免、會員合租通知，優惠資訊的範圍不只購物折價券。各頻道關注的平台與品類不同，追蹤自己常買常用的幾項，比接收所有促銷消息更省心。",
    },
    games: {
      title: "Telegram 遊戲頻道 · 遊戲資訊、Steam 與 Galgame",
      description:
        "Telegram 遊戲頻道，收錄遊戲社群動態、Steam 快訊、Galgame 資訊及作品分享，也有 Telegram 遊戲專案消息，可依遊戲類型瀏覽內容。",
      introduction:
        "這裡既有 Telegram 遊戲社群動態，也有 Steam 消息，以及 Galgame 資訊、推薦與作品分享。各頻道面向的玩家差異很大，可以順著熟悉的遊戲類型讀下去。",
    },
    stickers: {
      title: "Telegram 貼圖頻道 · 貼圖包與聊天表情",
      description:
        "Telegram 貼圖頻道，瀏覽貼圖包分享、熱門聊天表情及不同風格的貼圖收藏。透過頻道內容與可用預覽，替日常聊天找一些新的表情。",
      introduction:
        "貼圖包更新、聊天表情與各種畫風的小收藏，適合聊天時總覺得表情不夠用的人。和製作貼圖的機器人不同，這些頻道主要用來分享與發現，看到喜歡的再加入收藏。",
    },
    nav: {
      title: "Telegram 導覽頻道 · 機器人清單與主題索引",
      description:
        "Telegram 導覽索引頻道，包含機器人清單、頻道合集、主題連結及網站導覽。沿著不同維護者整理的目錄，繼續尋找相關電報內容與工具入口。",
      introduction:
        "BotsArchive、BOTLIST 這類頻道持續整理機器人入口，其他導覽則圍繞頻道合集、主題資料或網站連結展開。這一類像是目錄的目錄，適合沿著一個主題繼續往下找。",
    },
    giveaway: {
      title: "Telegram 抽獎好康頻道 · 活動通知與免費資源",
      description:
        "Telegram 抽獎與好康頻道，關注 App 抽獎、社群活動、贈送消息及免費資源分享。了解活動主題與發布來源，依自己的興趣追蹤相關內容。",
      introduction:
        "App 抽獎、社群贈送與免費資源消息集中在這一類。和抽獎機器人不同，這些頻道發布活動與參加資訊；每場活動的時間、條件及主辦方，仍要看個別公告。",
    },
    crypto: {
      title: "Telegram 加密貨幣頻道 · 產業新聞與專案公告",
      description:
        "Telegram 加密貨幣頻道，關注產業新聞、交易所公告、錢包動態及 Web3 專案消息，包含中文及其他語言來源，可依關注領域查找資訊頻道。",
      introduction:
        "交易所公告、錢包更新、專案社群消息與產業媒體快訊，是加密貨幣頻道常見的幾種來源。公告著重服務及專案變化，媒體偏向新聞與觀點，閱讀時可以分開看。",
    },
    vpn: {
      title: "Telegram 網路工具頻道 · VPN、代理與用戶端更新",
      description:
        "Telegram VPN 與代理相關頻道，包含 MTProto 代理、網路用戶端更新、服務測速及使用經驗。認識各頻道關注的工具與資訊類型，查找相關線索。",
      introduction:
        "MTProto 代理、Hiddify 與 Clash Verge Rev 更新消息，以及網路服務測速和使用紀錄，都出現在這個分類。用戶端專案、代理分享與服務觀察各有用途，先分清自己關注哪一類資訊。",
    },
    "cloud-drive": {
      title: "Telegram 雲端硬碟頻道 · 阿里雲盤、夸克與歸檔",
      description:
        "Telegram 雲端硬碟資源頻道，包含阿里雲盤、夸克及百度網盤分享與資料歸檔，影視內容較常見。透過簡介認識主要儲存平台及頻道主題。",
      introduction:
        "這一類以雲端硬碟分享與資料歸檔為主，常見阿里雲盤、夸克及百度網盤等來源，影視相關內容占有一定比重。相較於綜合資源頻道，更著重檔案放在哪裡、依什麼主題整理。",
    },
    jobs: {
      title: "Telegram 徵才頻道 · 遠端工作、Web3 與職缺資訊",
      description:
        "Telegram 徵才求職頻道，收錄遠端工作、Web3 職缺、人才資訊及香港公務員招募消息，方便依地區、產業及工作型態，尋找相關職缺發布來源。",
      introduction:
        "遠端工作、Web3 職缺、人才資訊，也有香港公務員招募提醒，幾種徵才消息在這裡交會。地區、語言及工作型態差異不小，先依求職方向篩選，再細看職缺要求與發布來源。",
    },
    life: {
      title: "Telegram 生活頻道 · 交通、移居與日常見聞",
      description:
        "Telegram 生活日常頻道，瀏覽交通消息、移居資訊、生活經驗及日常圖文分享，包含不同地區與作者觀點，尋找與自己生活相關的電報內容。",
      introduction:
        "交通路況、移居消息、生活經驗，還有從日常擷取的圖文片段。這裡沒有統一的話題進度，更多是不同地區的人在記錄自己的生活，或分享身邊用得上的消息。",
    },
  },
};

const en: ChannelDirectoryCopy = {
  directory: {
    title: "Telegram Channels · News, Technology & Reading",
    description:
      "Find Telegram channels covering news, software, programming, books and everyday life. Browse topics and languages, with descriptions and available post previews.",
    introduction:
      "News bulletins, software releases, programming notes, book excerpts and everyday observations all have a place on Telegram. The directory groups channels by subject; descriptions and available recent post previews give you a feel for what you might want to follow.",
  },
  categories: {
    news: {
      title: "Telegram News Channels · Current Affairs & Updates",
      description:
        "Telegram news channels covering world affairs, technology, sport and product announcements. Read descriptions and available post previews to compare their focus.",
      introduction:
        "World affairs and technology sit alongside sports updates, product releases and institutional announcements. Some channels follow breaking stories; others stay with a single subject. Their coverage and perspectives vary accordingly.",
    },
    video: {
      title: "Telegram Film & Music Channels · Movies, TV & Animation",
      description:
        "Telegram channels for films, TV series, documentaries, animation and music, including media release news and cloud-drive collections. Browse by subject and format.",
      introduction:
        "Films, TV series, documentaries and animation make up much of this category, with music and media release news alongside them. Some channels organize material by quality or edition, while others follow a particular genre.",
    },
    software: {
      title: "Telegram Software Channels · Apps, Updates & Tools",
      description:
        "Telegram software channels for client announcements, app releases, open-source tools and automation. Follow product updates alongside practical tips and user notes.",
      introduction:
        "Telegram features and third-party clients share this category with mobile apps, open-source utilities and automation scripts. Release announcements from project maintainers sit alongside hands-on notes from people trying the tools themselves.",
    },
    resources: {
      title: "Telegram Resource Channels · Websites & Digital Finds",
      description:
        "Telegram resource channels sharing websites, software, browser extensions, tutorials and digital collections. Follow the subjects and tastes of different curators.",
      introduction:
        "Channels such as ahhhhfs, GeekShare and Feiyu mix websites, software, extensions and tutorials rather than sticking to one format. They work like evolving internet bookmarks, shaped by the interests of the person collecting them.",
    },
    learning: {
      title: "Telegram Learning Channels · English, Courses & Reading",
      description:
        "Telegram learning channels covering English, course information, history, science and education news, including Hong Kong admissions. Browse by subject and language.",
      introduction:
        "English lessons, course information, historical photographs and curious facts share space here with Hong Kong admissions news. These channels can supplement regular reading, whether you are following a study subject or a specific application process.",
    },
    fun: {
      title: "Telegram Humor Channels · Jokes, Memes & Submissions",
      description:
        "Telegram humor channels with programmer jokes, funny pictures, reader questions and stories. Browse different communities' humor and everyday observations.",
      introduction:
        "Programmer jokes, improbable stories, anonymous questions and pictures that need no explanation. Much of the humor comes from reader submissions and responses, so a few posts often say more about a channel's style than its name does.",
    },
    books: {
      title: "Telegram Reading Channels · Books, Magazines & Comics",
      description:
        "Telegram reading channels for ebooks, audiobooks, magazines, comics and reading notes, alongside reader-app updates and book sources. Find subjects you enjoy.",
      introduction:
        "Books, audiobooks, magazines and comics appear alongside reading notes and updates to reading apps. Some channels concentrate on light novels, others collect periodicals, while individual readers write about what stayed with them after finishing a book.",
    },
    blog: {
      title: "Telegram Blogs · Personal Writing & Commentary",
      description:
        "Telegram blog channels with personal notes, industry commentary, anonymous submissions and project updates. Read the everyday observations of authors and communities.",
      introduction:
        "Personal notes, industry commentary and anonymous submissions appear alongside project and community updates. Some feeds record everyday life, while others follow technology or social issues; their subjects tend to follow the interests of whoever is posting.",
    },
    wallpaper: {
      title: "Telegram Wallpaper Channels · Art, Themes & Avatars",
      description:
        "Telegram image channels featuring desktop themes, anime illustrations, wallpapers and avatars. Browse different subjects and visual styles for your next background.",
      introduction:
        "Desktop themes, anime illustrations, avatars and wallpapers sit together here. Some channels collect ranked artwork, others favor a particular style or pair images with short reflections. Browsing can feel as much like leafing through an art book as looking for a background.",
    },
    tech: {
      title: "Telegram Programming Channels · APIs & Open Source",
      description:
        "Telegram programming channels covering the Bot API, coding contests, computer science, open-source projects and developer communities, with technical notes and updates.",
      introduction:
        "Bot API releases, coding contests, computer science articles and new discussions from developer communities all appear in these feeds. Coverage ranges from project announcements to engineering practice, often worth following around a technology you already use.",
    },
    ai: {
      title: "Telegram AI Channels · Models, Applications & Creative Work",
      description:
        "Telegram AI channels covering model news, generative tools, applications and visual work. Follow reporting, tutorials and creative experiments across different feeds.",
      introduction:
        "Model news, generative tools, new applications and visual work recur across these AI channels. News feeds track changes, while creative feeds show experiments and their results. Reading both gives a more tangible sense of how people are using the technology.",
    },
    deals: {
      title: "Telegram Deals Channels · Discounts & App Offers",
      description:
        "Telegram deals channels for product discounts, app giveaways, membership-sharing notices and shopping offers, including Costco news. Browse by platform or product.",
      introduction:
        "Costco products and discounts, temporarily free apps and shared-membership notices all appear here. Each channel covers different shops and products, so the useful ones tend to match things you already buy or use.",
    },
    games: {
      title: "Telegram Gaming Channels · Steam, Galgame & Game News",
      description:
        "Telegram gaming channels covering community updates, Steam news, Galgame recommendations and game releases, alongside news from Telegram-based gaming projects.",
      introduction:
        "Telegram gaming communities appear alongside Steam updates and Galgame news, recommendations and shared works. The audiences differ considerably from one channel to another; a familiar genre is often the best starting point.",
    },
    stickers: {
      title: "Telegram Sticker Channels · Packs & Chat Reactions",
      description:
        "Telegram sticker channels sharing new packs, chat reactions and collections in different styles. Browse channel posts and available previews for new expressions.",
      introduction:
        "New sticker packs, chat reactions and small collections in all sorts of styles. Unlike bots that make stickers, these channels mostly share and collect them. They are a place to browse when your usual replies need a different expression.",
    },
    nav: {
      title: "Telegram Directory Channels · Bot Lists & Topic Indexes",
      description:
        "Telegram directory channels featuring bot lists, channel collections, topic indexes and website links. Follow curated lists to find further sources and useful tools.",
      introduction:
        "BotsArchive and BOTLIST maintain lists of bot links, while other directories collect channels, subject resources or websites. Think of this category as an index of indexes: a way to keep following a subject beyond the first place you find it.",
    },
    giveaway: {
      title: "Telegram Giveaway Channels · Events & Freebies",
      description:
        "Telegram giveaway channels for app draws, community events, gifts and free resources. Read announcements for the activity, organizer, entry conditions and timing.",
      introduction:
        "App giveaways, community gifts and free-resource notices collect here. These are channels announcing activities rather than bots running a draw. Dates, entry conditions and organizers belong to each individual announcement.",
    },
    crypto: {
      title: "Telegram Crypto Channels · News & Project Announcements",
      description:
        "Telegram crypto channels covering industry news, exchange announcements, wallet updates and Web3 projects. Browse Chinese and other-language sources by subject.",
      introduction:
        "Exchange announcements, wallet updates, project communities and industry news outlets are different kinds of source within this category. Announcements describe changes to services and projects; media feeds add reporting and opinion.",
    },
    vpn: {
      title: "Telegram VPN & Proxy Channels · Clients & Network Tools",
      description:
        "Telegram VPN and proxy channels with MTProto links, client updates, service tests and user notes. Follow projects such as Hiddify and Clash Verge Rev by topic.",
      introduction:
        "MTProto proxies, Hiddify and Clash Verge Rev releases, network-service tests and usage notes all appear in this category. Client projects, shared proxies and service observations serve different purposes, even when they use similar terminology.",
    },
    "cloud-drive": {
      title: "Telegram Cloud Drive Channels · Files & Archives",
      description:
        "Telegram cloud-drive channels sharing Aliyun, Quark and Baidu drive collections and archives, often related to film and TV. Read descriptions for sources and topics.",
      introduction:
        "Cloud-drive collections and archives are the focus here, commonly using Aliyun, Quark and Baidu drives, with film and TV material frequently represented. Compared with general resource feeds, the emphasis is on where files live and how collections are organized.",
    },
    jobs: {
      title: "Telegram Jobs Channels · Remote Work & Web3 Careers",
      description:
        "Telegram jobs channels featuring remote work, Web3 vacancies, talent listings and Hong Kong civil-service recruitment. Browse sources by location and type of work.",
      introduction:
        "Remote roles, Web3 vacancies and talent listings sit alongside Hong Kong civil-service recruitment notices. Location, working language and employment arrangements differ substantially, making those details a useful first filter before reading a role's requirements.",
    },
    life: {
      title: "Telegram Life Channels · Relocation & Everyday Notes",
      description:
        "Telegram everyday-life channels featuring traffic updates, relocation information, personal experiences and illustrated posts from different places and perspectives.",
      introduction:
        "Traffic reports, relocation information, everyday experience and small illustrated moments from people's lives. There is no shared news agenda here; the connection is what people notice around them and what they find worth passing on.",
    },
  },
};

const dictionaries: Record<SiteLocale, ChannelDirectoryCopy> = { zh, "zh-hant": zhHant, en };

export function channelDirectoryUi(locale: SiteLocale) {
  return dictionaries[locale];
}

export function channelCategoryUi(locale: SiteLocale, slug: string | undefined) {
  const entries = dictionaries[locale].categories;
  return slug !== undefined && Object.hasOwn(entries, slug) ? entries[slug] : undefined;
}
