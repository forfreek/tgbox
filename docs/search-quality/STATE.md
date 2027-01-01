# TGsearch 收录与内容质量状态

2026-12-27 纯文档合并核对。工作树 C:/Users/123/.codex/worktrees/tgbox-merge-dec25-27/tgbox，在各 PR 原分支同步 main，保留验收和审查记录。未触发生产部署。本批涉及 [#243](https://github.com/forfreek/tgbox/pull/243)、[#244](https://github.com/forfreek/tgbox/pull/244)、[#245](https://github.com/forfreek/tgbox/pull/245)、[#247](https://github.com/forfreek/tgbox/pull/247)、[#248](https://github.com/forfreek/tgbox/pull/248)、[#250](https://github.com/forfreek/tgbox/pull/250)、[#252](https://github.com/forfreek/tgbox/pull/252)、[#254](https://github.com/forfreek/tgbox/pull/254)。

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

发布记录见[草稿 PR #264](https://github.com/forfreek/tgbox/pull/264)，仅更新文档。按站主授权合并 [#263](https://github.com/forfreek/tgbox/pull/263) 并完成生产发布。[PR CI](https://github.com/forfreek/tgbox/actions/runs/52764576423) 通过，main `4f0c7337c33af86816d3589593501ea689d2518d`。[手动 Web 发布](https://github.com/forfreek/tgbox/actions/runs/52765912236)成功，[main CI](https://github.com/forfreek/tgbox/actions/runs/52765874066) 通过。Worker 版本 `1546f251-8658-47e0-9879-3632c45faced`。简体、繁体、英文正式页面均返回 200 并显示新增章节和 FAQ。记录分支 `codex/kuai-jisou-release`，沿用下方工作树。未更改 GSC，实际搜索表现待新版重抓后观察。下方原交付状态为历史记录。

工作树 `C:/Users/123/.codex/worktrees/kuai-jisou-review/tgbox`，`codex/kuai-jisou-review`，基于 `main` 的 `6ab647a`。[草稿 PR #263](https://github.com/forfreek/tgbox/pull/263)，未合并或部署。三语评测导语后新增 H2，原 FAQ 从 8 问增至 9 问，更新 meta description 和修订日期。原实测及标题不变。

本地构建和繁体回归 133 项通过。三语原页与本地 HTML 对照、Edge 6 组桌面及手机检查通过，详见 [MEMORY](MEMORY.md)。等待人工确认合并和发布。`.github/workflows/build-deploy.yml` 忽略仅 Markdown 变更的 main 推送，合并本身不会立即触发 Web 发布。未操作 GSC。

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

## 2026-12-20 · A3 站内披露完成，Google配置与同意路径待办

工作树C:/Users/123/.codex/worktrees/tgsearch-analytics-privacy/tgbox，codex/tgsearch-analytics-privacy，依赖A2 #221/fa691ae。修正三语隐私页旧广告/无Cookie/inline说法，繁中独立台湾稿，关于页补充搜索统计及反馈区别。实际构建/繁体129项（202.68秒）、共享8项、Web类型380文件零错误警告/2旧提示、6份三语产物核验通过。见[A3](ANALYTICS-PRIVACY.md)。

公开GTM含站内搜索/表单自动测量及自动用户数据能力，记录配置存在而非已证实敏感信息发出；用户不确定CMP是否配置。拒绝/同意/撤回未完成，关闭统计仅既有客户端回归，不冒充生产关闭。A3整体仍进行中，下一步待明确授权Google生产配置及账号范围，随后接入并验证四路径。未改采集事件、生产开关/配额、公告/防护、广告资格；未合并部署/提交复审。

2026-12-20 A2已提交[草稿PR #221](https://github.com/forfreek/tgbox/pull/221)，实现6353dbd，依赖#220/e294347。恢复 C:/Users/123/.codex/worktrees/tgsearch-feedback-review/tgbox、codex/tgsearch-feedback-review，读该树docs/search-quality/FEEDBACK-REVIEW.md、STATE.md、MEMORY.md。推广/横幅按站主已处理，仅保留一个公告；剩余反馈63项单元/集成、15项Edge和4项生产只读检查通过。仅文档，未改公告或部署，未发送真实反馈/通知，不等待CI，下一A3。

## 2026-12-20 · A2 范围确认与反馈复核完成

用户确认推广与首页横幅已处理，仅一个公告保留，不再重复开发、关闭或删除。现有反馈链路本轮63项单元/接口/管理员回归、15项系统Edge端到端及4项生产只读GET全部通过，见[A2](FEEDBACK-REVIEW.md)。生产反馈开启、验证码关闭，仅记录现状，未修改。

工作树C:/Users/123/.codex/worktrees/tgsearch-feedback-review/tgbox，codex/tgsearch-feedback-review，依赖#220/e294347。依赖树源码相同并复用其依赖执行测试；仅项目文档，无运行时代码、生产提交或真实通知，未合并部署，不等待CI。下一独立节点A3，C8的Google重抓观察仍保留。

2026-12-20 C8已提交[草稿PR #220](https://github.com/forfreek/tgbox/pull/220)，实现7942ab6，base=main7840e92。恢复 C:/Users/123/.codex/worktrees/tgsearch-tag-pagination/tgbox、codex/tgsearch-tag-pagination，读该树docs/search-quality/TAG-PAGINATION.md、STATE.md、MEMORY.md。10对17列表21页集合及三语21项边界通过，保留原URL/索引/内链；6项新工具、11项基线与6项分页回归通过。未合并部署，不等待CI，下一A2；GSC重抓仍待观察，原树用户修改保留。

2026-12-20 C8最终线上结果：主集合21页及三语21项边界全部通过；正常分页自指canonical且入图，薄标签/latest为noindex，越界与/1/返回404，响应头无额外索引排除。Google地图440，未改变生产规则。


## 2026-12-20 · C8 首批标签与分页复核

工作树 C:/Users/123/.codex/worktrees/tgsearch-tag-pagination/tgbox，分支 codex/tgsearch-tag-pagination，基于 main 7840e92。首批 10 对、17 个列表的全部 21 页真实公开 HTML 集合已复核，交集/并集 3.70%–34.62%，均有独有资源，全部保留原 URL、索引及内链，不设跳转。详细结果与复算工具见 [C8](TAG-PAGINATION.md)。

新增离线复核工具6项回归、原索引基线11项、分页6项通过，配置格式及diff检查通过；CI接入新增工具回归。生产三语边界检查另记交付结果，不将网络超时计为网页错误或Google阻塞。现有GSC附件只提供历史效果，未列URL不是零流量，缺少最近抓取及Google规范地址，重抓归因仍待只读观察。未改Web模板或生产资源，未部署、未提交复审。下一独立节点A2（现有反馈、推广去重与关闭横幅的实际页面复核），A3仍待。


2026-12-20 发布记录 [PR #219](https://github.com/forfreek/tgbox/pull/219)，文档分支 codex/tgsearch-batch-release，恢复树 C:/Users/123/.codex/worktrees/tgsearch-batch-release/tgbox。本批 #210–#217 已合并上线，生产源码 ed2dcff，部署与 main CI 成功；42 项线上检查及 21 个浏览器场景通过。详见该树 docs/search-quality/BATCH-RELEASE.md、STATE.md、MEMORY.md。未提交 AdSense 复审；原工作树用户修改保留。

## 2026-12-20 · 本批已上线并验收

#211–#217及A1 #210均已正常合并，最终源码main ed2dcff。Web发布50634509027和main CI50634508920成功，生产Worker版本2121f79d-59cb-4062-9097-53dd715e20db，14:03:24 UTC。完整记录见[本批发布](BATCH-RELEASE.md)。

42项匿名HTTP核验通过，Google地图440、指南地图26；9个新三语指南地址已在图中。独立Edge21场景中6允许页各1次AdSense加载/200，15排除场景0脚本/请求；验证meta与ads.txt保留。三语任务入口/正文/语言互链正确，线上7宽、繁中键盘及三语无JS访问通过。范围是脚本资格与网页，不是广告填充或审核通过。

记录树C:/Users/123/.codex/worktrees/tgsearch-batch-release/tgbox，分支codex/tgsearch-batch-release。保留原任务与原A1用户修改，保留并行#218已合入功能；不操作AdSense复审、GSC、迁移、Admin/Bot、资源、防护或AI配额。下一步C8/A2/A3，以下为发布中和节点历史。

## 2026-12-20 · 已授权本批合并部署

发布中main并行合入#218/428f794，#210正常merge首次因新INDEX冲突405。已同步并保留双方与并行功能，未修改其逻辑；#218 CI50633862686成功，同步后2文件Biome及24项资格单测通过。173项整合/全仓结果对应同步前版本，最终部署回执待核对。

用户明确授权推送部署A1及已交付内容。#211–#217已按依赖顺序普通merge至main82e05ec，八个原head CI均成功。内容Web任务50632593286已成功，版本92dea7b0-ef05-4d80-966d-d8dddf3c3c22，线上首页新入口及440地图/9个新增指南地址已确认，见[本批发布](BATCH-RELEASE.md)。

A1在新隔离树tgsearch-ad-release-resolution/tgbox、codex/tgsearch-ad-release-resolution合入main，保留原A1未提交修改；只解决INDEX/STATE文档冲突，源码兼容。完整合并态173项回归（202.31秒）及pnpm check11项通过，Astro379文件零错误/警告、2条既有提示。当前待将更新推送原#210并发布A1最终版，尚不宣称广告资格已在线生效。无复审、迁移、其他资源或配额变更；下方节点为各自历史边界。

## 2026-12-20 · C7 首页与内链

树C:/Users/123/.codex/worktrees/tgsearch-guide-links/tgbox，分支codex/tgsearch-guide-links，依赖#216/66b7425（实时核对仍为未合并草稿）。首页四项任务链接、类型总览相关指南、相关详情的同用途指南已实现；原分类返回、正文工具内链与细分类入口保留。三语词条独立，英文缺译教程改用真实英文频道指南，按实际正文清单筛选链接，见[C7交付](GUIDE-LINKS.md)。

繁中/完整构建128项通过（135.95秒），pnpm check 11项成功，Astro377文件零错误/警告、2条既有提示，diff及407个文档相对链接通过。浏览器24页/168视口无溢出，12个任务键盘停靠点连续无遮挡，无JS三语Enter进入指南及15个目标访问均200。结果限固定测试快照，样本推广及图片失败不代表生产配置，未做真实手机验收。

没有新增脚本、跟踪、运行时数据查询或索引放开，不修改已有摘要。[草稿PR #217](https://github.com/forfreek/tgbox/pull/217)已推送，实现55424f0，base=#216/66b7425。父仍open draft，A1预检仅原有两处文档冲突、无页面源码冲突。未合并部署、不等待CI；下一节点C8，A2/A3仍待交付，下方为父节点历史。

## 2026-12-20 · 本批发布前核对与修补

[草稿PR #216](https://github.com/forfreek/tgbox/pull/216)，实现c99d49f/2bc9e87，base=#215/cf80e4f。已提交推送，源码与已测合并产物等值；本树399文档链接无缺失。下方草稿待创建为实现时历史，现已创建，未合并部署。

树C:/Users/123/.codex/worktrees/tgsearch-release-preflight/tgbox，codex/tgsearch-release-preflight，父C6 #215/cf80e4f。实时main=cd73464，#210–#215六个草稿PR均未合并，各head CI均成功。合并预演只有INDEX/STATE两处文档冲突，保留两边记录后广告/排行/繁中/构建172项及pnpm check 11项通过，详见[本批核对](PREFLIGHT.md)。

浏览器发现的768/1280导航溢出、群管两稿加粗及正文焦点均已修正。修补后172项单元/构建通过（124.70秒），最终间距调整另做实际构建及浏览器复验，pnpm check11项通过。最终27页×7宽189视口无溢出/导航切换/原始加粗标记问题，15允许页各1脚本/1请求/200，12分类排行0脚本/请求，12篇正文无JS可读，跳转焦点进入main。402个合并态文档相对链接通过；范围与限制见核对文档。

A1只临时合入验证后撤销，不重复纳入本修补PR；无生产操作、不等待新CI。C7/C8/A2/A3仍未交付，本批不等同全计划或AdSense复审就绪。草稿PR待创建，下方为父分支节点历史。

## 2026-12-20 · C6 当前节点

[草稿PR #215](https://github.com/forfreek/tgbox/pull/215)，实现c81aac4，base=#214/066d660，已提交推送。下方“PR待创建”为实现提交时历史，现已创建；未合并部署。

用户确认C5中文设置已在指南内，跳过重复新增，未据此标实机或全文复核通过。C5工作树无文件修改、无PR。当前C6树 C:/Users/123/.codex/worktrees/tgsearch-channel-guide/tgbox，分支codex/tgsearch-channel-guide，依赖C4 #214/066d660（实时核对仍为未合并草稿）。

只修订已有找频道指南：简中/英文更新两个目录例子与反馈说明，繁中独立台湾稿；不改条目摘要、不增同主题URL。实际HTML核20条Telegram Tips样本、Cocoon来源互链及缺失/高阅读率边界，见[C6交付](CHANNEL-GUIDE.md)。繁中/完整构建127项通过（138.13秒），Astro375文件零错误/警告、2条既有提示，目标Biome/diff及391个文档链接检查通过。未做真实视觉或频道操作验收。草稿PR待创建，未合并或部署、不等待CI；下方C4为父分支历史。C1–C6本轮内容节点至此交付（C5按用户指示跳过），后续按计划进入合并发布前核对及上线后的观察，不自动操作生产。

## 2026-12-20 · C4 当前节点

[草稿PR #214](https://github.com/forfreek/tgbox/pull/214)，实现93a6f28，base=#213/89f0764，按#211→#212→#213→#214顺序交付。本文下方“PR待创建”为实现提交时的历史状态，现已创建并推送，未合并或部署。

工作树 C:/Users/123/.codex/worktrees/tgsearch-group-admin-guide/tgbox，分支codex/tgsearch-group-admin-guide，base=codex/tgsearch-rank-review（C3 #213/89f0764）。新增群管指南简体、台湾繁中、英文独立正文与群管分类默认第一页入口。用户提醒摘要已编辑，已复核公开摘要；本次不改摘要数据，只补独立指南的权限、配置前提及停用检查。见[C4交付](GROUP-ADMIN.md)。

无授权测试群，按计划用官方文档对照，不宣称群内实测或最低权限已经核验。146项单元/构建通过（156.36秒），Astro375文件零错误/警告、2条既有提示。目标Biome及diff通过，有既有警告/信息；384个项目文档相对链接无缺失。未做真实手机视觉、群内测试或部署，不等待CI。草稿PR待创建，下一计划节点C5，下方C3/C2/C1为父分支历史。

## 2026-12-20 · C3 当前节点

工作树 C:/Users/123/.codex/worktrees/tgsearch-rank-review/tgbox，分支codex/tgsearch-rank-review，[草稿PR #213](https://github.com/forfreek/tgbox/pull/213)，实现2eda85c，base=codex/tgsearch-ai-group-guide（C2 #212/09f0c13）。排行榜方法展开区增加周/月各一条可复算变化示例，显示真实基线日期/数值、当次榜单值、等式、比例和时间间隔。简体、台湾繁中、英文独立词条，区分订阅/成员/月活，旧基线及零基线有提示。默认榜单位置、计算及推广排名不变。

两条公开JSON+历史数据复算一致；排行/繁中单元及完整构建143项通过（157.40秒），Astro375文件零错误/警告、2条既有提示，目标Biome/diff通过、372个文档相对链接无缺失。见[C3交付](RANK-REVIEW.md)。未进行生产部署或真实手机/浏览器视觉验收，不等待CI。下方C2/C1为父分支历史；下一计划节点C4。

## 2026-12-20 · C2 当前节点

工作树 C:/Users/123/.codex/worktrees/tgsearch-ai-group-guide/tgbox，分支codex/tgsearch-ai-group-guide，[草稿PR #212](https://github.com/forfreek/tgbox/pull/212)，实现5f77568，base=codex/tgsearch-search-bots-review（C1 #211/1856ac8），依赖原生繁中能力。新增AI交流群选择指南三份独立源文与AI分类三语首屏入口，使用Cherry Studio/CLIProxyAPI/OpenClaw三项公开来源，未验证事项在正文及[交付](AI-GROUPS.md)保留边界。

繁中按台湾使用习惯编写，英文自然本地化；未进群、发消息或虚构群内质量。hant单元+构建回归123项通过（154.26秒），Astro373文件零错误/警告、2条既有提示，目标Biome/diff通过、文档链接无缺失。未做真实手机视觉验收或部署，不等待CI。后续C3独立推进；下方C1记录是父分支历史。

## 2026-12-20 · C1 文章节点

用户明确繁中按当地使用习惯，已新增台湾繁中独立源。指南schema及选稿支持zh-hant原文优先、旧稿回退且同slug去重，原生正文保留用词和实际简体查询原字。英文完整源同步，分类入口三语，数字与删除段落一致。hant单元及构建119项通过（188.44秒），Astro373文件零错误/警告，2条既有提示，目标Biome/diff通过。详见[三语交付](LANGUAGES.md)。C2将依赖此本地化能力，改为堆叠#211交付，另树稿件与验证独立记录；未部署，不等待CI。

当前按用户授权完成C1三语收尾：英文完整正文已增加，十个中文查询原词及英文释义分清，百分比/FAQ/已删除段落与中文一致；繁中继续由既有构建转换并检查最终HTML。英文分类入口及指南索引接上真实译文，三语hreflang和地图回归验证中。详见[三语交付](LANGUAGES.md)。后续C2已在独立工作树C:/Users/123/.codex/worktrees/tgsearch-ai-group-guide/tgbox、codex/tgsearch-ai-group-guide按公开资料核对，状态独立记录，不将两树进度混用。未部署，不等待CI。

最新按用户要求删除正文中快搜验证、海搜不足十条及不补100的核算说明整段，实际样本数与百分比保持。核算过程留项目文档，正文只保留结果。仅删除文字，diff检查通过，未重复测试/部署，追加#211。

当前按用户最新澄清，列表十个中文搜索词，按各机器人全部查询的首批结果合并统计，不再给单词例子。60份记录重新加总，五组中文为37/90、24/93、11/100、9/100、28/100；Argo英文另27/86。表中列未知项并解释实际分母，快搜验证未返回结果不补齐，中文/英文分开。仍是纯内容追加#211，未部署；下文单词百分比均为旧版。

汇总比例独立核算和diff检查通过，无新链接/运行逻辑，不重复测试或同步，不等待CI。

最新澄清后将数据段改为查询词＋前十条相关分布＋准确度百分比，去掉额外解读。准确度限定为本次可确认相关占比，部分相关和未知单列；六组60/90/50/40/70/70%核算一致，diff检查通过。纯文字调整不重跑测试或同步，继续追加#211，未部署。

最新按用户要求补少量质量数据，每个机器人介绍加入对应查询的相关数，保留手稿顺序和排版。六份单项汇总回读一致；你搜/中文索引用同一读书会查询，Argo单列English优先英文条件，未知保留，数字不作为整体准确率。仅内容改动，无新增链接及运行逻辑，继续追加#211，未部署。验证结果见[交付](SEARCH-BOTS.md)。

补数据版内容同步/类型生成及diff检查通过；FAQ2组，Markdown链接全站内且无新增目标。未重跑全量测试，不等待CI。

最新为用户手稿整理版：以工作树中用户未提交修改为基准，删验证FAQ及回答、清删除标记，补海搜站内链接、单独标题并统一空行和错字。用户确认海搜已启用，旧404为历史；介绍顺序快搜/海搜/你搜/中文索引/Argo，开头/FAQ/分类入口同步。未恢复用户删掉的旧内容。构建快照补haisou，定向2项构建/内链/语言入口检查通过、106项跳过（96.59秒），目标Biome及diff检查通过；未部署、不等待CI，继续追加#211。手稿新增补充的来源区别见[编辑审核](SEARCH-BOTS-EDITORIAL.md)。

当前以正式编辑要求修订版为准，标题“Telegram 搜索机器人怎么选？快搜、你搜与 Argo 实测对比”。文章正文与SEO/编辑审核分离，完整审核见[SEARCH-BOTS-EDITORIAL](SEARCH-BOTS-EDITORIAL.md)。核对四份原始单项数字与总报告，保留必要测试条件及异常，未新增外部资料、查询、运行逻辑或目标URL。继续追加草稿#211，尚未部署。下文为各前版的交付及验证记录。

本轮内容同步及类型生成、diff检查通过；正文2301字符、11个站内链接，无新增目标。未重跑整套构建，历史测试仍按原版注明，不等待CI。

最新修订：用户连续指出报告化及模板感，终稿“在 Telegram 找频道和群组，试试这几个搜索机器人”改用查找过程和具体例子自然讲述，不保留统计表、编号教程和统一卡片式介绍。快搜优先、你搜其次、Argo最后，机器人链接站内化，海搜不放坏链，分类页入口同步。格式检查、精简稿107项构建回归通过（135.32秒），随后终稿纯文案调整单独做内容同步与链接检查，不重复全量构建。沿用草稿#211追加，不部署；下方19链接及首次107项为首版历史验证。

终稿1846字符、10个站内链接、无新增目标；astro sync与diff检查通过。未新增运行逻辑或独立测试，未等待CI。最新正文与证据见 [交付修订](SEARCH-BOTS.md)。

独立工作树 C:/Users/123/.codex/worktrees/tgsearch-search-bots-review/tgbox，分支 codex/tgsearch-search-bots-review，基于 main cd73464（#209 已合并），[草稿 PR #211](https://github.com/forfreek/tgbox/pull/211)，实现 137469a。新增五个搜索机器人的 60 次查询比较，数据来自用户附件并逐项重算。文章快搜优先、你搜其次、Argo 最后；机器人链接站内化，海搜直接 404 暂不链接。中文、繁中及搜索分类入口沿用现有内容架构，英文无正文不建立替代页，并修复共用语言按钮与建议的缺译链接。

pnpm check 通过，11 项任务；构建回归 107 项通过，含全站内部链接及地图关系；正文19个链接均站内，项目文档336个相对链接无缺失。没有重新发送测试词，未合并或部署；按用户指示不等待CI。下一步在正常交付发布流程核对后上线，海搜条目恢复后补站内入口，图片与地点工具仍需独立测试。详见 [C1 交付](SEARCH-BOTS.md)。

A1 广告资格仍是独立草稿 #210，不在本分支中。下面保留 S3 原交付边界。

2026-12-20（Asia/Shanghai，发布动作 UTC 12 月 19 日）· 工作树 C:/Users/123/.codex/worktrees/tgsearch-sitemap-release/tgbox · 分支 codex/tgsearch-sitemap-verified，基于 main 1cc28ce。S3 记录[已合并 PR #207](https://github.com/forfreek/tgbox/pull/207)，目标 main。

2026-12-20 · 工作树 C:/Users/123/.codex/worktrees/tgsearch-ad-eligibility/tgbox · 分支 codex/tgsearch-ad-eligibility，基于 e3aaa04，A1 [草稿 PR #210](https://github.com/forfreek/tgbox/pull/210)，依赖记录 #209。

S3 已完成生产发布、GSC 新地图成功读取431、旧提交和旧路由退役，实际记录见 RELEASE.md 和 CLEANUP.md。最终记录 PR #209 尚独立保留。

A1 已实现广告脚本按页面明确启用，验证与加载分离，见[交付](ADSENSE.md)。保留首页和正文指南，其余模板默认关闭。24 项单测、103 项构建、pnpm check 和 12 场景独立浏览器网络验证通过。源码未部署，未操作 AdSense 后台或提交复审。

CI 不阻塞后续开发，合并发布仍核对对应结果。下一步推进 A2 与 C1 实测。用户已授权通过 Telegram 向 5 个公开机器人发送 10 个公开测试词，共最多 50 次查询，不发群消息或上传文件。记录公开结果，遵守限流与验证，不虚构失败或缺失样本。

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

## 首页新近收录前移与扩容

2026-12-27 [PR #256](https://github.com/forfreek/tgbox/pull/256) 已经用户明确确认合并和部署。`main` 合并提交 `b7151366e37b06e4a3a19ebb051dfc7bb9c09104`，[Web 部署 52034190706](https://github.com/forfreek/tgbox/actions/runs/52034190706)成功，线上版本 `6653d1c7-d5b5-4829-ac12-659850b423ec`。三语 9 组首页布局与交互均通过，详情及排行页抽查通过。本节点已完成，无待执行的合并或部署。

原功能分支 `codex/tgsearch-home-latest`，PR 最终提交 `1904f91`。工作树 `C:/Users/123/.codex/worktrees/tgsearch-home-latest/tgbox` 已切到 `codex/tgsearch-home-latest-release`，发布记录已提交独立文档草稿 [PR #257](https://github.com/forfreek/tgbox/pull/257)。详见[计划](PLAN.md#首页新近收录前移与扩容)和[项目记忆](MEMORY.md#首页新近收录的展示依据)。

## 首页恢复排行在前

2026-12-29 工作树 `C:/Users/123/.codex/worktrees/tgsearch-home-latest/tgbox`，分支 `codex/home-rank-first`，基线 `9d15d4d`。已恢复三语首页排行在前的布局并完成[本地验证](MEMORY.md#首页恢复排行在前)。未合并、未部署，下一步等待用户明确确认。

2026-12-29 已提交[草稿 PR #260](https://github.com/forfreek/tgbox/pull/260)，功能提交 b2effb0。

2026-12-29 用户已确认合并部署 [PR #260](https://github.com/forfreek/tgbox/pull/260)，main 提交 `6ab647a`，与 PR 最终提交 `dec7e2b` 的文件一致。[PR CI](https://github.com/forfreek/tgbox/actions/runs/52466924123)、[main CI](https://github.com/forfreek/tgbox/actions/runs/52468092834) 和 [Web 部署](https://github.com/forfreek/tgbox/actions/runs/52468092884) 均成功。Web 版本 `95b1003c-ab28-460f-aa8a-dd7b28c8f018`。

三语首页线上复测完成。工作树 `C:/Users/123/.codex/worktrees/tgsearch-home-latest/tgbox` 已切到 `codex/home-rank-first-release`，仅补充发布记录。

2026-12-29 [发布记录草稿 PR #261](https://github.com/forfreek/tgbox/pull/261) 仅含文档，未合并。

## Telegram 短信验证指南

2027-01-01 工作树 C:/Users/123/tgbox-numisim，分支 codex/numisim-guide，基于 main 4f94d50。已完成三语文章、首页入口及构建回归用例。核验结果见 [项目记忆](MEMORY.md#telegram-短信验证指南)。待审阅，尚未合并或部署。

2027-01-01 [草稿 PR #267](https://github.com/forfreek/tgbox/pull/267)，本地构建 123 项通过，等待人工确认合并和发布。

2027-01-01 [PR #267](https://github.com/forfreek/tgbox/pull/267) 已按站主授权合并至 main ad1af1f，[Web 部署](https://github.com/forfreek/tgbox/actions/runs/53100631623)成功。三语首页、指南列表、文章及两份站点地图共 11 项线上检查通过。 发布记录分支 codex/numisim-release-record，工作树 C:/Users/123/tgbox-numisim。此前待确认状态已结束。
