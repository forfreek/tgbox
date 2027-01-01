# 收录与内容质量项目记忆

2026-12-27 纯文档合并核对。已核对主线和各分支的记录，保留原始验收证据。冲突标记、文档链接及 git diff --check 检查通过，无运行代码变更。文中的草稿状态为当时快照。本批涉及 [#243](https://github.com/forfreek/tgbox/pull/243)（原提交 589b9e8）、[#244](https://github.com/forfreek/tgbox/pull/244)（原提交 38ee312）、[#245](https://github.com/forfreek/tgbox/pull/245)（原提交 2cfd644）、[#247](https://github.com/forfreek/tgbox/pull/247)（原提交 83add4b）、[#248](https://github.com/forfreek/tgbox/pull/248)（原提交 d82e41a）、[#250](https://github.com/forfreek/tgbox/pull/250)（原提交 b1180c7）、[#252](https://github.com/forfreek/tgbox/pull/252)（原提交 66d7ca1）、[#254](https://github.com/forfreek/tgbox/pull/254)（原提交 147abbf）。

2026-12-26 PR #253已按用户“部署”授权合并，main源码6cc958c66a5f25773fc15c72b0cffb0780c66c9d；PR CI51954638620与main CI51956194455均成功，Web51956194355成功，Worker版本751d3049-f744-4b71-986a-5f0d559b35b0。三语首页、随机页与指南页共9项生产标准HTTP/HTML核验全部通过：相关入口改名、旧文案无残留、标题/再选按钮/加载提示、自canonical及随机页Google noindex正常。发布记录草稿[PR #254](https://github.com/forfreek/tgbox/pull/254)，分支codex/tgsearch-random-label-release，工作树C:/Users/123/.codex/worktrees/tgsearch-random-label/tgbox。

2026-12-26 全站随机入口改名：简体“随便看看”、繁体“隨便看看”、英文“Take a look”，覆盖共用导航/页脚/指南后续入口及随机页标题，配套简介、按钮与加载提示同步调整。工作树C:/Users/123/.codex/worktrees/tgsearch-random-label/tgbox，分支codex/tgsearch-random-label，草稿[PR #253](https://github.com/forfreek/tgbox/pull/253)。121项实际构建检查通过，Web类型检查0错误、0警告、2条既有hint；4个修改源码文件Biome通过，git diff --check通过。未合并部署。见[改名记录](RANDOM-LABEL.md)。

2026-12-26 PR #251已按用户“推送部署”授权合并，main源码2e36a7ffea7f0dea0e0bd6ba57548b0552d0b69c；PR CI51952638445成功，Web51952825664成功，Worker版本c7060443-944f-4e2f-9b2c-e2ce1b1b6251。11项标准HTTP检查全部通过：三语首页/指南列表入口、三语文章正文/唯一H1/Article结构化数据/自canonical/hreflang/无noindex及Google与指南地图保留新三语URL。发布记录草稿[PR #252](https://github.com/forfreek/tgbox/pull/252)，分支codex/tgsearch-listing-quality-release，工作树C:/Users/123/.codex/worktrees/tgsearch-listing-quality/tgbox。

2026-12-26 新增收录数量说明指南：按站主提供的简体、繁体及英文定稿新增why-fewer-listings，三语首页指南区增加入口，保留快搜优先；正文仅整理标题层级与空行，英文末句按中文原意修正增长与质量关系。工作树C:/Users/123/.codex/worktrees/tgsearch-listing-quality/tgbox，分支codex/tgsearch-listing-quality，草稿[PR #251](https://github.com/forfreek/tgbox/pull/251)。121项构建检查、Web类型检查和修改文件Biome通过；未合并部署。详见[交付记录](LISTING-QUALITY-GUIDE.md)。

2026-12-26 PR #249已按用户确认合并至main，源码ecafd4690a5f6d5f21cd56f7ea06ea844ba0f4d2；PR CI 51944641528成功，Web发布51945141333成功。8项标准HTTP核验全部通过：三语首页新文案生效，三语收录规则页200、自canonical、无noindex、无本站adsbygoogle加载地址且保留AdSense验证元数据；Google与指南地图200且保留三语规则页。用户确认防诈骗指南来自亲身经历、已仔细审阅，取消来源核查待办并保留定稿。发布记录草稿[PR #250](https://github.com/forfreek/tgbox/pull/250)，分支codex/tgsearch-ad-policy-release，工作树C:/Users/123/.codex/worktrees/tgsearch-ad-policy-copy/tgbox。

2026-12-26 广告候选与首页文案：三语收录规则页退出本站广告候选，仍保留正文、索引、canonical和地图；首页三语改为说明目录用途、维护与问题反馈，不保证资源质量或持续可用性。独立工作树 C:/Users/123/.codex/worktrees/tgsearch-ad-policy-copy/tgbox，分支 codex/tgsearch-ad-policy-copy，草稿 [PR #249](https://github.com/forfreek/tgbox/pull/249)。147项广告资格/构建检查、11个类型检查任务及修改文件检查通过；全仓pnpm check受Windows CRLF格式阻塞。未合并、未部署。详见 [交付记录](AD-POLICY-COPY.md)。

2026-12-26 语言识别修复#246已按授权合并发布，main cab7a4a；PR CI51939149341、main CI51939797602、自动Web51939797558及Bot runtime51939801824均成功。Bot版本257cfe47-6f52-4808-afe2-7a2447f5651d。发布后只读观察Rose字段/网页标签尚未更新，待正常刷新后验证；不直接改库、强制刷新或处理反馈。记录分支codex/tgsearch-language-release-record，工作树C:/Users/123/.codex/worktrees/tgsearch-language-evidence/tgbox。 见[发布](LANGUAGE-RELEASE.md)。

2026-12-26 首页/广告候选内容核查：20项标准URL有明确响应；收录规则三语仍有广告候选，建议仅排除其广告资格；首页简中过强质量/可用性承诺需收敛；防诈骗指南部分具体陈述需补对应来源。中文教程help/guides重复怀疑已排除，不新增无必要文章。不改正文或配置，仅问题清单。树C:/Users/123/.codex/worktrees/tgsearch-ad-content-audit/tgbox，分支codex/tgsearch-ad-content-audit。 见[核查](AD-CONTENT-AUDIT.md)。

2026-12-26 反馈原意/语言复核：待办说明为不同目标的邀请链接、缺少故障描述，未打开或结案，私有说明不写入PR。Rose标签是抓取文本推断而非支持语言；公开长混合标识可复现英文误判fr。识别临时文本过滤长度32以上的混合字母数字标识，原始正文不变，四项回归修复前三失败，修复后Telegram模块115项/类型/Biome通过。未改生产数据、未部署Bot或Web。树C:/Users/123/.codex/worktrees/tgsearch-language-evidence/tgbox，分支codex/tgsearch-language-evidence。 见[复核](LANGUAGE-EVIDENCE.md)。

2026-12-25 发布收尾已完成：#241及仅测试修正/回执的#242均已合并，最终main8613c4647834d4607ceac75805a1ed8803bca02e；Web部署[51790196885](https://github.com/forfreek/tgbox/actions/runs/51790196885)成功，Worker版本c2b40881-572c-4df0-ade6-9d49344c3712。最终main CI51790196850及#242 head CI51790191705成功，旧#241失败已由测试断言修正解决。最终部署后再次23项HTTP核验全通过：三语9个旧文章404、三语首页/指南列表/频道目录/频道详情及两份地图无旧slug残留。未重复本地全套测试，未操作GSC。独立发布记录分支codex/remove-three-guides-release-record，工作树C:/Users/123/.codex/worktrees/tgsearch-remove-three-guides/tgbox；本节点仅文档，生产删除已完成。下方CI待核验和未发布均为历史快照。

2026-12-26 按最新main8613c46复核现行内容：旧比较文已被快搜专文替换，三篇旧指南已删除，旧审查对海搜/Argo评价的整改建议不再适用。现行快搜三语15行数据及合计一致，9项正式文章HTTP检查通过；不改正文、不恢复旧文。下一有界公开资源/反馈风险抽审，CMP/地区待办保留，未部署复审。恢复树C:/Users/123/.codex/worktrees/tgsearch-current-content-check/tgbox，分支codex/tgsearch-current-content-check。 见[现行复核](CURRENT-CONTENT-CHECK.md)。

2026-12-26 首批公开资源/反馈只读抽审：六组本站与Telegram资料页可访问，生产反馈仍有待复核项，不能仅凭200/active结案；Rose语言标签与当前简介存在需核对差异。未发消息、未处理反馈或下架。稳定ID及范围见RESOURCE-RISK-SAMPLE.md；不公开反馈者信息/内部待办与用户名关联，不宣称全站安全。树C:/Users/123/.codex/worktrees/tgsearch-resource-risk-sample/tgbox，分支codex/tgsearch-resource-risk-sample，仅文档。 见[抽审](RESOURCE-RISK-SAMPLE.md)。

2026-12-25 三篇指南删除已按授权发布：#241普通合并main，源码5734a209a187e0c469f090bad6dfe9cd6d1b8e93，Web部署51789310304成功，Worker版本8f745508-de82-4175-89cc-b119536d2f5f。23项标准URL正式HTTP核验全部通过（9个三语旧文章404、三语首页/指南列表/频道目录/频道详情无旧slug残留、Google与指南地图无旧slug）。原PR CI51789108118发现1条测试断言错误：扩展删除检查时误将频道目录/详情也加入防诈骗文章正向推荐断言；本次仅删除这2项错误测试目标，保留删除检查覆盖，无运行源码修改。发布记录与测试修正分支codex/remove-three-guides-release，工作树C:/Users/123/.codex/worktrees/tgsearch-remove-three-guides/tgbox，[PR #242](https://github.com/forfreek/tgbox/pull/242)；修正CI待核验。原先“未发布”为历史，本轮未操作GSC或新增资源。

2026-12-25 按站主截图移除三篇文章：`find-telegram-channels`、`channels-groups-bots`、`grow-a-telegram-channel`。删除简体/英文各三稿及繁体独立一稿，共7个源文件；其余繁体原由简体回退生成，因此三语共9条文章路径均不再生成。移除英文首页回退推荐、频道目录推荐、频道详情推荐与三语对应文案；列表、语言关系及两类地图按现有内容集合自动收敛。保留其他指南、频道目录、排行榜和资源条目。独立工作树 C:/Users/123/.codex/worktrees/tgsearch-remove-three-guides/tgbox，分支 `codex/remove-three-guides`，草稿[PR #241](https://github.com/forfreek/tgbox/pull/241)。按用户“无需复杂测试”要求，仅执行源码删除/残留引用断言、4文件TypeScript语法检查、3文件Biome格式化及git diff --check，均通过；已同步旧构建测试的路径、列表、JSON-LD和地图断言，并将既有删除回归扩为四个slug。未运行完整构建、测试套件或浏览器验收，未合并部署，未操作GSC；线上生效及旧URL实际404待授权发布后核验。

2026-12-23 PR #236 合并收尾：同步main 331b521，解决纯文档并行冲突，保留主线最新记录及本PR历史验证/待办；无运行源码差异，不重复功能测试。以下按记录日期区分历史快照，最终合并状态以GitHub为准。


2026-12-23 PR #233 合并收尾：同步main 7a9255b，解决纯文档并行冲突，保留主线最新记录及本PR历史验证/待办；无运行源码差异，不重复功能测试。以下按记录日期区分历史快照，最终合并状态以GitHub为准。


2026-12-23 PR #230 合并收尾：同步main 598cde1，解决纯文档并行冲突，保留主线最新记录及本PR历史验证/待办；无运行源码差异，不重复功能测试。以下按记录日期区分历史快照，最终合并状态以GitHub为准。


2026-12-23 PR #229 合并收尾：同步main 4760a8a，解决纯文档并行冲突，保留主线最新记录及本PR历史验证/待办；无运行源码差异，不重复功能测试。以下按记录日期区分历史快照，最终合并状态以GitHub为准。


2026-12-23 PR #227 合并收尾：同步main 5a12bea，解决纯文档并行冲突，保留主线最新记录及本PR历史验证/待办；无运行源码差异，不重复功能测试。以下按记录日期区分历史快照，最终合并状态以GitHub为准。


2026-12-23 按站主截图补齐快搜基础表格“机器人名称”和“主机器人 @kuai”的站内详情链接，简繁英均本地化至/detail/kuai/。分支codex/kuai-table-links，沿用工作树tgsearch-remove-ai-guide/tgbox；仅Markdown文字链接，按最新要求不跑测试、不等待CI，只核对diff。合并后手动触发现有Web发布（Markdown变更被push部署过滤）。[PR #237](https://github.com/forfreek/tgbox/pull/237)。

## 2026-12-30 快搜评测「极搜没了用什么？」

发布记录见[草稿 PR #264](https://github.com/forfreek/tgbox/pull/264)，仅更新文档。[PR #263](https://github.com/forfreek/tgbox/pull/263) 的纯 Markdown 合并按 `.github/workflows/build-deploy.yml` 中的 `paths-ignore` 不会触发 push 发布。授权后手动触发[现有 Web 工作流](https://github.com/forfreek/tgbox/actions/runs/52765912236)，目标提交 `4f0c733`，发布成功。逐一读取三语正式 URL，核对状态码、两套目录锚点、正文与本地构建一致，保留原 H1、title、自 canonical 和语言互链，描述及 Article 修改日期已更新，无 noindex。核验脚本在发布工作树 `.scratch/kuai/verify-release.ps1`，本地证据未提交。验证限于 HTTP 和 HTML，未测 Google 抓取或点击变化。英文首次连接重置，标准地址重试成功。繁体描述和 Article 按 `packages/hant/src/index.ts` 的 `toHant` 将「廣告占比」转为「廣告佔比」，以该转换复核一致。原生正文与摘要未变。

[草稿 PR #263](https://github.com/forfreek/tgbox/pull/263)。站主提供 GSC 查询及停服背景，未推测原因。`apps/web/src/content/guides/{zh,zh-hant,en}/telegram-kuai-search-review.md` 原第四节是本次依据。英语学习、Photography、Python 前十条分别有 7、8、5 条直接相关，Programming 前八条为博彩推广。用选词和筛选建议解释差别。收录类型丰富不能推出索引总量或与极搜收录一致。未重新测试机器人。FAQ 沿用正文 H3，不加 schema。更新 `updatedAt`，保留 `publishedAt`、原摘要和 12 月 23 日测试日期。

`pnpm --filter @tgbox/web exec vitest run test/build.test.ts src/lib/hant.test.ts --no-file-parallelism` 通过 133 项。线上原页三语 HTTP 200，去掉两处新增内容后，本地 article 内部 HTML 与原页逐字一致。统一测试域名后对照唯一 H1、title、canonical、4 个 hreflang、摘要及 Article，确认描述与修改时间同步。Edge 1440×900 和 390×900 下三语均无横向溢出，12 次新增目录跳转通过。英文桌面长目录需向下滚动，未改布局。浏览器本地验证屏蔽站外请求，未测第三方服务、发布后表现或 GSC 数据。

2026-12-23 快搜三语评测发布完成：#234与摘要修补#235均已按授权普通合并，最终源码529c7f263f3e5e0a479dc6620061ff7af4ddb46c。Web部署51223811092成功（UTC02:02:41，Worker版本90dd54fa-9b36-495b-9dc6-da9a9baf1ab3），补丁PR CI51223503191成功，main CI51223810947最终成功。标准URL22项线上核验全部通过，含三语SEO标题/描述/摘要原文、正文仅站内链接、快搜详情本地化链接、15组测试数据、规范地址/语言互链、五类替换入口、旧比较文章三语404和Google地图。简体SEO标题为“Telegram 快搜（@kuai）使用指南与真实评测：15组关键词实测”，描述和摘要独立配置。发布记录分支codex/tgsearch-kuai-release-record，记录[草稿PR #236](https://github.com/forfreek/tgbox/pull/236)，工作树沿用 C:/Users/123/.codex/worktrees/tgsearch-remove-ai-guide/tgbox。下方未部署及首次失败记录为历史。

2026-12-23 #234已按授权合并发布，源码d880f93，部署51222134358成功。线上22项核验仅繁体文章/列表摘要原文比较2项发现“占比”被OpenCC变为“佔比”，其余20项通过。现补原生繁体指南摘要保留标记及定向回归；简体SEO标题/描述/摘要均已确认。分支codex/tgsearch-kuai-release；补丁131项测试通过（完整构建120+繁体11，165.66秒），Web类型零错误警告/2项既有提示，diff通过；补丁待发布。

2026-12-23 按站主供稿新增快搜三语独立评测 telegram-kuai-search-review，删除旧比较文章 telegram-search-bots-review 三语正文并替换首页、机器人目录、搜索分类和搜索机器人详情入口。快搜链接改为对应语言/detail/kuai/，TGSearch首页链接本地化；删除公告频道、交流群字段及外部公告链接，不将公告冒充站内来源。保留测试表格、样本边界及结论。繁体/英文SEO标题、Meta Description、文章摘要按站主原文配置；新增可选summary供文章页和列表使用，其他文章仍回退description。沿用工作树 C:/Users/123/.codex/worktrees/tgsearch-remove-ai-guide/tgbox，分支codex/tgsearch-kuai-guide，独立[草稿PR #234](https://github.com/forfreek/tgbox/pull/234)，未合并部署。完整构建120项通过（167.29秒），Web类型383文件零错误警告、2项既有提示，三语站外URL/公告字段检查及diff检查通过。详见[快搜评测替换](KUAI-GUIDE.md)。

2026-12-22 防诈骗指南已按站主授权上线：#231、#232按顺序普通合并main，最终源码6e6a801be7ef52d4b6d478e7d816986fbd37caa9，Web部署51028551937成功（UTC 10:04:32，Worker版本4ccc77c3-2682-4307-bd27-66f3b2a93d1f），main CI51028551894及PR CI51028279877成功。22项正式HTTP检查全部通过：三语文章、首页/指南列表/群目录/AI分类/AI群详情入口及Google地图正常；旧三语AI指南404，新文章无末尾社区邀请段。发布记录分支codex/tgsearch-scam-release，工作树 C:/Users/123/.codex/worktrees/tgsearch-remove-ai-guide/tgbox，记录[草稿PR #233](https://github.com/forfreek/tgbox/pull/233)。下方未合并部署表述保留为历史。

2026-12-22 新增站主提供的三语 Telegram 防诈骗指南，slug telegram-scam-prevention，仅删除各稿末尾邀请社区分享的一段；原H1交由页面标题渲染，补充元数据和可点击来源链接，其余正文已逐字比对。替换原 AI 指南首页、群目录、AI分类及AI群详情入口，简繁英独立文案。沿用工作树 C:/Users/123/.codex/worktrees/tgsearch-remove-ai-guide/tgbox，新分支 codex/tgsearch-scam-guide，依赖删除节点草稿PR #231/1568d9d，独立[草稿PR #232](https://github.com/forfreek/tgbox/pull/232)；未合并部署。完整构建120项通过（167.43秒），Web类型383文件零错误警告、2项既有提示，三语正文逐字比对及diff检查通过。详见[防诈骗指南](SCAM-GUIDE.md)。

2026-12-22 按站主要求删除缺乏实质内容的 AI 交流群选择指南：简体、繁体、英文正文及首页、群目录、AI分类和详情入口一并移除，指南列表与地图随内容集合自动移除；资源条目保留。工作树 C:/Users/123/.codex/worktrees/tgsearch-remove-ai-guide/tgbox，分支 codex/tgsearch-remove-ai-guide，独立[草稿PR #231](https://github.com/forfreek/tgbox/pull/231)，未合并部署。完整构建回归119项通过（122.69秒）；Web类型383文件零错误警告、2项既有提示，diff检查通过。首轮118通过、1条旧繁体入口断言失败，已修正并整轮重跑通过。

2026-12-21 你搜文章删除已按授权发布：PR #228合入main，源码2ed6d88，Web部署50729425430成功，Worker版本e3f385ec-ce06-4657-82f6-b0e4a0e5c6bf。失败CI50728218513是旧head24eff2f的旧断言，修复head03fc509的CI50728686401成功。本地119项通过；正式三语文章及三语指南列表6项HTTP检查通过，含全文/SEO/FAQ结构化数据无你搜/nisou及原11.00%，其余数据、规范地址和语言入口保留。原用户修改保留，未动资源条目或Google后台。最新main CI仍后台运行，不等它继续。记录分支codex/tgsearch-nisou-removal-release，树C:/Users/123/.codex/worktrees/tgsearch-remove-nisou/tgbox；旧未部署段落为历史。

2026-12-21 复审前内容核查完成首轮：4篇核心指南三语12项线上检查通过，确认已有实测/样本/官方文档解读增量。搜索比较中的综合评价、海搜治理及Argo审核因果来自站主补充，需补出处或确认限定表述，未擅改手稿。全目录/投诉风险未作全量审查，现有举报功能不重复建设；CMP/真实地区待办保留，尚不申请复审。仅文档，分支codex/tgsearch-review-readiness，树C:/Users/123/.codex/worktrees/tgsearch-review-readiness/tgbox。 见[核查](REVIEW-READINESS.md)。

2026-12-21 按站主要求从搜索机器人比较文章移除你搜（Nisou），三语同步删除介绍段、开头推荐、FAQ推荐、数据行及关键词，标题改为快搜/海搜/Argo；四工具表述、跨段指代与更新日期同步。保留其他工具原始数据、既有slug及三语路径；不下架资源条目，不删除原始测试历史。本节点分支codex/tgsearch-remove-nisou，树 C:/Users/123/.codex/worktrees/tgsearch-remove-nisou/tgbox；构建验证结果另记，未部署。

2026-12-21 CMP后续复核：站主明确无真实EEA/英国/瑞士出口，选择保留地区待验证。当前独立引导的探测请求未找到可保证关闭的官方接口，消息抑制实验无效不重试；保留CMP及统计覆盖，不更换供应商或减少采集页面。严格零探测与真实地区返回/撤回仍未完成。见[CMP后续](CMP-FOLLOWUP.md)。本节点仅文档，分支codex/tgsearch-cmp-followup，工作树tgsearch-consent-release/tgbox，未部署或申请复审。

2026-12-21 最终发布记录 [PR #226](https://github.com/forfreek/tgbox/pull/226)，分支codex/tgsearch-consent-release-record，工作树 C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox。#225生产源码ae8d02c已部署成功；160项本地、23项HTTP和三语12流程状态通过。CMP广告拦截检测的间歇脚本请求及真实EEA补验仍保留，A3不整体完成，未提交AdSense复审。

2026-12-21（Asia/Shanghai，核验窗口UTC 12月20日21:56起）：Google同意控制已正式发布。#225补丁合入main为ae8d02ca2ec7962df38fb25a4237ed21c708c4b6，Web部署50684824175成功，Worker版本6b8953dc-8071-405d-bc92-b2ff1fdbeda8；PR与main CI均成功。最终160项本地、23项线上HTTP及三语12个同意流程状态通过；5个普通地域/排除页的本站广告资格符合，但CMP广告拦截检测偶尔加载广告脚本，不能宣称排除页零供应商请求。CMP受控故障时保持拒绝且搜索可打开。后台三项自动采集关闭/GTM版本2已核验。非EEA官方预览不等于真实EEA/跨访问保存验证，A3主体工程已发布，探测请求和地区补验仍待，A3不整体完成，未提交AdSense复审。恢复树 C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox，最终记录分支codex/tgsearch-consent-release-record。下方“补丁发布中”及旧未部署段落为历史。 见[发布记录](CONSENT-RELEASE.md)。

2026-12-21（Asia/Shanghai）后台网站搜索、表单互动及用户提供数据已由站主关闭，GTM版本2发布已只读核验。#220/#221/#223/#224按序合入main，84b49dd部署50682886290及CI成功。真实SDK预览发现地区3早于弹窗的时序问题，补丁对显式GDPR预览禁用3放行、弹窗可见期间阻断迟到回调；普通非适用地区规则保留。160项/类型通过，真实SDK预检初始拒绝与同意通过。补丁正式发布及最终线上验收仍进行中，A3暂不整体完成。恢复 C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox、codex/tgsearch-consent-release。以下旧未发布/后台待办按日期保留。 见[发布记录](CONSENT-RELEASE.md)。

2026-12-20 网站端Google同意门禁已交付[草稿PR #224](https://github.com/forfreek/tgbox/pull/224)，实现3950cb0，依赖#223/870c042。恢复 C:/Users/123/.codex/worktrees/tgsearch-consent-gate/tgbox、codex/tgsearch-consent-gate，读该树docs/search-quality/CONSENT-GATE.md、STATE.md、MEMORY.md。158项、Web类型及最终本地Edge8场景通过；默认拒绝、按用途加载、撤回停用并刷新，保留A1广告资格。未合并部署，不等待CI；Google后台自动采集与实际发布核验仍待，A3未整体完成。

2026-12-20 A3网站端同意门禁已实现，树C:/Users/123/.codex/worktrees/tgsearch-consent-gate/tgbox、codex/tgsearch-consent-gate，依赖#223/870c042。默认四项拒绝，独立CMP，按用途加载GTM/合格广告，未知/拒绝/未配置关闭，撤回停用GA并刷新一次；默认页面/来源去参数。最终158项、Web类型383文件零错误警告/2旧提示、本地Edge8场景通过。见[门禁](CONSENT-GATE.md)。未改Google后台/生产资源或部署；后台自动采集、真实发布验证仍待，A3未整体完成。

2026-12-20 Consent Mode双向映射复测交付[草稿PR #223](https://github.com/forfreek/tgbox/pull/223)，依赖父分支d4483b4（#222已合入该父分支，尚非main发布）。恢复 C:/Users/123/.codex/worktrees/tgsearch-consent-retest/tgbox、codex/tgsearch-consent-retest，读docs/search-quality/ANALYTICS-PRIVACY.md与STATE.md；同意四项GRANTED、撤回/不同意四项DENIED。网站默认状态与GTM自动采集仍待办，A3整体未完，未部署。原始证据在前核验树tgsearch-analytics-privacy/tgbox的.scratch/a3/cmp2-*。

2026-12-20 20:37–20:41 UTC，站主设置后独立Edge复测：Consent Mode同意四项GRANTED、重新选择不同意后四项DENIED，Google标签update同步true→false，映射已生效。首次CMP脚本ORB失败后正常重载恢复，异常保留；初始未选择阶段仍有GA4 Cookie/请求，默认状态/加载顺序与自动采集控制尚待处理，A3未整体完成。继续#222，源码/生产配置未改，详见[最新复测](ANALYTICS-PRIVACY.md)。

2026-12-20站主已配置CMP，本轮独立Edge实测弹窗/同意/拒绝/页脚重新选择撤回均有真实TCF状态证据；Google自动注入撤回入口，不另加重复按钮。但正式Consent Mode四项仍为NOT_CONFIGURED，且全新预览未选择即有GA4 page_view及_ga Cookie。需站主核对AdSense广告/数据分析用途同意模式，再复测网站默认状态与GTM联动；A3未完成，未修改Google后台、源码、资源或部署。证据见[最新核验](ANALYTICS-PRIVACY.md)，继续现有#222。

2026-12-20 A3站内修订已提交[草稿PR #222](https://github.com/forfreek/tgbox/pull/222)，实现c544b6e，依赖#221/fa691ae。恢复 C:/Users/123/.codex/worktrees/tgsearch-analytics-privacy/tgbox、codex/tgsearch-analytics-privacy，读该树docs/search-quality/ANALYTICS-PRIVACY.md、STATE.md、MEMORY.md。三语独立隐私与关于页说明，129项构建/繁体、8项共享回归、Web类型及6份产物核验通过；Google配置、CMP与同意四路径仍待授权验证，A3整体未完成，未合并部署、不等待CI。

## 2026-12-20 · A3 披露与采集边界

- 依赖#221/fa691ae，新增ui-privacy三语独立稿；PrivacyPage/AboutPage修正Google已接入、独立搜索台账、反馈及小程序存储。旧inline不留统计表述与源码不符；Bot开启时记录规范化词和派生身份。搜索台账不存明文IP/TelegramID不等于完全匿名，也不代表基础设施不处理IP。见[ANALYTICS-PRIVACY](ANALYTICS-PRIVACY.md)。
- 公开GTM快照包含站内搜索参数、表单测量及自动邮箱/电话/地址用户数据能力；只是配置证据，未捕获实际敏感数据发送。用户不确定AdSense CMP配置，未改Google生产配置。拒绝/同意/撤回均未真实验收，A3整体未完成，不以文案或disabled单测代替。
- 129项实际构建/繁体、8项共享统计、Web类型380文件零错误警告/2旧提示，6份三语HTML及目标Biome通过。未新增事件、无运行时配置改动、未部署，私有证据在该树.scratch/a3。Google后续配置及回退范围在A3文档，账号级选项涉及其他站点须先确认范围。
- 原GA4的20,282为活跃用户报表值，不能减去某天约7,000得去重真人；峰值沿站主归因，其余仍未确定。保持原附件，未新增重复采集或用合成词污染公开热搜。

2026-12-20 A2已提交[草稿PR #221](https://github.com/forfreek/tgbox/pull/221)，实现6353dbd，依赖#220/e294347。恢复 C:/Users/123/.codex/worktrees/tgsearch-feedback-review/tgbox、codex/tgsearch-feedback-review，读该树docs/search-quality/FEEDBACK-REVIEW.md、STATE.md、MEMORY.md。推广/横幅按站主已处理，仅保留一个公告；剩余反馈63项单元/集成、15项Edge和4项生产只读检查通过。仅文档，未改公告或部署，未发送真实反馈/通知，不等待CI，下一A3。

## 2026-12-20 · A2 按最新确认收尾

- 站主明确推广与首页横幅已处理，仅保留一个公告；此确认覆盖旧计划的“待重建/再查推广”工作，不重复关闭或调查开关，不删除公告。
- 复用详情ReportEntry、“其他问题”和页脚机器人/邮箱链路，管理员处理记录不会自动下架。本轮25项Core、31项Web接口、7项客户端/加载器、15项本地Edge交互通过，见[FEEDBACK-REVIEW](FEEDBACK-REVIEW.md)。本记录树依赖#220/e294347，apps/packages无差异，测试在已安装依赖的父树执行。
- 2026-12-20T14:43:24–14:43:34Z三语kuai详情与公开配置GET均200，按钮/邮箱存在；反馈enabled=true、turnstileEnabled=false、no-store，不沿用旧开启快照。生产只读，本地provider/API模拟，未发真实报告或通知，不改配额/公告/资源/部署。
- A2剩余反馈复核完成；全面推广内容审计、真实供应商令牌或生产提交不冒充本轮结果。下一A3检查既有统计与披露，不重复异常峰值溯源或Cloudflare防护设置。

2026-12-20 C8已提交[草稿PR #220](https://github.com/forfreek/tgbox/pull/220)，实现7942ab6，base=main7840e92。恢复 C:/Users/123/.codex/worktrees/tgsearch-tag-pagination/tgbox、codex/tgsearch-tag-pagination，读该树docs/search-quality/TAG-PAGINATION.md、STATE.md、MEMORY.md。10对17列表21页集合及三语21项边界通过，保留原URL/索引/内链；6项新工具、11项基线与6项分页回归通过。未合并部署，不等待CI，下一A2；GSC重抓仍待观察，原树用户修改保留。

2026-12-20 C8最终线上结果：主集合21页及三语21项边界全部通过；正常分页自指canonical且入图，薄标签/latest为noindex，越界与/1/返回404，响应头无额外索引排除。Google地图440，未改变生产规则。


## 2026-12-20 · C8 集合与分页决策

- 首批10对按同名或近义主题选定，不冒充全站最高重合；以公开article[data-entry-card]收集全部分页，17列表21页无跨页重复。交集/并集3.70%–34.62%，独有资源与限定类型不同，保留URL/索引/内链；没有真实等价替代不做永久跳转。见[TAG-PAGINATION](TAG-PAGINATION.md)和[配置](LISTING-PAIRS.json)。
- 工具scripts/listing-overlap.py只读保存的HTML，拒绝截断、缺页及无卡片响应；用户名不区分大小写，报告保留独有清单、逐页meta及原始GSC行，缺失URL保持null。6项新回归接入CI；11项旧基线与6项分页通过，无Web运行时或数据变更。
- 2026-12-19导出中新闻第3页有14展示、iOS群分类3展示、VPN群分类1展示，均0点击；不能由其余未列推断零流量，不能把效果导出冒充重抓/规范地址报告。保留独立分页，不统一canonical到第一页。原始数据保留该树.scratch/c8，公开文档只记汇总。
- 这是技术与集合复核，不证明每条标签标注准确或Google已重抓。后续先A2/A3；C8抓取归因保留观察项，未授权新的生产变更或AdSense复审。


2026-12-20 发布记录 [PR #219](https://github.com/forfreek/tgbox/pull/219)，文档分支 codex/tgsearch-batch-release，恢复树 C:/Users/123/.codex/worktrees/tgsearch-batch-release/tgbox。本批 #210–#217 已合并上线，生产源码 ed2dcff，部署与 main CI 成功；42 项线上检查及 21 个浏览器场景通过。详见该树 docs/search-quality/BATCH-RELEASE.md、STATE.md、MEMORY.md。未提交 AdSense 复审；原工作树用户修改保留。

## 2026-12-20 · 本批发布完成

- 用户授权的8个PR #211–#217及#210已按依赖普通合并，最终源码ed2dcff；发布50634509027/main CI50634508920成功，Worker2121f79d-59cb-4062-9097-53dd715e20db（14:03:24Z）。记录恢复树tgsearch-batch-release/tgbox、codex/tgsearch-batch-release，详见[BATCH-RELEASE](BATCH-RELEASE.md)。
- 42项生产HTTP全部通过，Google地图440、指南地图26，9个新增三语指南地址存在；英文教程缺译回退不入图。Edge21场景6允许页各1脚本/请求/200，15排除场景0脚本/请求，验证meta与ads.txt保留。7宽、繁中键盘及三语无JS正文访问通过，不冒充真实手机、广告填充或获批。
- 发布中并行#218已在main，保留其首页精选逻辑及文档，只处理新增INDEX冲突；原A1脏树使用新隔离分支解决，不覆盖原工作树。最终流水线暂存可信candidate，不手动激活，不改变发布配置、资源、AI配额或防护。仅完成本批部署，没有GSC/复审操作，C8/A2/A3仍未完成。
- 工具页noindex时可合法没有canonical；检查器不能按正文自指规则误判。最初连接超时与该错误预期已记，最终检查全部通过；不把200挑战响应当正常页面。保留原始证据在.scratch/release与output/playwright，仅汇总进入公开文档。

## 2026-12-20 · 用户授权本批部署

- main发布中出现并行#218/428f794，A1首次merge405不是代码问题而是新增INDEX冲突。另同步main并保留双方文档/已有首页精选功能；并行CI50633862686成功，2文件Biome和24项广告资格单测通过。173项完整回归是此前版本，不伪称已重跑并行UI全部端到端；最终正常构建再验完整main。

- 用户明确要求推送部署这部分，授权正常合并已交付A1及内容链并发布Web，不包括AdSense复审、C8/A2/A3或Admin/Bot/云资源/配额调整。内容#211–#217先依次merge，独立A1最后解决一次文档冲突，避免污染父子PR差异。
- 原A1树存在未提交内容，另树tgsearch-ad-release-resolution/tgbox、codex/tgsearch-ad-release-resolution从03aef7f合main82e05ec，INDEX/STATE保留双方，原树不动。预期tree247d8c04与解决态ebd38d14的apps/packages/scripts等值。合并后173项回归（202.31秒）、pnpm check11任务通过，Astro379文件零错误/警告2提示。
- 内容部署50632593286成功，版本92dea7b0-ef05-4d80-966d-d8dddf3c3c22；匿名首页有任务入口，Google地图440及9个新增三语指南地址确认，ads.txt保留。A1最终合并部署仍待完成，不能把内容版本冒充广告资格已生效。完整记录与后续入口见[发布](BATCH-RELEASE.md)。

## 2026-12-20 · C7 普通HTML任务入口

- 按已存在落地页补首页四项任务入口、类型总览相关指南与同用途详情回链，不重复新增分类按钮、文章或摘要。英文中文设置仍无正文，首页第四项指向真实英文找频道文章；禁止链接伪英文跳转页。
- GuideLinks按listGuides(locale)真实slug过滤并复用guidePath，繁中独立词条；详情只频道/AI群/搜索bot/群管bot显示相关指南。新链接区域Pagefind忽略，避免把导读文本重复加入资源全文索引；普通锚点仍供访客与网页搜索抓取。
- 不改排序、推广、精选撤销、分类返回、报告、索引资格或生产数据，不增加浏览器脚本或运行时D1/R2查询。测试入口及范围见[C7](GUIDE-LINKS.md)，两跳可达按构建实际锚点遍历。
- 树tgsearch-guide-links/tgbox，codex/tgsearch-guide-links，父#216/66b7425交付前仍open draft。繁中/构建128项通过（135.95秒），pnpm check11项成功、Astro377文件零错误/警告2条提示，diff及407个文档链接通过。24页/168视口无溢出，三语首页12个连续键盘停靠点无遮挡，无JS Enter进入三语指南且15个目标访问200。
- 浏览器固定fixture中showAdSlots=true与media.example.org图片占位不证明生产推广状态，未操作线上配置；桌面模拟不冒充真实手机。无新增资料事实/账号操作。[草稿PR #217](https://github.com/forfreek/tgbox/pull/217)已推送，实现55424f0，base=#216/66b7425；A1预检仍仅INDEX/STATE历史文档冲突，无页面源码冲突。未部署、不等待CI；下一C8，A2/A3仍未交付。

## 2026-12-20 · 合并预演与平板修补

- [草稿PR #216](https://github.com/forfreek/tgbox/pull/216)，实现c99d49f/2bc9e87，base=#215/cf80e4f，已提交推送未合并部署。独立树与最终A1合并产物的web/src及test源码等值，复现tree 28aad562与已测ceee94f9源码无差异；本树399个文档链接无缺失（合并态402个）。下方待创建是实现提交时历史。

- 发布前应同时核A1 #210与内容链#211–#215。当前六个head CI均成功，但平行A1合入后INDEX/STATE会冲突；保留双方记录，页面代码自动合并。临时合入验证后撤销，不将A1重复纳入新修补PR。来源与tree入口见[PREFLIGHT](PREFLIGHT.md)。
- 实际浏览器发现md断点桌面导航挤压768右侧控制，英文约94–98px溢出；导航/grid与底栏/页脚留白/返回顶部改同一lg断点，搜索在1024–1279保持图标，1280以上保留文本。复验须含1024/1279/1280，不能只修原宽度。
- 中文加粗标点与后接汉字使Markdown标记被显示成普通文本，调整句号位置并断言strong实际生成。main设tabindex=-1供跳到正文转焦点，仍不占正常Tab顺序。
- 修补后172项单元/构建再过（124.70秒），最终导航间距微调另做实际构建和浏览器189视口全通过；最终pnpm check11项成功，Astro377文件零错误/警告、2条既有提示，合并态402个文档相对链接通过。最终合并tree ceee94f9982d9351501899ced06d58b551dc2eb4；15允许页各1脚本/请求/200、12排除页0脚本/请求，12正文无JS可读且跳正文焦点进入main。
- 没有Skydive，已告知改Playwright CLI独立Edge；fixture模拟视口/脚本加载不代表真实设备、生产Worker跳转、广告填充或获批。滚动显现动画的整页截图应先滚动，不把尚未显现的截图空白当作正文丢失。补充Astro输出须在web应用内以解析pnpm依赖；根output下失败不改依赖规避。
- 当前修补PR依赖#215，不含A1源码（临时合并已撤销），草稿待创建，不等待CI、未合并部署。C7/C8/A2/A3仍未完成，后续独立交付。

## 2026-12-20 · C5跳过与C6原文修订

- 已提交[草稿PR #215](https://github.com/forfreek/tgbox/pull/215)，实现c81aac4，base=#214/066d660，按#211→#212→#213→#214→#215顺序处理；下方PR待创建是实现提交时历史，现已推送，未合并部署。

- 用户明确中文设置指南已存在，C5跳过重复新增；没有修改或交付该树，也不等同恢复语言/安装失败/实机验证已通过。下一步C6只更新原找频道指南，不另写同主题文章或覆盖既有条目摘要。
- Telegram Tips20条目录消息跨2026-03-07到10-16，不是当前完整更新记录。Cocoon已有编辑简介而非全页无简介；消息提及项目站，项目站反向链接cocoon。缺正文、缺增长值与质量差/零增长分开；776.1%为历史累计样本阅读除当前订阅的目录比值，不是独立读者比例。证据和复算见[C6](CHANNEL-GUIDE.md)。
- 简英增量修订、原发布日保持、更新日2026-12-20；繁中独立台湾用词语序，使用既有原生locale机制。分类、排行、回报入口均复用，不更改算法、索引资格、DTO、配额或云资源。
- C6工作树tgsearch-channel-guide/tgbox，codex/tgsearch-channel-guide，父C4 #214/066d660实时核对为未合并草稿。繁中/完整构建127项通过（138.13秒），Astro375文件零错误/警告、2条既有提示，目标Biome/diff及391个文档链接检查通过。没有真实手机视觉或频道操作验收，草稿PR待创建，未部署、不等待CI。内容节点C1–C6本轮完成（C5跳过重复新增），下一步合并发布前核对及上线观察，生产仍需明确授权。

## 2026-12-20 · C4 独立使用指南

- 已创建[草稿PR #214](https://github.com/forfreek/tgbox/pull/214)，实现93a6f28，base=#213/89f0764；按父节点顺序合并。以下PR待创建为实现提交时历史，现已推送未合并/部署。

- 用户提醒摘要已编辑，先核公开Rose/Shieldy详情，不覆盖已有摘要。新增指南，主要增量为权限含义、配置前提、重复入群的误判及停用检查。机器人链接站内，外链只作官方出处。
- 无授权测试群，过去搜索查询授权不含建群、发群消息或授予管理权。采用PLAN文档对照分支，不冒充最低权限、拦截率或误拦实测。Rose全部权限建议须保留，平台权限映射不等于具体机器人最低可用配置。
- 三份独立zh/zh-hant/en源与group-admin默认第一页入口；繁中采用台湾词汇语序。排序、推广、索引资格、数据模型及云资源不变。fixture新条目为合成数据，不作生产证明，详见[C4](GROUP-ADMIN.md)。
- 工作树tgsearch-group-admin-guide/tgbox，分支codex/tgsearch-group-admin-guide，依赖C3 #213/89f0764。146项单元/构建通过（156.36秒），Astro375文件零错误/警告、2条既有提示，目标Biome/diff通过且保留既有提示，384个项目文档相对链接无缺失。实时核对父PR仍为未合并草稿、远端89f0764。PR待创建，未部署，不等待CI。

## 2026-12-20 · C3 排行可复算展示

- [草稿PR #213](https://github.com/forfreek/tgbox/pull/213)，实现2eda85c，base为codex/tgsearch-ai-group-guide，按#211→#212→#213顺序交付。文档/PR与源码及验证一致，未部署，不等待CI。
- 用户确认C2后授权下一步，独立工作树tgsearch-rank-review/tgbox，codex/tgsearch-rank-review，按交付顺序堆叠#212/09f0c13。新增证据放既有方法展开区，默认排名首屏不下移，无数据不凑示例。
- 共享原有6/27天基线选择，memberGrowth及RankingsData输出不变。每榜按现有顺序选首条同快照/数值一致且可复算项，最多两条，不按推广加权；使用EntryListRow保留推广标记。缺失/负基线/数值或时间不一致跳过，不在此节点改排名算法。
- EntryView没有统计采集时间；内容updatedAt与快照时间均不能冒充它。例子明确历史日期、榜单值及基线距更新时间，旧于名义周期有提示。机器人是月活变化而非新增用户；小基数和突然变化只提示核对，不猜作弊或内容质量。
- 简繁英独立词条，繁中基本排行及新示例使用週成長/基準值/取樣等当地表达。中文改周/月增长及活跃频道，避免机器人涨粉/群组活跃误读。普通HTML与原ItemList、语言关联/地图保持。
- 公开JSON2026-12-20T08:36:36.029Z与公开kuai历史只读复算813,032/15.3%和2,309,506/60.3%一致，历史点距快照11.8和31.8天，证实不宜称精确7/30日区间。源码、来源及验证见[C3](RANK-REVIEW.md)。
- 验证排行/繁中单元+完整构建143项通过（157.40秒），Astro375文件零错误/警告、2条既有提示，目标Biome/diff及372个文档相对链接通过。未进行真实手机/浏览器视觉验收或部署，不等待CI。推广独立、原输出/顺序及三语等式/实际日期均有回归。

## 2026-12-20 · C2 用途选择与来源边界

- [草稿PR #212](https://github.com/forfreek/tgbox/pull/212)，实现5f77568，base为codex/tgsearch-search-bots-review，先合并#211。验证记录与实际源/依赖一致，未部署、不等待CI。
- 用户授权按计划下一步并要求繁英；繁中进一步明确当地语言习惯，故三份正文独立编写。C2依赖C1 #211/1856ac8的原生繁中选稿/保护能力，堆叠独立PR，工作树tgsearch-ai-group-guide/tgbox。
- C2首批三项：CherryHQ组织页明确链接cherrystudioai；OpenClaw公开简介给出技术交流与禁止推广等规则；CLIProxyAPI仅核目录简介/项目用途，未核群官方关联，正文明确区别。未进群或发消息，不把目录语言标签、成员数或可预览当成实际语言/质量/加入成功。
- 三语AI分类首屏链接新指南，latest/其他分类隔离；不改数据、筛选/排序/推广或详情索引。三份真实用户名测试快照使用合成成员/日期，仅验证链接与排序兼容，不能当生产证据。来源、访问失败边界与验证入口见[交付](AI-GROUPS.md)。
- 验证hant单元及构建123项通过（154.26秒），Astro373文件零错误/警告、2条既有提示，目标Biome/diff与文档链接通过。C2三语本地化、索引不重复、分类入口隔离及所有生成内链/地图均覆盖。未做真实手机视觉、群内或生产验收，不等待CI。

## 2026-12-20 · C1 证据与编辑规则

- 用户明确繁体必须本地化，不仅转换字形。本轮为文章独立编写台湾繁中，用搜尋/設定/資訊/關鍵字/演算法等本地表达。内容schema扩至siteLocales，listGuides优先同locale再回退zh，按slug去重；guideLocales识别真实原生或回退正文。原生繁中article标locale，站内href本地化后保护正文，保留真实简体查询字面量。旧文转换兼容不变。C2后续同样独立繁中，依赖此能力堆叠交付。
- 三语新实现hant单元+构建119项通过（188.44秒），Astro373文件零错误/警告、2条既有提示，目标Biome/diff通过。三语数据/索引/互链/地图、原生繁中与原始搜索词保留均有回归；同日期按slug稳定排序。未做真实手机视觉检查或部署，不等待CI。
- 用户确认后要求下一步同时覆盖繁体和英文。C1新增英文源文，保留实际中文查询原词并加释义，不能翻成英文词后仍称原中文测试；六个百分比、两组FAQ、推荐顺序和用户删段均对应。繁中继续现有转换，不建无效独立源。英文分类入口/指南列表启用译文，真实正文清单驱动三语互链/地图；缺译教程回归仍保留。详见[三语交付](LANGUAGES.md)。C2另树另PR，不混进本节点。

- 用户明确要求删正文的快搜验证/海搜不足十条/不补100核算过程说明，结果表保留真实分母与占比。核算解释留项目文档，不把对站主的操作说明放进访客文章。本轮只删这一段，diff检查通过，无测试重跑或部署。

- 用户最终明确要十个词的合并结果及每机器人总体样本准确度，不要单词例子。回读加总60份记录，正文列十词及37/90=41.11%、24/93=25.81%、11/100=11%、9/100=9%、28/100=28%，Argo英文27/86=31.40%另列。准确度仅本轮明确相关/实际抽样数，未知数同时展示，不算无关；快搜验证导致90、海搜不足十条累计93，不能补100或删失败查询。保留手稿顺序与其余内容。
- 汇总比例独立计算与diff检查通过，无新增链接或运行逻辑，纯文字不重复测试/同步，无部署、不等待CI。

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

## 2026-12-20 · A1 广告资格

代码与验证入口见 [交付](ADSENSE.md)。lib/adsense.ts 默认关闭，由 HomePage/GuidePage 明确启用，BaseLayout 对无内容路由和 noindex 强制关闭，验证 meta 独立保留。24 单测、103 构建及12浏览器场景通过，pnpm check通过。AdSense 后台只读核实 ads.txt 已授权，未配置本站自动广告，未改后台。
用户明确允许最多50次公开机器人查询，后续C1使用。CI后台运行，开发不等待，发布仍核验结果。

A1 独立交付 [PR #210](https://github.com/forfreek/tgbox/pull/210)，未部署，CI后台运行。

2026-12-21 删除你搜文章内容交付草稿PR #228：https://github.com/forfreek/tgbox/pull/228 。三语生成HTML含SEO/FAQ结构化数据无残留，更新既有测试后完整构建119项通过（146.90秒）。首次118通过、1条旧数据断言失败，已随用户删除要求更新为移除断言；没有重写其余正文或数据。改动diff检查通过。未合并部署，不等待CI。

2026-12-21 本节点草稿PR #227：https://github.com/forfreek/tgbox/pull/227 。仅文档，真实地区及严格零探测保留待验证。

2026-12-21 发布记录草稿PR #229：https://github.com/forfreek/tgbox/pull/229 。生产变更已由#228发布；本PR仅记录回执与核验。

2026-12-21 首轮复审核查草稿PR #230：https://github.com/forfreek/tgbox/pull/230 。12项正式页面检查、458个文档相对链接及diff检查通过；仅审查记录，无运行时变更。

2026-12-26 首批抽审草稿PR #245：https://github.com/forfreek/tgbox/pull/245 。仅只读数据/公开资料审查，未改变生产状态。

2026-12-26 现行内容证据复核草稿PR #244：https://github.com/forfreek/tgbox/pull/244 。三语表格/合计及9项线上检查通过，仅文档、未改正文或部署。

2026-12-26 反馈原意/语言识别修复草稿PR #246：https://github.com/forfreek/tgbox/pull/246 。115项与类型通过，未部署、未改生产标签或处理反馈。

2026-12-26 首页/广告候选内容核查草稿PR #248：https://github.com/forfreek/tgbox/pull/248 。20项URL核查完成，仅文档；正文及广告配置未改，未部署。

2026-12-26 语言修复发布记录草稿PR #247：https://github.com/forfreek/tgbox/pull/247 。#246及Bot发布已成功，实际标签更新仍待正常刷新验证。

2026-12-26 19:32（Asia/Shanghai）只读跟进：fr是Rose条目原始文本推断为法语的代码，不是站点界面/整页HTML语言被改为法语。生产资料仍保留旧标签；两路抓取退避均未阻塞，刷新进度最近仍推进在其他ID区段，Rose没有部署后的新健康观察记录。五分钟Cron是分批轮询，不是每条每五分钟重算；不以updated_at单独推断抓取历史，不承诺下一tick完成。正常队列仍需轮巡，后续Web构建才会更新静态页，未直接改库、强制刷新或调批次。

## 首页新近收录的展示依据

2026-12-27 基于 `6cc958c`，功能提交 `5c6c086`，独立草稿 [PR #256](https://github.com/forfreek/tgbox/pull/256)。用户要求把截图中的「新近收录」移到排行之前，额外增加 4 行。原桌面每行 4 条共 12 条，因此扩到 28 条。用户随后明确移动端保持原展示逻辑，额外内容点击后再显示，以控制初始负担。

- [HomePage.astro](../../apps/web/src/views/HomePage.astro) 的三语共用区块位于 `HomePromos` 与 `HomeHotColumn` 之间。复用 [latestEntries](../../apps/web/src/lib/home.ts) 和已有快照，按 `listedAt` 降序，同时间按 `username` 升序。无额外列表接口或 D1 读取，独立 `/rank/` 页、收录范围、精选和推广不变。
- 沿用 1／2／4 列断点及前 4 张头像优先加载。小于 `lg` 时默认 12 条，原生按钮在后 16 条之前以 `aria-expanded` 控制展开和收起。宽屏直接显示 28 条。新增卡片随 HTML 输出一次，头像沿用[懒加载](../../apps/web/src/components/Avatar.astro)。禁用脚本时隐藏按钮并显示所有链接。没有额外条目则不生成按钮和脚本。按钮文案见 [ui-home.ts](../../apps/web/src/i18n/ui-home.ts)。
- [构建测试](../../apps/web/test/build.test.ts)和首页单测串行共 125 项通过。复用[本地 Worker 的 36 条样本](../../apps/web/e2e/home-featured-setup.ts)，[浏览器回归](../../apps/web/e2e/home-featured.spec.ts) 1 项通过。命令为 Web 包下 `pnpm exec vitest run src/lib/home.test.ts test/build.test.ts --no-file-parallelism --hookTimeout=300000` 及 `TGBOX_E2E_BROWSER_CHANNEL=msedge` 环境下的 `pnpm exec playwright test --config playwright.home-featured.config.ts --grep "recent listings"`。本机缺少对应 Chromium，使用已安装的 Edge。Web 类型 0 错误、0 警告、2 条既有提示，4 个改动文件 Biome 退出码 0，保留原有 1 条警告、3 条信息。
- 本地 Playwright 另测 9 个场景。38 条快照中前 32 条使用独立模拟头像，320、390、768、1023 像素宽度展开前均未请求后 16 张头像，展开并滚动经过每一行后均加载 16 张。直接跳至最后一行可能跳过中间懒加载图片。1024、1440 像素为 4 列 7 行。禁用脚本时 28 条链接可见。6 条样本在手机和桌面均无按钮。三语展开、收起和键盘进详情通过，未见横向溢出。
- 相同 38 条样本下，简／繁／英首页 HTML 经 Node gzip 压缩，旧版分别为 18386／18441／17617 字节，新版 19434／19503／18660 字节，各增加约 1 KiB。此为本地样本，标题和简介重复度会影响压缩率。没有测量生产延迟或真实用户性能。
- Edge 在进入详情页时偶发 `ViewTransition opt-in disabled`。使用相同样本对照原版和新版，原版也复现，8 次导航均成功。未调整全站过渡动画。

### 三语首页生产验收

2026-12-27 用户明确授权合并 [PR #256](https://github.com/forfreek/tgbox/pull/256)、部署并进行三语验收。合并前核对 `1904f91` 对应的 [PR CI](https://github.com/forfreek/tgbox/actions/runs/51973540035) 成功，合并提交 `b715136` 与原 PR 文件一致。[main CI](https://github.com/forfreek/tgbox/actions/runs/52034190732) 及[Web 部署 52034190706](https://github.com/forfreek/tgbox/actions/runs/52034190706)成功。部署日志记录 `tgbox-web` 版本 `6653d1c7-d5b5-4829-ac12-659850b423ec`，线上冒烟检查和精选候选暂存步骤成功。没有手动重复部署或发布 Bot、Admin。

- Edge 与 Playwright 访问[简体](https://tgsearch.app/)、[繁体](https://tgsearch.app/zh-hant/)和[英文](https://tgsearch.app/en/)首页，均直接返回 200，canonical 自指。三语「新近收录」在三栏排行之前，均有 28 条且无重复，条目顺序一致，84 个详情链接路径与对应语言和用户名匹配。
- 390 和 768 像素分别为单列和双列，默认 12 条。点击或按 Enter 展开至 28 条，Tab 可进入第 13 条，收起恢复 12 条。1440 像素为 4 列 7 行，不显示展开按钮。共 9 组，均未见横向溢出。
- 手机端新增的 16 张卡片里有 15 张独立头像，均采用懒加载。三语各自展开前请求 0 张，展开并滚动后各加载 15 张。当前样本来自 SJC，使用桌面浏览器模拟屏宽，未覆盖全部节点、设备或测量用户实际延迟。
- 三语排行页和第 13 条详情页首次抽查均为 200。首轮测试隔离外部脚本引起 Cloudflare Insights 完整性提示，允许其静态脚本后重测三语首页均无控制台报错。重测时简体详情页一次请求超过 15 秒，随后独立复查三语同条目均为 200，H1 与 canonical 正常。超时原因未确定。
- 发布记录见独立文档草稿 [PR #257](https://github.com/forfreek/tgbox/pull/257)，只更新文档，未重复发布。

## 首页恢复排行在前

2026-12-29 在 [HomePage.astro](../../apps/web/src/views/HomePage.astro) 中整体移动三栏排行及入口，对照 6cc958c 恢复新近收录区块原有的 pt-14 间距。沿用 #256 的 28 条上限、按收录时间排序及头像加载策略。小于 lg 时默认 12 条，其余原地展开。未更改独立排行页、后台或数据。此前“新近收录在前”的记录仅反映当时发布版本。

本地串行首页单测及构建 125 项、本地 Worker 浏览器回归 1 项通过。使用 Playwright 和 Edge 对本地构建的简繁英首页分别检查 390、768、1440 像素共 9 组，排行入口在新近收录上方，桌面 28 条，窄屏 12 条可展开、收起，无横向溢出。修改文件 Biome 通过，构建测试文件保留原有非空断言警告。Web 类型检查 0 错误、0 警告、2 条既有提示。

2026-12-29 已提交[草稿 PR #260](https://github.com/forfreek/tgbox/pull/260)，功能提交 b2effb0。

2026-12-29 用户已确认合并部署 [PR #260](https://github.com/forfreek/tgbox/pull/260)，main 提交 `6ab647a`，与 PR 最终提交 `dec7e2b` 的文件一致。[PR CI](https://github.com/forfreek/tgbox/actions/runs/52466924123)、[main CI](https://github.com/forfreek/tgbox/actions/runs/52468092834) 和 [Web 部署](https://github.com/forfreek/tgbox/actions/runs/52468092884) 均成功。Web 版本 `95b1003c-ab28-460f-aa8a-dd7b28c8f018`。

首次简体首页顺序断言失败，控制台出现一次 404，未记录资源路径，原因未确定。普通请求复查及全新 Edge 会话复测通过。SJC 节点的简体、繁体和英文首页均直接返回 200，canonical 自指。三语在 390、768、1440 像素共 9 组检查均通过，三栏排行及入口在新近收录之前，统计在后。桌面 4 列 7 行，窄屏 12 条可展开至 28 条并收起，键盘访问正常，无横向溢出。三语条目顺序相同，84 个详情链接路径匹配，排行页与第 13 条详情各三语抽查均返回 200。手机折叠时新增卡片独有头像请求均为 0，展开并滚动后各加载 16 张头像，含与其他区块共用的图片。复测无控制台报错，仅代表本次浏览器样本。

2026-12-29 [发布记录草稿 PR #261](https://github.com/forfreek/tgbox/pull/261) 仅含文档，未合并。

## Telegram 短信验证指南

2027-01-01 站主提供简繁英原稿、注册经历、价格、服务限制和引荐地址。保留第一人称，补充摘要、引荐说明。未独立测试服务、价格或引荐归因。

- apps/web/src/content/guides/{zh,zh-hant,en}/telegram-sms-verification.md 对应三语。GuideLinks.astro 与 ui-guide-links.ts 控制首页入口。英文在 GuidePage.astro 用可选 titleReferral 生成完整标题及 Article headline，列表和面包屑沿用无品牌短标题，避免嵌套链接。
- Markdown 自动识别裸网址会在手写 a 内再包一层 a，故末段使用完整 HTML 段落。复核修正后的构建 HTML，简繁英品牌链接分别 4、4、5 处，另各有一个文末地址，均为 https://numisim.com/r/P1LWL8 并设 sponsored nofollow，无嵌套。三语首页入口及 sitemap-guides.xml、sitemap-google.xml 均已核验。

2027-01-01 [PR #267](https://github.com/forfreek/tgbox/pull/267) 首轮发现文末嵌套与基线超时，修正链接后未调整超时，pnpm --filter @tgbox/web exec vitest run test/build.test.ts 复跑 123/123 通过。测试索引 842 页、0 问题。Web typecheck 0 错误、0 警告、3 提示。Biome 5 文件无错误，既有 1 警告、3 信息。git diff --check 通过。未验证线上。

2027-01-01 [PR #267](https://github.com/forfreek/tgbox/pull/267) 已按站主授权合并至 main ad1af1f，[Web 部署](https://github.com/forfreek/tgbox/actions/runs/53100631623)成功。三语首页、指南列表、文章及两份站点地图共 11 项线上检查通过。 PR CI 53099957128 通过。Worker 版本 5dc822ef-d580-4ca1-941b-2afb82768aaf。对 https://tgsearch.app 三语路径执行标准 GET，确认首页指南区与列表入口、文章自指 canonical、英文标题、13 处品牌与 3 个末尾网址均指向指定引荐地址且无嵌套，sitemap-google.xml 与 sitemap-guides.xml 均含三语 URL。未验证供应商归因、注册或搜索引擎实际收录。
