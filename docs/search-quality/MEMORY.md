# 收录与内容质量项目记忆

## 2026-12-20 · C1 证据与编辑规则

- 用户澄清补数据只需要例子的相关分布与准确度，去掉例子后的解释性文案。按前十条中明确相关数给60/90/50/40/70/70%，将“准确度”局限在本次可确认相关比例，未知与部分相关不混为无关，不冒称整体精度/可用率。核算和diff检查通过，纯文字不重复测试，无部署。

- 用户要求加入“一点”搜索质量数据，按工具段落补六个原始单项例子，不恢复长报告/全量统计表。回读确认快搜Python6/10和摄影9/10；海搜英语5相关3部分2未知；你搜读书会4相关6无关；中文索引同题7相关3未知；Argo英文English learning为7相关3未知。保留查询条件和未知项，Argo英文条件独立说明，不把例子当整体准确率或给手稿中综合评价作超范围背书。仅内容追加#211，未新增链接、外部资料或运行逻辑。
- 补数据版astro sync和diff检查通过，FAQ2组，所有Markdown链接站内且目标集合不变。纯文案不重跑全量构建，无部署，不等待CI。

- 用户手动改写后只要求删标记和排版，以用户手稿为新基线，不恢复旧段落。唯一明确标记是快搜验证FAQ，删除整组问答；补海搜/detail/haisou/，按用户手稿调整为快搜、海搜、你搜、中文索引、Argo。海搜已启用以用户最新确认为准，旧404为历史，不再据旧状态省略链接。修错字/标题/空行并对齐开头、FAQ、分类入口。用户新增评价及整治/审查补充不冒充原始实测事实，来源记录在编辑审核。构建快照补一条haisou，定向验证后追加#211。
- 本轮定向构建验证2项通过、106项跳过（96.59秒），包含全站生成内链与中文独有指南/分类入口；目标Biome、diff检查通过，FAQ剩2组且无删除标记、海搜链接2处。未重跑完整测试、未独立线上核验或部署，不等待CI。

- 用户正式写作要求见本轮授权：以实际测试为主，区分事实/宣传/分析，保留条件与异常，避免模板及刻意口语；按SEO页面信息、可发布正文、非发布编辑审核输出。当前稿恢复必要且有选择价值的实测差异，不以“通俗”删空原创证据。回读四份单项核对快搜6/10和9/10、中文索引7/10、海搜4/7；无外部新增资料，查找建议不冒充对照测试。审核记录在[SEARCH-BOTS-EDITORIAL](SEARCH-BOTS-EDITORIAL.md)，仅正文及FAQ进入页面，沿用#211。
- 本次纯内容验证为astro sync成功、正文2301字符/11个站内链接/无新增目标、diff检查通过。未重跑既有107项构建或新增测试，无生产操作，不等待CI。

- 终稿验证为1846字符、10个站内Markdown链接，无新增目标；astro sync内容同步/类型生成通过，格式与diff检查通过。完整107项构建结果对应前一精简稿，终稿为其后纯文案收尾，不冒称全量重跑。继续追加#211，未部署、不等待CI。

- 用户纠正文章受众为普通访客，并再次指出用途表/三步模板仍机械。公开正文围绕具体查找过程自然讲述，少用“入口/候选/场景”等抽象说法，不把统计审计、交付说明、站主沟通或实现细节塞进指南；避免每个工具同样一套句式。完整证据留专题文档。#211终稿“在 Telegram 找频道和群组，试试这几个搜索机器人”取消表格及编号教程，用具体搜索例子连接快搜、你搜及补充工具，保留站内链接、来源日期与真实局限。快搜优先/你搜其次/Argo最后不变，SEO落在准确标题、描述、自然主题和内链，不虚构经历、功能或效果。精简稿格式及107项构建通过（135.32秒），终稿仅继续修改文案并单独检查内容同步和链接，不重复全量测试。

- 用户提供 60 份实测及总报告，按单项汇总重新计算为 58 次有排名、569 个位次。快搜页尾“8份正常”与单项不符，采用逐项 9/10，不静默删验证题。原始敏感目标不入公开仓库，附件建议不作为修改配置授权。证据口径与入口见 [C1](SEARCH-BOTS.md)。
- 本轮由用户指定快搜优先、你搜其次、Argo 最后，机器人使用站内详情链接。入口优先级不改变实测统计，不售卖或宣称准确率排名。海搜站内详情直接 404、搜索缓存仍有旧页，缓存不证明当前可用；保留文字但暂不提供失效链接。
- 中文文章沿用现有繁中生成，无英文正文不虚构语言关联；在搜索分类首屏默认排序增加中文/繁中文章链接。首轮全站内链检查发现共用语言按钮和建议未使用真实语言清单，现从 BaseLayout 传至页头、页脚 LangSwitch 并过滤建议，避免英文缺译死链；完整三语页和404默认行为不变。新增4条测试快照后search超过原索引阈值，测试预期随输入校正，未改索引规则。
- [草稿 PR #211](https://github.com/forfreek/tgbox/pull/211)，实现137469a，基于已合并 #209，独立于 A1 #210。pnpm check 11项通过、构建107项通过（191.51秒），60份记录重新加总一致，正文19个链接全站内、项目文档336个相对链接无缺失、diff检查通过。未改广告策略、Google详情索引、推广顺序或生产数据，未部署，未做真实手机验收；按用户指示不等待CI。极小文案收尾不改变链接、统计和结构。

## 2026-12-19 · 决策与边界

- 用户明确不要求保留手动调整的 Google 地图，按专业判断重设计。原 [Google 收录方案](../google-seo/STATE.md) 记录 12 月 1 日的历史范围。本轮选新路径单文件以隔离旧提交，切换成功后退役专属旧分片。继续提供通用完整地图。数据量小，单文件便于逐条对照和回退，分片本身没有被证实为故障原因。
- 收录范围与提交机制分两次调整。旧模板对详情统一设置 googlebot noindex，移出地图本身不保证排除。广告资格另行管理。先用实际信息增量和风险证据验证少量页面，保护其他搜索引擎的完整入口。
- [内容工作](../content-review/PLAN.md) 和[广告接入](../adsense/DELIVERY.md) 是历史资料。当前以本次低价值反馈为复核出发点，不把任一现象称为 Google 披露的具体拒审原因。
- 来源为基线 ca28dab 的 apps/web/src/lib/sitemap.ts、lib/guides.ts、components/layout/Seo.astro、views/DetailPage.astro、layouts/BaseLayout.astro、pages/en/help/telegram-chinese-language-pack.astro 和 apps/web/test/build.test.ts。补充核验[线上核心地图](https://tgsearch.app/sitemap-core.xml)及[完整地图](https://tgsearch.app/sitemap-index.xml)。英文帮助路由声明 302，线上实测 HTTP 200 返回带 noindex 且 canonical 指向简中的跳转 HTML，不能只查状态码。
- 本地用当日 XML 快照重放。两个索引各 11 个分片，核心 431 个唯一地址全部包含在完整 6,593 个地址中。详情 6,150 个，核心中为零。两处教程语言替代指向核心清单外的同一英文跳转页。模拟平铺只保留指南与帮助日期，解析后地址集合相同，反转输入并替换其余页面日期后输出字节相同。仅为设计验证，未测试新生产路由或 Google 读取结果。
- 公开仓库不存放 GSC、GA4 和 Bing 私有报表，检查记录按日期和口径私下留存。Google 的历史抓取与当前源码分开比较。复盘按首次抓到新版建立观察窗口。

2026-12-19 [草稿 PR #204](https://github.com/forfreek/tgbox/pull/204) 仅含计划、项目记忆、状态和索引。16 个编号、文档相对链接和索引检查通过。预览 XML 为本地模拟，不作为待发布站点文件。

## 2026-12-19 · 追加核对

- 按站主反馈校正范围。已有反馈流程见[上线记录](../entry-report/STATE.md)。在 apps/web/src 下，views/DetailPage.astro 引用 ReportEntry，i18n/ui-report.ts 的简中按钮为“报告失效”，其他问题可附说明。components/layout/Footer.astro 另有违规举报、移除联系方式。未向生产提交测试反馈。
- lib/search-promotion.ts 按结果 ID 去重后截取，lib/site-data.ts 的 relatedWithPromos 按用户名排除与置顶重复的相关推荐。此证据覆盖对应列表，不外推到全站跨模块互斥。
- 三语首页公开 HTML 均有 4 个现有赞助卡片链接，无招租卡。components/HomePromos.astro 调用 lib/promos.ts 的 promoSlots，showAdSlots 关闭时仍返回 paidSlots。该分支说明可能原因，未读取订单或确认实际后台设置。站主进一步确认尚未重新构建，因此页面仍保留旧展示。配置关闭与构建生效分开记录，不再安排订单或开关调查。
- 站主已说明爬虫来源并启用防护。未独立核验供应商日志或后台，私有归因、数据和防护细节不入公开仓库。保持现状，分开报告原始访问和有效行为。
- 在 apps/web 下以 Vitest 单 worker 跑 src/lib 中 search-promotion、report-client、promos、home 的四个 .test.ts 文件，32 项通过。只覆盖现有逻辑，不代表完整线上交互或新收录方案已验收。

## 官方依据

[地图生成与提交](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [语言替代](https://developers.google.com/search/docs/specialty/international/localized-versions) · [noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing) · [AdSense 内容体验](https://support.google.com/adsense/answer/10015918) · [整站审核](https://support.google.com/adsense/answer/7584263) · [无内容或导航页](https://support.google.com/publisherpolicies/answer/11112688) · [重复内容](https://support.google.com/publisherpolicies/answer/11190248)

## 2026-12-19 · S1 构建基线

- 标准库 Python 扫描生成产物，无业务路由和地图输出变更。入口 scripts/index-baseline.py，回归 scripts/test_index_baseline.py，真实构建集成 apps/web/test/build.test.ts。保留明确的不可用英文教程替代例外，其他问题使构建测试失败。S2 移除该例外。使用与限制见 [交付](BASELINE.md)。
- 用户关于广告的最新解释覆盖此前差异调查。保留已关闭设置，等待正常构建后核对，不擅自触发部署。

- S1 本地样本扫描 806 个 HTML，完整/核心集合分别 458/68。仅报告 4 条已知英文教程关联错误，无其他冲突。数字为固定测试数据，不能代替生产规模。11 项 Python 用例与 pnpm check 通过。构建回归使用适当超时串行重跑 100 项通过，126.41 秒。首次超时及本地文件占用已恢复，不将首轮失败记为通过。

- 独立草稿 [PR #205](https://github.com/forfreek/tgbox/pull/205) 基于 codex/tgsearch-quality-plan，依赖 #204。本节点仅离线检查和测试，Google 新地图仍待 S2。

## 2026-12-19 · S2 地图与语言

- [交付](SITEMAP.md)记录新 sitemap-google.xml 与旧核心、完整地图的迁移兼容。入口 apps/web/src/lib/sitemap.ts 与 sitemap-xml.ts，HTML 索引与地图共用 seo.ts 的 indexableListing。GuidePage 经 BaseLayout 向 Seo 传实际内容语言，来源 lib/guides.ts 的 guideLocales。
- 默认以 HTML 维护语言互链，新 Google XML 省略语言扩展。完整及旧核心仍保留有效语言关联，不能将英文兼容跳转当作正文版本。目录无可靠日期就省略，避免每次构建都更新。旧文件未退役，留给 S3 的上线切换。
- S2 扫描同一固定样本 806 个 HTML、完整 458、Google 核心 68，URL 集合相对 S1 无增减，已知四项冲突归零。线上状态、GSC 读取及收录未验证。其他测试结果见 STATE。

- S2 验证通过定向单测 64 项、构建回归 102 项（109.08 秒）、pnpm check 的 11 个类型任务。首次构建有一项断言范围误含普通语言导航，修正为 head 后重跑通过。文档链接和 diff 检查通过。

- 独立草稿 [PR #206](https://github.com/forfreek/tgbox/pull/206) 堆叠在 #205 上，代码首提交 e3ecc6c。旧 sitemap 与 GSC 提交未切换，下一阶段 S3。

## 2026-12-19 · S3 实际发布

- 依赖顺序正常合并 #204/#205/#206，最终 main 6d33ef1。Web workflow 50506928422 与 main CI 50506928485 成功。版本和证据入口见[发布记录](RELEASE.md)，旧日常构建结束后自动接续发布。
- 新地图 431 个网址，旧核心 431，完整 6,563。匿名新 XML 200 且有效，GSC 成功读取后发现 431，与新 XML 相等。刷新列表排除提交时的缓存错误状态后再移除旧 core-pages 和 core 两条提交。最终列表仅 1 条新地图。
- 公开地图集合稳定不代表收录全部完成。旧专属路由清理另立 PR，保留通用完整地图。首页新构建仍有 4 个赞助卡片，未改推广配置。不得把此观察自行解释为用户未执行设置。

- S3 发布记录见草稿 [PR #207](https://github.com/forfreek/tgbox/pull/207)。详情样本连接超时经重试恢复，确认 Google 专属 noindex 与规范地址。文档相对链接及 diff 检查通过。

## 2026-12-20 · 旧路由清理

- 复用记录工作树切到独立分支 codex/tgsearch-sitemap-cleanup，记录分支保留在 ae0bc6f。移除三个 core 路由源和三个生成函数，共享完整地图不变。Google 集合从完整地图与实际 HTML 索引指令求交进行独立验证。说明见 [清理](CLEANUP.md)。本轮未部署清理。

- 清理验证通过 pnpm check、102 项构建回归（129.37 秒），新 Google/完整集合相对 S2 无增减，S1 检查零问题。

清理节点 #208 与记录 #207 已合并，生产清理已验证。

## 2026-12-20 · 清理合并

清理 PR #208 的 GitHub CI 50572324259 成功，已正常合并 main 1cc28ce。Web 发布 50572790060 已启动。复用工作树转到独立记录分支 codex/tgsearch-sitemap-verified，保留先前分支历史。

2026-12-20 最终核验，Web 发布 50572790060 成功，旧地图样本 404，新 Google 地图 200 且 431 个唯一地址，共享地图 200。PR #208 CI 成功。后续按首次新版抓取观察收录与搜索效果。

最终核验记录见[草稿 PR #209](https://github.com/forfreek/tgbox/pull/209)，仅文档。清理版 main CI 50572790059 成功。
