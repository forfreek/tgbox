# 标题优化当前状态

更新于 2026-11-21，Asia/Shanghai。

用户授权计划、提醒及节点一。独立工作树为 C:/Users/123/tgbox-seo-titles，分支 codex/seo-home-titles，起点 main 5181ebe。原工作树修改已核查并保留。

节点一实现三语首页方案 B，保留动态收录数量，独立繁体文案，将查找任务设为可见 H1。既有品牌拼写 TGsearch 继续由共享组件追加。

## 节点一验证

- web 测试 28 文件、429 项通过。命令为 pnpm --filter @tgbox/web test -- --maxWorkers=1 --testTimeout=20000。
- Astro 类型检查 311 文件，0 errors、0 warnings、0 hints。新增构建测试首轮因数组推断 string | undefined 报错，补充只读元组后复测通过。
- 5 个改动源码与测试文件 Biome 通过，git diff --check 通过。
- 本地 Astro 构建与 Pagefind 完成，使用开发数据集，三语对应的最终 HTML、动态数量与语言文案通过构建断言；另有 SQLite fixture → snapshot → Astro 的集成测试。
- Browser plugin not available。使用 Playwright 和已安装 Edge，地址 http://127.0.0.1:4347，三语各验证 1440×1000 与 390×844。检查响应、单个可见 H1、正文、无错误覆盖层、无水平溢出，键盘打开搜索、Escape 关闭、重新查询与打开同语言详情均通过。禁用 JavaScript 的三语 H1 与 Canonical 检查通过。
- 截图和 JSON 在 C:/Users/123/.codex/visualizations/2026/11/21/01a1fd99-89f2-7331-8771-3f0d7c980578，前缀 seo-home。外部统计、广告和头像使用本地占位，首次模拟脚本 MIME 类型错误已纠正，最终 consoleErrors 为零。
- Edge 导航仍会报告既有 ViewTransition opt-in disabled 中止提示，未出现其他 pageerror。首轮临时静态服务因 Windows 路径斜杠判定返回 404，已在临时启动脚本用绝对标准路径修正并重跑全部浏览器场景，应用代码不受影响。
- 源码自审确认只改首页文案及主标题语义，共享 SEO 输出、统计读取和索引规则沿用既有链路。最终 CI 状态在 PR 中核验。

## 待办与边界

已交付 [PR #58](https://github.com/forfreek/tgbox/pull/58)，源码提交 87f6115，CI 按 PR 最新提交核对。首次推送被 GitHub 邮箱隐私保护拒绝，使用账户已有的 noreply 提交地址修正本节点未发布提交后推送成功。

2026-11-21 复核 PR #58 已合并，main b45cdda 的构建部署流程 44905911068 成功。生产页面与新版 Google 抓取需分别验收，Google 搜索效果需确认抓取后观察。此处本地构建不用于证明当前生产数量。

每周一 10:00（Asia/Shanghai）提醒已创建，ID 为 tgsearch-seo。发布前说明待发布状态，发布后按首次新版抓取计算 7 日与 28 日完整窗口。

## 繁体首页台湾用词补充

2026-11-21 用户要求先将此前讨论的几处首页文案台湾用词化。行动前确认 PR #58 已于 2026-11-21T11:05:32Z 合并。新分支 codex/seo-home-taiwan 在现有专题独立工作树从 main b45cdda 创建，修改前工作树干净。

- 首屏说明使用「輸入關鍵字搜尋」「探索」「前往 Telegram 了解內容與使用規範」，保留可用成员资料和部分频道预览的限定。
- 搜索入口改为「搜尋頻道、群組或機器人…」，最新区域改为「最新收錄」。
- 动态摘要使用「探索本站收錄的 {total} 個…」「尋找感興趣的內容」，Title、H1、分类入口已符合前述台湾文案。
- 复用独立繁体词条与现有构建转换，数量继续由快照填充，最终构建核对 Meta、OG 与 JSON-LD。
- web 28 文件、429 项测试通过，Astro 311 文件零诊断，3 个改动源码及测试文件 Biome 与 git diff --check 通过。
- 本地 Astro 与 Pagefind 构建成功。SQLite fixture → snapshot → HTML 回归检查繁体文案、动态数量、OG、JSON-LD、Canonical 和语言替代链接，0/28/1969 的数量填充仍通过既有单元测试。
- Browser plugin not available。复用 Playwright + Edge 在 http://127.0.0.1:4347 检查三语 1440×1000、390×844，搜索键盘打开、Escape、查询及同语言详情跳转通过。禁用 JS 的三语主标题和 Canonical 检查通过。无溢出、无框架错误覆盖层，consoleErrors 为零，仍有既有 ViewTransition opt-in disabled 提示。
- 使用本地开发/fixture 数据，外部广告、统计和头像占位。真实设备、生产页面和本次文案的 Google 展示待验收。证据目录沿用上文，文件前缀 seo-taiwan。
- 源码自审仅改动独立 zhHant 文案和现有构建回归，无统计数据和查询逻辑变更。独立 PR 对应分支 codex/seo-home-taiwan，CI 状态以 GitHub 最新提交为准。
- 后续分类、标签及详情节点按用户指示推进。本补充节点回滚使用提交 revert，再按授权发布恢复上一版繁体文案。

## 2026-12-03 首页三语文案调整

用户确认简体标题「TG搜索 · Telegram 电报频道、群组与机器人导航」及精选内容描述，授权繁体本地用语、英文 TGsearch 和 hreflang 关联。当前节点工作树 C:/Users/123/tgbox-home-seo，分支 codex/home-seo-localization，基线 main 3933d18。此前状态为历史快照。

首页字典维护完整品牌标题，通过 BaseLayout.seoTitle 传入，避免 Seo.astro 再追加 TGsearch；其他页面沿用既有后缀。繁体独立使用「TG搜尋」「資源整合平台」「透過站內搜尋」；英文使用 TGsearch。仅调整首页 metadata，不扩展全站品牌或首屏改版。动态数量仍来自快照 stats.total，Meta/OG/Twitter 与 JSON-LD 共用描述。

既有 Seo.astro 为三语首页各输出自身 canonical、zh-CN/zh-Hant/en 双向 alternate 及指向简体的 x-default，沿用实现，由真实构建回归验证。生产合并、部署及 Google 重新抓取不在本节点授权内。验证结果与 PR 见后续记录。

本节点验证（2026-12-03）：SEO/locale 单元与 SQLite fixture → snapshot → Astro/Pagefind 真实构建回归共 3 文件 172 项通过（串行复跑，111.13s），覆盖三语最终标题、动态数量、描述共用、canonical 和四组 hreflang。Web 类型检查 349 文件：0 errors、0 warnings、1 既有 keyCode 弃用 hint；5 个源码/测试文件 Biome 与 git diff --check 通过。初次安装未完成时类型检查缺 Astro，安装完成后复测通过；初次构建与 Astro check 并行造成 .astro 临时文件重命名冲突，改串行后全部通过。源码自审确认范围仅首页字典、完整标题传递及既有测试，无数据/索引策略变更。未另做浏览器视觉与生产验收，未验证 Google 实际展示。

2026-12-03 交付草稿 PR #132 https://github.com/forfreek/tgbox/pull/132 ，源码提交 6b9d26d，base=main；本地 172 项与类型/格式检查通过，GitHub CI 按 PR 最新提交另核验。未合并、未部署。

## 2026-12-03 三语分享图接入（追加 PR #132）

用户确认三语关联并推送。使用本聊天生成的三张预览图，统一导出为1200×630 PNG，保存为 apps/web/public/og/home-zh.png、home-zh-hant.png、home-en.png。首页按当前 locale 选择图片与本地化替代描述，OG/Twitter 同图，保持 summary_large_image 和正确尺寸。沿用三语双向 hreflang、自身 canonical、简体 x-default。其他页面默认图与详情头像不变。图片不含动态数量；生成原图留在本机 .codex/generated_images/01a23bf1-9b17-7a32-bd0f-a76cec2d9aac，仓库保存发布成品。三张最终PNG已逐张目视检查。

此前65ff198的GitHub CI47115499625已通过，此结果不代表本次新修改。新增构建断言核对各语言图片URL、实际PNG尺寸、OG/Twitter图片及替代描述；本次验证结果见后续。未授权合并或部署。

本次验证（2026-12-03）：3文件172项通过，含SQLite→snapshot→Astro/Pagefind真实构建；三语图片URL、PNG1200×630、OG/Twitter同步、alt及hreflang/canonical均过。Astro349文件0errors/0warnings/1既有hint；2文件Biome及diff检查通过。三张成品逐张目视检查，未进行真实社交平台抓取或生产部署。源码自审确认仅首页在无显式image时选本地化图片，不改变其他页或详情头像策略。


## 2026-12-03 机器人目录全部三语文案（当前节点）

用户先要求抽三类拟写，经查看线上群管、AI、翻译页面及实际简介后确认风格；随后明确范围是 /bot/ 总目录及全部17子类，三语言全部更新，Meta按页独立写。不是仅三个子类。独立工作树C:/Users/123/tgbox-bot-directory-copy，分支codex/bot-directory-copy，基线main 3c551d1（#132已合并）。原工作树用户修改保持。

新词典ui-bot-directory.ts分别维护54组标题、首屏介绍、Meta。首屏用具体需求与功能范围，Meta紧凑概括该类用途，OG/Twitter复用Meta；不再用数量与随机示例堆句，不承诺全免费/官方/稳定/自动下架。繁体独立使用貼圖、雲端硬碟、私訊、排程等台湾用语。修正抽奖/交易等标题重复「机器人机器人」。数量保留独立统计位置。机器人排序标签改为月活用户（shared/site-data.ts说明members对bot储存月活用户），不改变排序算法与推广优先逻辑。

数据/布局/路由架构沿用原实现；categorySeo新增可选categorySlug以稳定标识定位文案，未知分类回退总目录描述。非bot分类、AI群组专题、原始条目简介保持原路径。分页标题、latest与薄类目的noindex、hreflang/canonical策略保留。

验证与证据见BOT-DIRECTORY.md及后续结果；未合并、未部署、未操作生产资源。

## 最终本地验证（2026-12-03）

- SEO/词典/locale与SQLite→snapshot→Astro/Pagefind真实构建，4文件180项通过（106.53s）；覆盖54组文案以及默认/latest三语HTML、Meta/OG/Twitter分离、数量保留、薄类目noindex、canonical/hreflang。新增fixture后更新open-data预期集，按最终繁体转换及英文撇号HTML实体核对，最终复测全过。
- 最终Astro类型检查351文件：0errors、0warnings、1既有SearchDialog.keyCode弃用hint。8源码/测试文件Biome及git diff --check通过。
- Browser plugin not available，Playwright+Edge，http://127.0.0.1:4357，1440×1000与390×844。本地51条合成bot预览数据，仅为界面验收，不代表生产数量。Astro dev在30秒内未启动，改用额外Astro构建的静态输出，第三方广告/统计/头像以本地占位避免外部干扰。
- 浏览器69项通过：54个三语页面桌面检查、12个移动场景（每语言总目录/翻译/贴图/群管）、3个交互流程（语言筛选en→all→同分类切换界面语言）。检查标题、单个H1、介绍、Meta、非空、无错误覆盖层、无水平溢出。errors=[]，2条既有ViewTransition opt-in disabled提示。独立语言场景显式设置localStorage.locale，避免前一个切换操作留下的偏好触发既有自动跳转。
- 截图与qa.json在C:/Users/123/.codex/visualizations/2026/12/03/01a23bf1-9b17-7a32-bd0f-a76cec2d9aac/bot-directory，共6张截图（各语言目录桌面、翻译移动）。临时脚本/数据/截图不入库。
- 源码自审：词典按稳定slug匹配、不靠本地化名称；原始机器人简介/数据不变；非bot共用分支保持，原AI群组专题保留；latest/薄类目索引门槛及推广排序未调整。无生产操作。真实设备/社交抓取/生产数据/Google新版展示及排名未验收。

2026-12-03 已交付草稿PR #133 https://github.com/forfreek/tgbox/pull/133 ，源码f12868b，base=main。54组三语文案；180测试、351文件类型、8文件Biome与69浏览器场景通过。CI按最新头另核验，未合并、未部署。

## 2026-12-03 频道目录三语改写（当前节点）

用户指出此前改写仍机械，要求先阅读分类实际内容、避免AI味并着手改频道。范围为/channel/及21子类的简中、台湾繁体、英文，共66组title/首屏介绍/Meta，Meta与OG/Twitter描述同步但不直接当首屏介绍。机器人和群组本节点不重写。

工作树C:/Users/123/tgbox-channel-directory-copy，分支codex/channel-directory-copy，基线main 1f23b35（机器人#133已合并，原文档未发布为历史）。原目录用户源码改动保持。先读取频道页面及线上/data/entries.json，按实际类别对比首批和中文条目，21类全部覆盖。未访问D1或生产资源写入。

文案依据具体选题而非类目名称展开，取消统一问句/引导式开头、收录数量及随机样例模板。资讯不只时事，也有产品/体育；软件涵盖客户端与自动化；学习包含英语与香港升学；招聘包含远程/Web3/香港公务员。繁体采用桌布、部落格、遠端工作、影集、擴充功能等用语；英文独立润饰。部分频道才有贴文预览，不承诺来源准确、全免费、自动下架、完整覆盖或版权状态。

实现沿用现有词典与页面，新增ui-channel-directory.ts和channelCategoryUi，按稳定slug选择。旧categorySeo无slug调用兼容；未知channel slug回退总目录Meta。保持分页、latest/薄类目noindex、hreflang/canonical、推广排序与原始条目简介。详见CHANNEL-DIRECTORY.md，验证后独立PR，未授权合并部署。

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

2026-12-04 已交付草稿PR #134 https://github.com/forfreek/tgbox/pull/134 ，源码b5e9349，base=main。/channel/与21子类三语66组文案、限定频道的窄屏筛选与标题布局修复。最终188项测试、353文件类型、10文件格式、87浏览器场景通过；最新GitHub CI另核验，未合并部署。

## 2026-12-04 群组目录三语改写（当前节点）

用户要求继续/group/并强调自然表达，避免此前总结的机械感。范围：总目录与线上17子类（种子16类+管理员维护vcc），三语言54组title/首屏介绍/Meta。工作树C:/Users/123/tgbox-group-directory-copy，分支codex/group-directory-copy，基线main 6d7e309（#134已合并）。原目录已有源码修改保持。先读总索引、内容工作约束及COPY-PLAN，再查当前专题。

读取https://tgsearch.app/group/及线上/data/entries.json，按各类实际公开标题与简介对比前3及中文样本，17类全部覆盖。未读取私密群聊，不把简介宣称等同实测活跃度、官方认证或服务保证。jobs中有技术群明确禁止招聘，因此文案不把全部条目写成招聘服务；vcc与trade公开资料有限，保持短描述，不补写支付能力/商品种类。

ui-group-directory.ts按稳定slug维护54组文案，繁体使用除錯、韌體、記錄檔、徵才、在地等用词；Meta/OG/Twitter与首屏分开。AI群组原有独立ui-ai-category的3个介绍字段改为共用group词典，保留排序说明、标签、相关资源和缺失值展示。其他目录与原始条目不重写。未知自定义群分类回退总目录Meta，不修改生产分类或seed。

复用频道已有的筛选换行和窄屏标题容器布局，使group也适配多语言及长标题；无新增CSS模式、数据库、索引门槛或资源。vcc仅在本地fixture创建以验证现有生产自定义分类，非生产迁移。验证及证据见GROUP-DIRECTORY.md，独立PR、不合并部署。

## 最终验证（2026-12-04）

- 7文件199项通过（127.32s），包含SQLite→snapshot→Astro/Pagefind两次真实构建。覆盖总目录及17类的三语介绍、独立Meta/OG/Twitter、默认/latest索引规则、canonical/hreflang，保留原AI三项排序、零人数与缺失值验证。355文件Astro类型0errors/0warnings/1既有keyCode弃用hint；10源码/测试文件Biome与diff检查通过。
- Browser plugin not available，Playwright+Edge，http://127.0.0.1:4359。使用50个线上公开条目的本地样本构建，第三方头像/广告/统计占位，非完整生产数据验收。
- 75项浏览器检查通过：54个三语页面桌面1440×1000，12个390×844场景（每语言总目录/AI/vcc/技术），6个320×740场景（每语言总目录/技术），3个技术类筛选英语→全部→同类目切换语言流程。核对标题/URL、单H1、介绍和Meta、非空/无覆盖层、无横向溢出及标题文字与提交区无相交。errors=[]，2条既有ViewTransition opt-in disabled提示保留。
- 6张三语总目录桌面、AI移动截图及qa.json在C:/Users/123/.codex/visualizations/2026/12/03/01a23bf1-9b17-7a32-bd0f-a76cec2d9aac/group-directory。日期目录为聊天启动日期；原始公开资料、临时数据及脚本不入库。中文目录及简繁AI移动截图已目视检查。
- 源码自审：kind分支仅扩展group，bot/channel文案不变；AI仅合并3个介绍字段，原资源/标签/排序说明保持。vcc通过既有自定义分类路径支持，生产seed/资源/迁移未改。测试将vcc作为本地自定义分类创建，保留空分类的独立回归。
- 首轮单元发现英文标题超原长度门槛1字符、AI旧测试仍要求Meta数量占位，已缩短标题并更新为新内容契约；最终199项全过。格式检查的受限全局变量名escape改为escaped。
- 未验证真机、其他浏览器、第三方资源、真实群内交流、生产发布与Google重新抓取/排名。未合并部署。

2026-12-04 已交付草稿PR #135 https://github.com/forfreek/tgbox/pull/135 ，源码cb0b543，base=main。/group/及线上17类三语54组文案，含vcc和原AI独立介绍接入。199测试、355文件类型、10文件格式、75浏览器场景通过。最新CI另核验，未合并部署。
