# 频道目录三语文案改写

2026-12-03，Asia/Shanghai。用户认为前次写法仍机械，要求查看各分类下的实际内容再写频道。本节点覆盖/channel/总目录及21子类，简中/台湾繁体/英文66组标题、首屏介绍及Meta。按内容展开，不统一用「想……？这里整理了……」开头，不以数量和随机示例拼接句子。机器人、群组、原始条目简介不在本次改写范围。

## 证据与编辑判断

读取 https://tgsearch.app/channel/ 及 https://tgsearch.app/data/entries.json 的公开分类与条目（2026-12-03现场获取）。对每一实际频道分类比较排名靠前的三条与前三个中文条目的标题/公开简介，不只按分类名猜用途。页面缓存统计不作当前数量结论。原JSON与研究脚本仅保留本机visualizations/channel-directory，不入库。

| 类别 | 实际收录样本与写作重点 |
| --- | --- |
| news | Telegram News、ONEstore、Discover Tech News，以及体育、华人事件等；不是只写国际新闻 |
| video | 4K影视、电影爱好者、动画与音乐相关来源；按题材和版本区分，不承诺可下载或版权状态 |
| software | Telegram Tips、Nicegram、Plus Messenger、Widget、折腾啥；客户端公告与个人工具实践并存 |
| resources | ahhhhfs、极客分享、飞鱼、链接收藏；网络收藏夹式的跨题材选品 |
| learning | English Made Easy、BBC Learning English、历史照片、Non JUPAS；语言学习与升学资料并存 |
| fun | Programmer Jokes、每日沙雕墙、树洞提问、煎蛋；投稿和社群幽默而非泛称娱乐资源 |
| books | Legado、书报刊资源、小声读书、轻小说；阅读软件、书刊和个人阅读笔记 |
| blog | Pavel Durov、赛博忏悔室、即刻精选及行业随笔；以作者与表达串联，混合来源不能保证全为个人博客 |
| wallpaper | Desktop Themes、PIXIV排行、头像与心情素材；图片、主题和画风 |
| tech | Telegram Contests、BotNews、Computer Science and Programming、LINUX DO；API、竞赛、工程与社区消息 |
| ai | AI探索指南、AI中文社区、Midjourney作品；资讯与创作结果分开描述 |
| deals | Costco、应用限免、合租通知；不只电商优惠券 |
| games | GAMEE、Steam快讯、Galgame；不同玩家类型与游戏社区消息 |
| stickers | Stickers Channel、Telegram Stickers、Sticker_tw；分享贴纸包，区别于制作机器人 |
| nav | BotsArchive、BOTLIST、专题频道与站点导航；目录的目录 |
| giveaway | 抽奖活动导航、免费资源、Apps推荐抽奖活动；发布活动信息，区别于抽奖执行机器人 |
| crypto | Binance Announcements、钱包公告、金色财经、Telo News；公告与媒体观点两种来源 |
| vpn | MTProto代理、Hiddify、Clash Verge Rev、测速观察；客户端/代理/服务记录区分 |
| cloud-drive | 阿里云盘发布、海外影视网盘、LIHAICloud；存储平台与归档主题 |
| jobs | Remote Jobs、CryptoJobsList、DeJob、CSRADAR；远程/Web3/香港公务员多种岗位来源 |
| life | 天眼交通、小红书一瞥、枫之谷移居资讯；地域相关日常消息与个人图文 |

初稿经人工逐类审阅，去掉统一CTA/问句与无事实依据的保证。简体正文用内容切入，繁体独立写作采用桌布/部落格/遠端工作/影集/擴充功能等词，英文按实际内容润饰。Meta允许重复Telegram主题词但不直接挪用正文。来源分类中的个别不相干条目不被概括为整个分类的特征；本次不重分类或改原始数据。不承诺搜索量、关键词难度或排名提升。

## 实现

- ui-channel-directory.ts维护66组title/description/introduction，channelCategoryUi通过slug匹配，并对未知或原型属性名安全回退。
- ui-seo.ts接总目录；categorySeo按已提供slug选各类元信息，旧无slug调用保留兼容。KindPage/CategoryPage显示首屏介绍，Meta/OG/Twitter使用独立描述。
- H1从描述性主题标题获得；总目录收录数保留独立统计，介绍不含数量和随机样例。
- 非channel分支、AI群组专题、机器人文案及原始简介保持；推广优先、分页、latest/薄类目索引门槛、hreflang/canonical不变。
- 新增21分类词典与路由契约检查，扩展真实SQLite→snapshot→Astro构建回归覆盖每类三语及默认/latest与分页。

## 验证

先行93项单元测试通过。353文件Astro类型检查0errors/0warnings/1既有keyCode弃用hint。Browser plugin not available；按frontend-testing-debugging技能使用Playwright+Edge检查实际构建输出，避免此前Windows Astro dev启动超时。目标流程：频道目录与子类目加载→独立介绍/Meta显示→语言筛选与同类目切换。真实构建与最终浏览器结果待补。未合并、未部署。

2026-12-04 实际71条公开频道样本的浏览器检查发现，5语种筛选组在390px下把页面撑到400px。定位data-lang-filter，限定频道页启用wrap：筛选组min-width:0及flex-wrap，按钮不裁切；粗指针触控目标最小44px。非频道保留原布局。已查modern-web-guidance的form-factor-adaptation，依据「let nav bars and toolbars that are already rows wrap」，不使用body overflow hidden掩盖问题。此为内容真实样本发现的必要显示修复；待复测。

2026-12-04 320px追加点验发现新增长标题与提交按钮相交，限定频道页用header容器查询在窄容器下将提交入口移至下一行，保留标题全文和控件，不裁切标题。采纳form-factor-adaptation的组件容器适配指引，新增文字范围与操作区不相交的浏览器断言。188测试已覆盖筛选修复，最后标题容器样式另做类型/构建及完整浏览器复验。

## 最终验证（2026-12-04）

- 先行完整188测试通过；最后窄屏标题布局与博客三语措辞微调后，93单元再次通过，最终完整回归结果后补。353文件Astro检查0errors/0warnings/1既有SearchDialog.keyCode弃用hint；10源码/测试文件Biome及git diff --check通过。
- Playwright+Edge：Browser plugin not available，http://127.0.0.1:4358，实际Astro静态构建。采用线上公开数据抽取71个频道的本地预览快照（不是全站或生产验收），外部图片/广告/统计请求占位。
- 87项浏览器场景通过：66个三语目录/分类桌面（1440×1000）、12个390×844场景（每语言总目录/博客/壁纸/软件）、6个320×740场景（每语言总目录/软件）、3个交互流程（软件分类筛选英语→全部→同分类切换语言）。检查URL/标题、非空、单个H1、介绍/Meta正确、无框架覆盖层、无横向溢出、标题文字与操作区无相交。errors=[]；3条既有ViewTransition opt-in disabled提示保留。
- 6张截图与qa.json在C:/Users/123/.codex/visualizations/2026/12/03/01a23bf1-9b17-7a32-bd0f-a76cec2d9aac/channel-directory，日期目录为本聊天启动日期。桌面三语总目录、移动三语博客已目视检查；原公开数据、研究/预览/QA脚本均不入库。
- 第一轮完整构建仅因侧栏fixture由5个非空类变成21个导致原固定预期失效；更新为22行并保留group空分类不显示测试后复跑通过。预览脚本最初误将related写为数组，修正为保留合法基础对象，正式源码不受影响。
- 自审确认新词典只影响channel，bot与group及AI群组特殊分支保留；分组、原始数据、推广优先级、分页与noindex门槛不变。容器查询与筛选换行仅在channel标记启用，不改变其他目录布局。
- 未验证真机、不同浏览器、生产发布、第三方资源或Google重新抓取/排名。未合并、未部署。

2026-12-04 最终代码完整回归：5文件188项全部通过（100.27s，含两次真实构建）；此轮包含最终筛选换行、标题容器样式与博客三语措辞。类型353文件通过、10文件Biome通过，87浏览器场景通过。交付PR状态见后续。
