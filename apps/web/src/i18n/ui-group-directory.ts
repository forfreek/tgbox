import type { SiteLocale } from "@tgbox/shared";

type GroupPageCopy = { title: string; description: string; introduction: string };
type GroupDirectoryCopy = { directory: GroupPageCopy; categories: Record<string, GroupPageCopy> };

const zh: GroupDirectoryCopy = {
  directory: {
    title: "Telegram 电报群组导航 · 技术、兴趣与日常交流",
    description:
      "Telegram 群组目录，收录软件支持、编程开发、主机 VPS、游戏、学习与同城交流等社群。按话题和语言浏览群简介，查看已有的成员及在线人数信息。",
    introduction:
      "有人在群里讨论代码和软件，有人聊游戏、读书、当地生活，也有围绕一个项目建立的用户群。这里按话题归类，群简介里通常写着讨论范围和入群要求，先读一读，更容易知道大家在聊什么。",
  },
  categories: {
    chat: {
      title: "Telegram 交流社群 · 电报使用、项目与日常话题",
      description:
        "Telegram 综合交流社群，包含电报使用讨论、项目用户群和日常聊天，话题涉及科技、信息分享及生活见闻。阅读群简介，了解各群的讨论范围与语言。",
      introduction:
        "Telegram 的使用问题、科技见闻、项目近况和日常闲聊，在这类群里经常交织在一起。有些围绕一个产品或社群展开，有些话题比较宽，群名相近，讨论范围也未必一样。",
    },
    software: {
      title: "Telegram 软件交流群 · 应用、客户端与固件",
      description:
        "Telegram 软件社群，收录 GCam、Telegram 客户端、Android 系统与路由器固件等用户讨论群，关注版本更新、设置问题、使用反馈和软件经验。",
      introduction:
        "GCam、AyuGram、GrapheneOS、Padavan 等软件和固件都有各自的用户群。版本更新、设置问题和使用反馈是这类社群的常见话题，同一款工具的频道与讨论群，也承担着不同的作用。",
    },
    interest: {
      title: "Telegram 兴趣群组 · 贴纸、动漫与数码爱好",
      description:
        "Telegram 兴趣社群，包含贴纸 GIF、动漫、Google Voice、SIM 卡与音乐相关讨论。不同群组各有自己的主题和语言，按兴趣浏览公开简介。",
      introduction:
        "贴纸群和 GIF 群分享聊天表情，Google Voice 与 SIM 卡群讨论号码和通信服务，ACG 和音乐群又聚起了另一批爱好者。",
    },
    tech: {
      title: "Telegram 技术群组 · Python、Bot 开发与自动化",
      description:
        "Telegram 技术开发群，包含 Python、Bot 开发、开源工具、自动化脚本、网络与信息安全等讨论，收录编程语言社群及项目相关的技术交流群。",
      introduction:
        "Python、Telegram Bot、开源脚本和自动化工作流，是这类群简介里反复出现的主题。既有围绕编程语言的讨论，也有项目用户的技术问答；有的群要求贴代码和日志，有的还单独划分了闲聊区。",
    },
    vps: {
      title: "Telegram VPS 群组 · 主机、线路与服务器交流",
      description:
        "Telegram 主机 VPS 交流群，包含搬瓦工、Hostloc、Vultr 用户与主机讨论社群，话题涉及服务器使用、线路测试、配置经验和主机服务消息。",
      introduction:
        "搬瓦工、Vultr 等主机的用户群，与 Hostloc、VPS 信号旗这类综合讨论群放在一起。服务器怎么用、线路表现如何、近期有什么变化，都是群简介提到的交流方向。",
    },
    games: {
      title: "Telegram 游戏群组 · 原神、Minecraft 与主机游戏",
      description:
        "Telegram 游戏交流群，收录原神、Minecraft、PC 与主机玩家社群，也有 Telegram 游戏项目相关群组，按游戏名称和平台浏览讨论主题。",
      introduction:
        "原神、Minecraft 的玩家群，与 NS、Xbox、PlayStation、PC 讨论群聚在这个分类。游戏玩法、平台使用和社区消息，是这些群各自简介里提到的话题。",
    },
    ios: {
      title: "Telegram iOS 社群 · 苹果应用、脚本与越狱讨论",
      description:
        "Telegram iOS 交流群，包含苹果应用、Nicegram、脚本调试与越狱相关社群，涉及 Quantumult X、Surge、Loon 等工具的使用和开发讨论。",
      introduction:
        "苹果应用、客户端、脚本和越狱相关讨论集中在这里。NobyDa Script、Nicegram 等群各有自己的主题，既有日常使用交流，也有脚本调试和开发相关内容。",
    },
    other: {
      title: "Telegram 其他群组 · 新手问答与专题交流",
      description:
        "Telegram 其他专题群组，包含新手问答、活动索引及尚未归入固定主题的社群。查看各条目的公开简介，了解具体话题、使用语言和参与方式。",
      introduction:
        "新手问答、活动索引，还有暂时不好放进其他分类的专题群，都归在这里。各群之间没有统一的话题，新手问答区的讨论范围，就与活动索引或工具服务群相差很大。",
    },
    crypto: {
      title: "Telegram 加密货币群组 · 交易平台与项目社群",
      description:
        "Telegram 加密货币社群，包含 Binance、Bybit、HTX 等平台相关用户群与中文交流社区，按平台、项目及语言查找群简介和公开入口信息。",
      introduction:
        "交易平台用户群和加密项目社群在这个分类里占了较大比重，中文、英文等语言的群也常分开设置。简介中通常附有公告或帮助入口，具体讨论范围随平台和项目而不同。",
    },
    vpn: {
      title: "Telegram 网络工具群组 · Shadowrocket、代理与配置",
      description:
        "Telegram VPN 与代理工具交流群，包含 Shadowrocket、Quantumult X、Loon 等用户社群，话题涉及客户端设置、配置脚本和网络工具使用。",
      introduction:
        "Shadowrocket、Quantumult X、Loon 等客户端的用户群是这一类的重要组成部分。配置、脚本和使用问题各有对应的讨论范围，工具相近，也不代表所有群都讨论同一件事。",
    },
    learning: {
      title: "Telegram 学习群组 · 读书、课程与考试讨论",
      description:
        "Telegram 学习考试社群，包含电子书阅读、课程资料、中文维基讨论及医学考试备考群，按学科、考试和使用语言浏览不同的学习交流主题。",
      introduction:
        "读书分享、中文维基讨论，与 NEET PG、INICET 等医学考试备考群放在同一分类。学习方向和使用语言差别很大，有些围绕一个考试展开，有些更接近日常阅读与知识交流。",
    },
    trade: {
      title: "Telegram 交易市场群组 · 跳蚤市场与买卖信息",
      description:
        "Telegram 交易市场分类，收录跳蚤市场、小卖铺等买卖信息群。现有公开简介较简短，可查看群组入口，具体商品、联系方式与交易安排以发布信息为准。",
      introduction:
        "跳蚤市场、小卖铺这类群，主要围绕买卖信息展开。现有条目的公开简介不多，具体商品、联系方式和交易安排，要看群里的实际发布。",
    },
    jobs: {
      title: "Telegram 招聘求职群组 · IT、Web3 与职业交流",
      description:
        "Telegram 招聘求职分类，包含 IT 岗位、Web3 求职与相关技术社群。各群对招聘信息的规定不同，可从公开简介了解岗位主题、语言和讨论范围。",
      introduction:
        "IT 岗位和 Web3 求职交流是这一类可见的主题，也夹有技术讨论群。部分群只允许直接雇主发布岗位，另一些明确不接受招聘信息，同在一个分类里，参与规则仍需分别看。",
    },
    local: {
      title: "Telegram 同城群组 · 地区生活、交通与本地交流",
      description:
        "Telegram 同城地区群组，包含新加坡出行、深圳交流、东南亚地区信息与海外生活话题。按城市、地区及语言浏览群简介，了解各地社群的讨论内容。",
      introduction:
        "新加坡出行、深圳本地交流、东南亚地区消息，还有海外生活相关话题，构成了这一类的主要内容。群名有时指向一座城市，有时覆盖更大的地区，讨论也带着各自的生活背景。",
    },
    video: {
      title: "Telegram 影音交流群 · TVBox、网盘与影视讨论",
      description:
        "Telegram 影音资源群组，包含 TVBox 配置、阿里云盘与电影剧集相关讨论，按播放器、存储平台和影视主题查看群简介及已有的公开资料。",
      introduction:
        "TVBox 群围绕播放器和接口配置交流，阿里云盘群讨论网盘使用，美剧电影群则偏向影视话题。",
    },
    ai: {
      title: "AI 交流群组 · Telegram 模型与工具讨论",
      description:
        "Telegram AI 交流群组，包含 ChatGPT、OpenClaw、CLIProxyAPI 等模型与工具相关社群，话题涉及 AI 应用、接口、编程工具和使用经验。",
      introduction:
        "ChatGPT、OpenClaw、CLIProxyAPI 等工具和项目的讨论群归在这里。模型怎么用、接口怎么接、哪些地方遇到了问题，是这些社群简介里能看到的交流方向，也有分享 AI 应用与资料的群。",
    },
    vcc: {
      title: "Telegram 虚拟信用卡群组 · 卡服务与支付交流",
      description:
        "Telegram 虚拟信用卡社群，收录 Roogoo、HutaoCards 等卡服务相关群组。公开简介提供服务入口与联系信息，卡片功能及使用条件以服务方说明为准。",
      introduction:
        "Roogoo、HutaoCards 等卡服务的用户社群归在这里。公开资料主要是服务入口和联系方式，具体卡片功能与使用条件，还要看各服务的说明。",
    },
  },
};

const zhHant: GroupDirectoryCopy = {
  directory: {
    title: "Telegram 電報群組導覽 · 科技、興趣與日常交流",
    description:
      "Telegram 群組目錄，收錄軟體支援、程式開發、主機 VPS、遊戲、學習與在地交流社群。依話題及語言閱讀群組簡介，查看已有的成員及上線人數資訊。",
    introduction:
      "有人在群裡討論程式與軟體，有人聊遊戲、閱讀和在地生活，也有圍繞專案建立的使用者社群。這裡依話題分類，群組簡介通常寫著討論範圍及加入規定，讀一讀，更容易知道大家在聊什麼。",
  },
  categories: {
    chat: {
      title: "Telegram 交流社群 · 電報使用、專案與日常話題",
      description:
        "Telegram 綜合交流社群，包含電報使用討論、專案使用者群與日常聊天，話題涉及科技、資訊分享和生活見聞，可閱讀簡介認識各群的主題與語言。",
      introduction:
        "Telegram 使用問題、科技見聞、專案近況和日常閒聊，在這類群組裡經常交錯出現。有些圍繞產品或社群展開，有些話題比較廣，名稱相近，討論範圍也未必相同。",
    },
    software: {
      title: "Telegram 軟體交流群組 · 應用程式、用戶端與韌體",
      description:
        "Telegram 軟體社群，收錄 GCam、Telegram 用戶端、Android 系統及路由器韌體等使用者群組，關注版本更新、設定問題、使用回饋與操作經驗。",
      introduction:
        "GCam、AyuGram、GrapheneOS、Padavan 等軟體與韌體都有各自的使用者群組。版本更新、設定問題和使用回饋是常見話題，同一項工具的頻道與討論群，也各有不同用途。",
    },
    interest: {
      title: "Telegram 興趣群組 · 貼圖、動漫與數位生活",
      description:
        "Telegram 興趣社群，包含貼圖 GIF、動漫、Google Voice、SIM 卡及音樂相關討論，各群有自己的主題與語言，可依興趣閱讀公開簡介。",
      introduction:
        "貼圖群和 GIF 群分享聊天表情，Google Voice 與 SIM 卡群討論號碼及通訊服務，ACG 與音樂群又聚起了另一批愛好者。",
    },
    tech: {
      title: "Telegram 技術群組 · Python、Bot 開發與自動化",
      description:
        "Telegram 技術開發群組，包含 Python、Bot 開發、開源工具、自動化腳本、網路及資訊安全等討論，收錄程式語言社群與專案相關的技術交流。",
      introduction:
        "Python、Telegram Bot、開源腳本與自動化工作流程，是這類群組簡介常出現的主題。既有程式語言討論，也有專案使用者的技術問答；有些要求附上程式碼與紀錄檔，有些另設閒聊區。",
    },
    vps: {
      title: "Telegram VPS 群組 · 主機、線路與伺服器交流",
      description:
        "Telegram 主機 VPS 交流群組，包含搬瓦工、Hostloc、Vultr 使用者及主機社群，話題涉及伺服器使用、線路測試、設定經驗和主機服務消息。",
      introduction:
        "搬瓦工、Vultr 等主機使用者群組，與 Hostloc、VPS 信號旗等綜合討論群放在一起。伺服器怎麼用、線路表現如何、近期有哪些變化，都是簡介提到的交流方向。",
    },
    games: {
      title: "Telegram 遊戲群組 · 原神、Minecraft 與主機玩家",
      description:
        "Telegram 遊戲交流群組，收錄原神、Minecraft、PC 及主機玩家社群，也有 Telegram 遊戲專案相關群組，可依遊戲名稱及平台瀏覽討論主題。",
      introduction:
        "原神、Minecraft，以及 NS、Xbox、PlayStation、PC 玩家群組都在這一類。圍繞單一遊戲的群組，和跨平台聊遊戲的社群，話題往往很不一樣；少數專案群的主題也比分類名稱更具體。",
    },
    ios: {
      title: "Telegram iOS 社群 · 蘋果應用、腳本與越獄討論",
      description:
        "Telegram iOS 交流群組，包含蘋果應用程式、Nicegram、腳本除錯及越獄相關社群，涉及 Quantumult X、Surge、Loon 等工具的使用與開發討論。",
      introduction:
        "蘋果應用程式、用戶端、腳本與越獄相關討論集中在這裡。NobyDa Script、Nicegram 等群組各有主題，既有日常使用交流，也有腳本除錯和開發相關內容。",
    },
    other: {
      title: "Telegram 其他群組 · 新手問答與主題交流",
      description:
        "Telegram 其他主題群組，包含新手問答、活動索引及尚未歸入固定分類的社群。閱讀公開簡介，認識各項目的具體話題、使用語言與參與方式。",
      introduction:
        "新手問答、活動索引，還有暫時不容易歸入其他分類的主題群組，都放在這裡。各群並沒有統一話題，新手問答區的討論範圍，就和活動索引或工具服務群相差很大。",
    },
    crypto: {
      title: "Telegram 加密貨幣群組 · 交易平台與專案社群",
      description:
        "Telegram 加密貨幣社群，包含 Binance、Bybit、HTX 等平台相關使用者群組及華語社群，可依平台、專案和語言查找群組簡介與公開入口資訊。",
      introduction:
        "交易平台使用者群組與加密專案社群，在這個分類裡占了較大比重，中文、英文等語言的群組也經常分開設立。簡介通常附有公告或支援入口，討論範圍依平台與專案而異。",
    },
    vpn: {
      title: "Telegram 網路工具群組 · Shadowrocket、代理與設定",
      description:
        "Telegram VPN 與代理工具交流群組，包含 Shadowrocket、Quantumult X、Loon 等使用者社群，話題涉及用戶端設定、腳本與網路工具操作。",
      introduction:
        "Shadowrocket、Quantumult X、Loon 等用戶端的使用者群組，是這一類的重要部分。設定、腳本與操作問題各有討論範圍，工具相近，也不代表所有群組都在聊相同的事。",
    },
    learning: {
      title: "Telegram 學習群組 · 閱讀、課程與考試討論",
      description:
        "Telegram 學習考試社群，包含電子書閱讀、課程資料、中文維基討論與醫學考試準備群組，可依學科、考試及使用語言瀏覽不同的學習主題。",
      introduction:
        "閱讀分享、中文維基討論，與 NEET PG、INICET 等醫學考試準備群組放在同一分類。學習方向及語言差異很大，有些圍繞特定考試，有些則偏向日常閱讀與知識交流。",
    },
    trade: {
      title: "Telegram 交易市場群組 · 跳蚤市場與買賣資訊",
      description:
        "Telegram 交易市場分類，收錄跳蚤市場、小賣店等買賣資訊群組。現有公開簡介較精簡，可查看群組入口，商品、聯絡方式與交易安排以發布資訊為準。",
      introduction:
        "跳蚤市場、小賣店這類群組，主要圍繞買賣資訊展開。現有項目的公開簡介不多，商品、聯絡方式與交易安排，要看群組裡的實際發布內容。",
    },
    jobs: {
      title: "Telegram 徵才求職群組 · IT、Web3 與職涯交流",
      description:
        "Telegram 徵才求職分類，包含 IT 職缺、Web3 求職與相關技術社群。各群對徵才資訊的規定不同，可從公開簡介認識職缺主題、語言及討論範圍。",
      introduction:
        "IT 職缺與 Web3 求職交流是這一類可見的主題，也有技術討論群組。有些只允許直接雇主刊登職缺，另一些明訂不接受徵才資訊，同在一個分類裡，參與規定仍要分別看。",
    },
    local: {
      title: "Telegram 在地群組 · 地區生活、交通與城市交流",
      description:
        "Telegram 在地群組，包含新加坡出行、深圳交流、東南亞地區資訊及海外生活話題，可依城市、地區與語言瀏覽簡介，認識各地社群的討論內容。",
      introduction:
        "新加坡出行、深圳在地交流、東南亞地區消息，還有海外生活話題，是這一類的主要內容。有些群名指向一座城市，有些涵蓋較大的區域，討論也帶著各自的生活背景。",
    },
    video: {
      title: "Telegram 影音交流群組 · TVBox、雲端硬碟與影視",
      description:
        "Telegram 影音資源群組，包含 TVBox 設定、阿里雲盤及電影影集相關討論，可依播放器、儲存平台與影視主題閱讀群組簡介和已有的公開資料。",
      introduction:
        "TVBox 群組交流播放器與接口設定，阿里雲盤群組討論雲端硬碟的使用，美劇電影群則偏向影視話題。",
    },
    ai: {
      title: "AI 討論群組 · Telegram 模型與工具交流",
      description:
        "Telegram AI 討論群組，包含 ChatGPT、OpenClaw、CLIProxyAPI 等模型及工具社群，話題涉及 AI 應用、API、程式開發工具與使用經驗。",
      introduction:
        "ChatGPT、OpenClaw、CLIProxyAPI 等工具與專案的討論群組歸在這裡。模型怎麼用、API 怎麼串接、使用時遇到什麼問題，是公開簡介可見的交流方向，也有分享 AI 應用和資料的社群。",
    },
    vcc: {
      title: "Telegram 虛擬信用卡群組 · 卡片服務與支付交流",
      description:
        "Telegram 虛擬信用卡社群，收錄 Roogoo、HutaoCards 等卡片服務相關群組。公開簡介提供服務入口及聯絡資訊，卡片功能與使用條件以業者說明為準。",
      introduction:
        "Roogoo、HutaoCards 等卡片服務的使用者社群歸在這裡。公開資料主要是服務入口與聯絡方式，卡片功能和使用條件，仍要看各服務的說明。",
    },
  },
};

const en: GroupDirectoryCopy = {
  directory: {
    title: "Telegram Groups · Tech, Hobbies & Everyday Chat",
    description:
      "Telegram groups for software support, programming, VPS hosting, gaming, study and local chat. Browse descriptions by topic and language, with available member data.",
    introduction:
      "Code and software, games and books, local life and project support all have their own group chats. The directory sorts them by topic. Group descriptions usually outline what belongs in the conversation and what newcomers are expected to read first.",
  },
  categories: {
    chat: {
      title: "Telegram Chat Groups · Projects & Everyday Topics",
      description:
        "Telegram discussion groups covering app use, project communities and everyday conversation. Read descriptions for the subjects, languages and scope of each group.",
      introduction:
        "Telegram questions, technology news, project updates and ordinary conversation often meet in these groups. Some center on a product or community; others range more widely. Similar names do not necessarily mean similar conversations.",
    },
    software: {
      title: "Telegram Software Groups · Apps, Clients & Firmware",
      description:
        "Telegram software groups for GCam, Telegram clients, Android systems and router firmware. Topics include releases, settings, user feedback and practical experience.",
      introduction:
        "GCam, AyuGram, GrapheneOS and Padavan each have user communities represented here. Releases, settings and feedback recur in their descriptions. A project's announcement channel and its discussion group also tend to serve different purposes.",
    },
    interest: {
      title: "Telegram Interest Groups · Stickers, Anime & Devices",
      description:
        "Telegram hobby groups covering stickers, GIFs, anime, Google Voice, SIM cards and music. Read each description for the particular interest and language of the group.",
      introduction:
        "Sticker and GIF groups trade chat images, Google Voice and SIM card groups discuss phone services, and anime and music communities bring together other shared interests.",
    },
    tech: {
      title: "Telegram Developer Groups · Python, Bots & Automation",
      description:
        "Telegram developer groups for Python, bot development, open-source tools, automation, networking and security, including language communities and project discussions.",
      introduction:
        "Python, Telegram bots, open-source scripts and automated workflows recur across these descriptions. Language communities sit alongside project support groups. Some ask for code and logs with a question; others maintain a separate space for off-topic chat.",
    },
    vps: {
      title: "Telegram VPS Groups · Hosting & Server Discussions",
      description:
        "Telegram VPS and hosting groups including BandwagonHost, Vultr, Hostloc and other communities. Topics cover servers, network routes, configuration and hosting news.",
      introduction:
        "User groups for hosts such as BandwagonHost and Vultr appear alongside broader communities such as Hostloc and VPS Signal Flag. Server use, network performance and hosting updates are among the subjects named in their descriptions.",
    },
    games: {
      title: "Telegram Gaming Groups · Genshin, Minecraft & Consoles",
      description:
        "Telegram gaming groups for Genshin Impact, Minecraft, PC and consoles, alongside communities around Telegram gaming projects. Browse by game, platform and language.",
      introduction:
        "Genshin Impact and Minecraft groups sit alongside Nintendo, Xbox, PlayStation and PC communities. Chats devoted to one game differ from groups spanning several platforms, and some project groups have a narrower focus than this broad category suggests.",
    },
    ios: {
      title: "Telegram iOS Groups · Apps, Scripts & Jailbreak Chat",
      description:
        "Telegram iOS groups for Apple apps, Nicegram, script debugging and jailbreak topics, including discussion of Quantumult X, Surge, Loon and related tools.",
      introduction:
        "Apple apps, clients, scripts and jailbreak discussions collect here. Groups such as NobyDa Script and Nicegram have their own focus, ranging from everyday use to script debugging and development.",
    },
    other: {
      title: "Other Telegram Groups · Questions & Specific Topics",
      description:
        "Other Telegram groups, including newcomer questions, activity indexes and communities outside the main topics. Read descriptions for each group's subject and language.",
      introduction:
        "Newcomer questions, event indexes and groups that do not fit neatly into the other categories appear here. They do not share one subject: a Telegram help chat has a different purpose from an activity index or a tool-related group.",
    },
    crypto: {
      title: "Telegram Crypto Groups · Platforms & Project Communities",
      description:
        "Telegram crypto groups associated with platforms such as Binance, Bybit and HTX, plus project communities. Browse descriptions by platform, project and language.",
      introduction:
        "Trading-platform user groups and crypto project communities make up much of this category. Chinese, English and other languages often have separate groups. Descriptions commonly link to announcements or help pages, with topics varying by platform and project.",
    },
    vpn: {
      title: "Telegram Network Tool Groups · Proxies & Client Setup",
      description:
        "Telegram VPN and proxy-tool groups including Shadowrocket, Quantumult X and Loon communities, with topics around client setup, configuration scripts and everyday use.",
      introduction:
        "User communities for Shadowrocket, Quantumult X and Loon are a substantial part of this category. Configuration, scripts and usage questions each have their own discussion spaces, even where the tools themselves are closely related.",
    },
    learning: {
      title: "Telegram Study Groups · Reading, Courses & Exams",
      description:
        "Telegram study groups for books, course material, Chinese Wikipedia and medical exam preparation. Browse descriptions by subject, exam and working language.",
      introduction:
        "Reading groups and Chinese Wikipedia discussions sit alongside NEET PG and INICET exam-preparation communities. Subjects and languages differ considerably. Some groups follow a particular exam; others are closer to everyday reading and discussion.",
    },
    trade: {
      title: "Telegram Marketplace Groups · Buying & Selling",
      description:
        "Telegram marketplace groups with flea-market and small-shop listings. Public descriptions are brief; goods, contact details and transaction arrangements depend on posts.",
      introduction:
        "Flea-market and small-shop groups center on buying and selling. The current listings have little public description, so the goods, contact details and arrangements need to be read in the groups' own posts.",
    },
    jobs: {
      title: "Telegram Career Groups · IT, Web3 & Job Discussions",
      description:
        "Telegram career listings including IT jobs, Web3 job discussions and related technical groups. Recruitment rules differ, so descriptions matter as much as the category.",
      introduction:
        "IT vacancies and Web3 career discussions are visible themes, alongside technical groups. Some accept vacancies only from direct employers; others explicitly prohibit job posts. Being listed in the same category does not make their posting rules the same.",
    },
    local: {
      title: "Telegram Local Groups · Cities, Transport & Daily Life",
      description:
        "Telegram local groups with Singapore travel, Shenzhen chat, Southeast Asian updates and overseas life topics. Browse descriptions by city, region and language.",
      introduction:
        "Singapore transport, Shenzhen conversation, Southeast Asian updates and life abroad are among the subjects here. Some groups name a city; others cover a wider region. The discussions reflect those different local settings.",
    },
    video: {
      title: "Telegram Media Groups · TVBox, Cloud Drives & Film",
      description:
        "Telegram media groups covering TVBox configuration, Aliyun Drive, films and TV series. Read descriptions for discussions around players, storage platforms and media.",
      introduction:
        "TVBox groups discuss players and configuration sources, Aliyun Drive groups concern cloud storage, and film or TV groups focus on what people are watching.",
    },
    ai: {
      title: "AI Telegram Groups · Models & Tool Discussions",
      description:
        "Telegram AI groups around ChatGPT, OpenClaw, CLIProxyAPI and related tools. Descriptions cover AI applications, APIs, coding tools and experiences with using them.",
      introduction:
        "Groups around ChatGPT, OpenClaw, CLIProxyAPI and related projects are listed here. Their descriptions point to model use, API connections and troubleshooting, alongside communities sharing AI applications and reference material.",
    },
    vcc: {
      title: "Telegram Virtual Card Groups · Card Services & Payments",
      description:
        "Telegram virtual card groups related to services such as Roogoo and HutaoCards. Public descriptions link to services and contacts; card features depend on the provider.",
      introduction:
        "Communities around card services such as Roogoo and HutaoCards are collected here. Public descriptions mainly provide service links and contact details; card features and terms need to be checked in each provider's own information.",
    },
  },
};

const dictionaries: Record<SiteLocale, GroupDirectoryCopy> = { zh, "zh-hant": zhHant, en };

export function groupDirectoryUi(locale: SiteLocale) {
  return dictionaries[locale];
}

export function groupCategoryUi(locale: SiteLocale, slug: string | undefined) {
  const entries = dictionaries[locale].categories;
  return slug !== undefined && Object.hasOwn(entries, slug) ? entries[slug] : undefined;
}
