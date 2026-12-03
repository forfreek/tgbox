# 群组目录三语改写

2026-12-04，Asia/Shanghai。用户要求继续群组板块，强调「自然一点」，不继续套用此前的总结句式。范围/group/总目录及线上17类（16个seed类+后台自定义vcc），三语共54组title/首屏介绍/Meta。频道、机器人及原始条目简介不重写。

## 证据与写作边界

读取https://tgsearch.app/group/以及https://tgsearch.app/data/entries.json的公开条目，按实际kind/category比较各类前3条与前三个中文条目的标题和简介。17类全部覆盖。没有读取私人聊天或私密群消息，不把公开简介推断成实测近期活跃、服务保证或官方认证。公开资料原JSON/研究脚本保留本机visualizations/group-directory，不入库。

| 类别 | 实际公开资料与文案重点 |
| --- | --- |
| chat | Telegram中文社群、主题讨论及平台用户群；使用问题、资讯与日常话题 |
| software | GCam、AyuGram、GrapheneOS、Padavan、HyperCeiler；用户支持、设置、版本与反馈 |
| interest | 台湾贴图/GIF群、Google Voice、SIM卡、ACG、音乐；直接点明不同兴趣，不泛称精选社群 |
| tech | Python、Bot Talk、折腾啥、Python中文群、网络安全；代码/日志、脚本、自动化与项目问答 |
| vps | 搬瓦工、Hostloc、VPS信号旗、Vultr；服务器、线路与主机使用经验 |
| games | 原神、Minecraft、NS/Xbox/PS/PC；按游戏与平台交流，不据误分类OpenWrt条目概括全部游戏群 |
| ios | NobyDa Script、Nicegram、iOS越狱；苹果工具、脚本与开发 |
| other | 新手问答、抽奖活动索引及工具服务群；明确内容分散，不编造统一主题 |
| crypto | Binance、Bybit、HTX等平台群；用户社群与项目话题，不认定官方关系或资金安全 |
| vpn | Shadowrocket、Quantumult X、Loon；客户端设置与脚本问题 |
| learning | 电子书、wikipedia-zh、NEET PG/INICET；阅读与医学考试并存，不写成统一课程服务 |
| trade | 跳蚤市场、HanHan小卖铺；公开简介少，不推断具体商品和保障 |
| jobs | Jobs_IT直接雇主岗位、DeJob求职、Selenium明确不接受招聘；按实际内容保留分类内差异，不替原数据改分类 |
| local | SG Hitch、新加坡出行、深圳、东南亚与海外生活；城市/区域语境 |
| video | TVBox接口、阿里云盘、电影群；一条短介绍说清具体话题，不硬凑长文 |
| ai | ChatGPT AI、OpenClaw、CLIProxyAPI、AI星球；模型/接口/工具讨论，保留原AI专区功能 |
| vcc | Roogoo、HutaoCards；仅服务入口与公开联系信息，不补币种、费率、可用平台或支付能力 |

首屏句子长短按内容决定，不统一问句/CTA；少用「探索」「找到适合自己的」「精选」等泛化引导。Meta单独概括页面主题，OG/Twitter与Meta一致；不带收录数量与随机名称模板。繁体独立采用除錯、韌體、記錄檔、徵才、在地等用语；英文自然表达，不堆叠同义关键词。未做关键词量、KD、排名研究，不承诺SEO效果。

## 实现

- ui-group-directory.ts按稳定slug维护54组文案；未知自定义类与原型属性名安全回退总目录Meta。vcc已存在生产，仅新增文案映射，不改seed和远端资源。
- ui-seo、categorySeo、KindPage、CategoryPage接入，数量独立展示。旧无slug调用保留兼容。
- ui-ai-category的title/Meta/intro统一取group词典，避免独立旧模板覆盖新文案；排序/标签/相关资源/缺失值说明保留。
- group复用频道已存在的筛选换行与窄屏标题容器选项，无新增CSS模式。保留分页、latest/薄类目noindex、canonical/hreflang和推广排序。
- 本地SQLite fixture覆盖全部group类，vcc模拟后台自定义分类；新增空fixture类继续验收侧栏空类不显示。AI fixture的原有三项顺序与零/缺失数据检查保留。

## 验证入口

103项先行单元通过；355文件Astro类型0errors/0warnings/1既有keyCode弃用hint。完整真实构建待补。Browser plugin not available；按frontend-testing-debugging技能使用Playwright+Edge，检查实际静态构建、三语桌面及390/320px、同类目切换和语言筛选。本地预览从线上公开资料抽取50个群，非生产完整数据与现场群聊验收。第三方图片/广告/统计使用占位。

未合并、未部署，不修改生产分类、资源或配额。

## 最终验证（2026-12-04）

- 7文件199项通过（127.32s），包含SQLite→snapshot→Astro/Pagefind两次真实构建。覆盖总目录及17类的三语介绍、独立Meta/OG/Twitter、默认/latest索引规则、canonical/hreflang，保留原AI三项排序、零人数与缺失值验证。355文件Astro类型0errors/0warnings/1既有keyCode弃用hint；10源码/测试文件Biome与diff检查通过。
- Browser plugin not available，Playwright+Edge，http://127.0.0.1:4359。使用50个线上公开条目的本地样本构建，第三方头像/广告/统计占位，非完整生产数据验收。
- 75项浏览器检查通过：54个三语页面桌面1440×1000，12个390×844场景（每语言总目录/AI/vcc/技术），6个320×740场景（每语言总目录/技术），3个技术类筛选英语→全部→同类目切换语言流程。核对标题/URL、单H1、介绍和Meta、非空/无覆盖层、无横向溢出及标题文字与提交区无相交。errors=[]，2条既有ViewTransition opt-in disabled提示保留。
- 6张三语总目录桌面、AI移动截图及qa.json在C:/Users/123/.codex/visualizations/2026/12/03/01a23bf1-9b17-7a32-bd0f-a76cec2d9aac/group-directory。日期目录为聊天启动日期；原始公开资料、临时数据及脚本不入库。中文目录及简繁AI移动截图已目视检查。
- 源码自审：kind分支仅扩展group，bot/channel文案不变；AI仅合并3个介绍字段，原资源/标签/排序说明保持。vcc通过既有自定义分类路径支持，生产seed/资源/迁移未改。测试将vcc作为本地自定义分类创建，保留空分类的独立回归。
- 首轮单元发现英文标题超原长度门槛1字符、AI旧测试仍要求Meta数量占位，已缩短标题并更新为新内容契约；最终199项全过。格式检查的受限全局变量名escape改为escaped。
- 未验证真机、其他浏览器、第三方资源、真实群内交流、生产发布与Google重新抓取/排名。未合并部署。
