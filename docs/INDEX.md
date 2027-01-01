# 项目资料索引

2026-12-31 [草稿 PR #262](https://github.com/forfreek/tgbox/pull/262) 已整合 #266 的来源对照和脱敏日志，详见[聊天收录重试](health-check/BOT-PROFILE-RETRY.md)和[状态](health-check/STATE.md)。尚未发布重试。

2026-12-27 锁定人工三语正文展示修复 [PR #258](https://github.com/forfreek/tgbox/pull/258) 已合并并发布 Web、Admin 和 Bot。三语详情 18/18、首页卡片 9/9 和 5 项保护检查通过。工作树 `C:/Users/123/.codex/worktrees/tgsearch-locked-intro/tgbox`，发布记录分支 `codex/tgsearch-locked-intro-release`。先读 [AI 摘要状态](ai-summary/STATE.md) 和 [上线验证](ai-summary/LOCKED-INTRO.md)。

2026-12-26 PR #253已按用户“部署”授权合并，main源码6cc958c66a5f25773fc15c72b0cffb0780c66c9d；PR CI51954638620与main CI51956194455均成功，Web51956194355成功，Worker版本751d3049-f744-4b71-986a-5f0d559b35b0。三语首页、随机页与指南页共9项生产标准HTTP/HTML核验全部通过：相关入口改名、旧文案无残留、标题/再选按钮/加载提示、自canonical及随机页Google noindex正常。发布记录草稿[PR #254](https://github.com/forfreek/tgbox/pull/254)，分支codex/tgsearch-random-label-release，工作树C:/Users/123/.codex/worktrees/tgsearch-random-label/tgbox。 恢复[发布记录](search-quality/RANDOM-LABEL.md)。

2026-12-26 全站随机入口改名：简体“随便看看”、繁体“隨便看看”、英文“Take a look”，覆盖共用导航/页脚/指南后续入口及随机页标题，配套简介、按钮与加载提示同步调整。工作树C:/Users/123/.codex/worktrees/tgsearch-random-label/tgbox，分支codex/tgsearch-random-label，草稿[PR #253](https://github.com/forfreek/tgbox/pull/253)。121项实际构建检查通过，Web类型检查0错误、0警告、2条既有hint；4个修改源码文件Biome通过，git diff --check通过。未合并部署。见[改名记录](search-quality/RANDOM-LABEL.md)。

2026-12-26 PR #251已按用户“推送部署”授权合并，main源码2e36a7ffea7f0dea0e0bd6ba57548b0552d0b69c；PR CI51952638445成功，Web51952825664成功，Worker版本c7060443-944f-4e2f-9b2c-e2ce1b1b6251。11项标准HTTP检查全部通过：三语首页/指南列表入口、三语文章正文/唯一H1/Article结构化数据/自canonical/hreflang/无noindex及Google与指南地图保留新三语URL。发布记录草稿[PR #252](https://github.com/forfreek/tgbox/pull/252)，分支codex/tgsearch-listing-quality-release，工作树C:/Users/123/.codex/worktrees/tgsearch-listing-quality/tgbox。 恢复[发布记录](search-quality/LISTING-QUALITY-GUIDE.md)。

2026-12-26 新增收录数量说明指南：按站主提供的简体、繁体及英文定稿新增why-fewer-listings，三语首页指南区增加入口，保留快搜优先；正文仅整理标题层级与空行，英文末句按中文原意修正增长与质量关系。工作树C:/Users/123/.codex/worktrees/tgsearch-listing-quality/tgbox，分支codex/tgsearch-listing-quality，草稿[PR #251](https://github.com/forfreek/tgbox/pull/251)。121项构建检查、Web类型检查和修改文件Biome通过；未合并部署。详见[交付记录](search-quality/LISTING-QUALITY-GUIDE.md)。

2026-12-26 PR #249已按用户确认合并至main，源码ecafd4690a5f6d5f21cd56f7ea06ea844ba0f4d2；PR CI 51944641528成功，Web发布51945141333成功。8项标准HTTP核验全部通过：三语首页新文案生效，三语收录规则页200、自canonical、无noindex、无本站adsbygoogle加载地址且保留AdSense验证元数据；Google与指南地图200且保留三语规则页。用户确认防诈骗指南来自亲身经历、已仔细审阅，取消来源核查待办并保留定稿。发布记录草稿[PR #250](https://github.com/forfreek/tgbox/pull/250)，分支codex/tgsearch-ad-policy-release，工作树C:/Users/123/.codex/worktrees/tgsearch-ad-policy-copy/tgbox。 恢复 [交付记录](search-quality/AD-POLICY-COPY.md)。

2026-12-26 广告候选与首页文案：三语收录规则页退出本站广告候选，仍保留正文、索引、canonical和地图；首页三语改为说明目录用途、维护与问题反馈，不保证资源质量或持续可用性。独立工作树 C:/Users/123/.codex/worktrees/tgsearch-ad-policy-copy/tgbox，分支 codex/tgsearch-ad-policy-copy，草稿 [PR #249](https://github.com/forfreek/tgbox/pull/249)。未合并、未部署。详见 [交付记录](search-quality/AD-POLICY-COPY.md)。

2026-12-26 语言识别修复#246已按授权合并发布，main cab7a4a；PR CI51939149341、main CI51939797602、自动Web51939797558及Bot runtime51939801824均成功。Bot版本257cfe47-6f52-4808-afe2-7a2447f5651d。发布后只读观察Rose字段/网页标签尚未更新，待正常刷新后验证；不直接改库、强制刷新或处理反馈。记录分支codex/tgsearch-language-release-record，工作树C:/Users/123/.codex/worktrees/tgsearch-language-evidence/tgbox。 见[发布](search-quality/LANGUAGE-RELEASE.md)。

2026-12-26 首页/广告候选内容核查：20项标准URL有明确响应；收录规则三语仍有广告候选，建议仅排除其广告资格；首页简中过强质量/可用性承诺需收敛；防诈骗指南部分具体陈述需补对应来源。中文教程help/guides重复怀疑已排除，不新增无必要文章。不改正文或配置，仅问题清单。树C:/Users/123/.codex/worktrees/tgsearch-ad-content-audit/tgbox，分支codex/tgsearch-ad-content-audit。 见[核查](search-quality/AD-CONTENT-AUDIT.md)。

2026-12-26 反馈原意/语言复核：待办说明为不同目标的邀请链接、缺少故障描述，未打开或结案，私有说明不写入PR。Rose标签是抓取文本推断而非支持语言；公开长混合标识可复现英文误判fr。识别临时文本过滤长度32以上的混合字母数字标识，原始正文不变，四项回归修复前三失败，修复后Telegram模块115项/类型/Biome通过。未改生产数据、未部署Bot或Web。树C:/Users/123/.codex/worktrees/tgsearch-language-evidence/tgbox，分支codex/tgsearch-language-evidence。 见[复核](search-quality/LANGUAGE-EVIDENCE.md)。

2026-12-25 三篇旧指南删除发布完成：#241/#242已合并，最终main8613c46，Web51790196885及main/PR CI成功，最终23项HTTP检查通过。发布回执分支codex/remove-three-guides-release-record，工作树tgsearch-remove-three-guides/tgbox，恢复[STATE](search-quality/STATE.md)及[MEMORY](search-quality/MEMORY.md)；生产删除已生效。

2026-12-26 按最新main8613c46复核现行内容：旧比较文已被快搜专文替换，三篇旧指南已删除，旧审查对海搜/Argo评价的整改建议不再适用。现行快搜三语15行数据及合计一致，9项正式文章HTTP检查通过；不改正文、不恢复旧文。下一有界公开资源/反馈风险抽审，CMP/地区待办保留，未部署复审。恢复树C:/Users/123/.codex/worktrees/tgsearch-current-content-check/tgbox，分支codex/tgsearch-current-content-check。 见[现行复核](search-quality/CURRENT-CONTENT-CHECK.md)。

2026-12-26 首批公开资源/反馈只读抽审：六组本站与Telegram资料页可访问，生产反馈仍有待复核项，不能仅凭200/active结案；Rose语言标签与当前简介存在需核对差异。未发消息、未处理反馈或下架。稳定ID及范围见RESOURCE-RISK-SAMPLE.md；不公开反馈者信息/内部待办与用户名关联，不宣称全站安全。树C:/Users/123/.codex/worktrees/tgsearch-resource-risk-sample/tgbox，分支codex/tgsearch-resource-risk-sample，仅文档。 见[抽审](search-quality/RESOURCE-RISK-SAMPLE.md)。

2026-12-25 三篇旧指南删除已发布，#241已合并，Web51789310304成功，23项HTTP核验通过。测试断言修正与发布记录分支codex/remove-three-guides-release，工作树tgsearch-remove-three-guides/tgbox，[PR #242](https://github.com/forfreek/tgbox/pull/242)，恢复[STATE](search-quality/STATE.md)。

2026-12-25 三篇旧指南删除：工作树 C:/Users/123/.codex/worktrees/tgsearch-remove-three-guides/tgbox，分支codex/remove-three-guides，草稿[PR #241](https://github.com/forfreek/tgbox/pull/241)。正文及相关入口三语同步移除，轻量检查通过，未合并部署。恢复 [内容状态](search-quality/STATE.md) 与 [项目记忆](search-quality/MEMORY.md)。

2026-12-25 #239已合并main8c4b363并完成Bot/Admin/Web部署与核验，PR/main CI成功，后台原链接只读预览正常；具体偶发响应根因仍待新日志。恢复`codex/telegram-profile-diagnosis-release`的 [STATE](health-check/STATE.md) 与 [发布回执](health-check/PROFILE-PARSE-RELEASE.md)。原未部署段落为历史。

2026-12-25 收录失败独立分支`codex/telegram-profile-diagnosis`：已核实HTTP200/parse_error及全局退避链路，补充结构诊断，尚未合并部署。恢复 [健康检查STATE](health-check/STATE.md) 与 [主页结构诊断](health-check/PROFILE-PARSE-DIAGNOSIS.md)。失败日志已留存，具体上游响应原因仍待复测。

2026-12-23 草稿 [PR #238](https://github.com/forfreek/tgbox/pull/238)，实现b89d1ae，base=main529c7f2；发布切换详情校验与Cron先后修复，87项/类型/格式通过，无生产部署。恢复HANDOFF.md；正常Web构建及Admin runtime发布后再验真实切换。


2026-12-23 发布切换修复：现有Cron先确认再发布；构建后把已验证语言详情路径写入静态容器，Web一次KV读取后按当前静态详情筛选跨构建包，移除仅编号不同造成的隐藏；过期/禁用/非法包仍隐藏。87项定向测试、四处类型检查、Biome/diff通过；无新增依赖/访客请求/调度或生产操作，CPU解析增量未线上量化。独立工作树home-featured-handoff/tgbox，codex/home-featured-handoff，base main529c7f2。恢复 [HANDOFF](home-featured/HANDOFF.md)。Web需正常构建发布、Admin需现有runtime部署，尚未执行。

2026-12-23 按站主截图补齐快搜基础表格“机器人名称”和“主机器人 @kuai”的站内详情链接，简繁英均本地化至/detail/kuai/。分支codex/kuai-table-links，沿用工作树tgsearch-remove-ai-guide/tgbox；仅Markdown文字链接，按最新要求不跑测试、不等待CI，只核对diff。合并后手动触发现有Web发布（Markdown变更被push部署过滤）。[PR #237](https://github.com/forfreek/tgbox/pull/237)。

2026-12-30 快搜评测「极搜没了用什么？」三语已上线。[PR #263](https://github.com/forfreek/tgbox/pull/263) 合入 main `4f0c733`，[Web 发布](https://github.com/forfreek/tgbox/actions/runs/52765912236)及三语正式地址核验通过。发布记录见 `C:/Users/123/.codex/worktrees/kuai-jisou-review/tgbox`（`codex/kuai-jisou-release`）的[状态](search-quality/STATE.md)与[项目记忆](search-quality/MEMORY.md)。下方未部署状态为此前快照。

2026-12-30 快搜评测补充极搜停服后的替代选择。恢复 `C:/Users/123/.codex/worktrees/kuai-jisou-review/tgbox`（`codex/kuai-jisou-review`），见[内容状态](search-quality/STATE.md)和[实测依据](search-quality/MEMORY.md)内的「极搜没了用什么？」。[草稿 PR #263](https://github.com/forfreek/tgbox/pull/263)，未合并或部署。

2026-12-23 快搜三语评测发布完成：#234与摘要修补#235均已按授权普通合并，最终源码529c7f263f3e5e0a479dc6620061ff7af4ddb46c。Web部署51223811092成功（UTC02:02:41，Worker版本90dd54fa-9b36-495b-9dc6-da9a9baf1ab3），补丁PR CI51223503191成功，main CI51223810947最终成功。标准URL22项线上核验全部通过，含三语SEO标题/描述/摘要原文、正文仅站内链接、快搜详情本地化链接、15组测试数据、规范地址/语言互链、五类替换入口、旧比较文章三语404和Google地图。简体SEO标题为“Telegram 快搜（@kuai）使用指南与真实评测：15组关键词实测”，描述和摘要独立配置。发布记录分支codex/tgsearch-kuai-release-record，记录[草稿PR #236](https://github.com/forfreek/tgbox/pull/236)，工作树沿用 C:/Users/123/.codex/worktrees/tgsearch-remove-ai-guide/tgbox。下方未部署及首次失败记录为历史。

2026-12-23 #234已按授权合并发布，源码d880f93，部署51222134358成功。线上22项核验仅繁体文章/列表摘要原文比较2项发现“占比”被OpenCC变为“佔比”，其余20项通过。现补原生繁体指南摘要保留标记及定向回归；简体SEO标题/描述/摘要均已确认。分支codex/tgsearch-kuai-release；补丁131项测试通过（完整构建120+繁体11，165.66秒），Web类型零错误警告/2项既有提示，diff通过；补丁待发布。

2026-12-23 按站主供稿新增快搜三语独立评测 telegram-kuai-search-review，删除旧比较文章 telegram-search-bots-review 三语正文并替换首页、机器人目录、搜索分类和搜索机器人详情入口。快搜链接改为对应语言/detail/kuai/，TGSearch首页链接本地化；删除公告频道、交流群字段及外部公告链接，不将公告冒充站内来源。保留测试表格、样本边界及结论。繁体/英文SEO标题、Meta Description、文章摘要按站主原文配置；新增可选summary供文章页和列表使用，其他文章仍回退description。沿用工作树 C:/Users/123/.codex/worktrees/tgsearch-remove-ai-guide/tgbox，分支codex/tgsearch-kuai-guide，独立[草稿PR #234](https://github.com/forfreek/tgbox/pull/234)，未合并部署。完整构建120项通过（167.29秒），Web类型383文件零错误警告、2项既有提示，三语站外URL/公告字段检查及diff检查通过。详见[快搜评测替换](search-quality/KUAI-GUIDE.md)。

2026-12-22 防诈骗指南已按站主授权上线：#231、#232按顺序普通合并main，最终源码6e6a801be7ef52d4b6d478e7d816986fbd37caa9，Web部署51028551937成功（UTC 10:04:32，Worker版本4ccc77c3-2682-4307-bd27-66f3b2a93d1f），main CI51028551894及PR CI51028279877成功。22项正式HTTP检查全部通过：三语文章、首页/指南列表/群目录/AI分类/AI群详情入口及Google地图正常；旧三语AI指南404，新文章无末尾社区邀请段。发布记录分支codex/tgsearch-scam-release，工作树 C:/Users/123/.codex/worktrees/tgsearch-remove-ai-guide/tgbox，记录[草稿PR #233](https://github.com/forfreek/tgbox/pull/233)。下方未合并部署表述保留为历史。

2026-12-22 新增站主提供的三语 Telegram 防诈骗指南，slug telegram-scam-prevention，仅删除各稿末尾邀请社区分享的一段；原H1交由页面标题渲染，补充元数据和可点击来源链接，其余正文已逐字比对。替换原 AI 指南首页、群目录、AI分类及AI群详情入口，简繁英独立文案。沿用工作树 C:/Users/123/.codex/worktrees/tgsearch-remove-ai-guide/tgbox，新分支 codex/tgsearch-scam-guide，依赖删除节点草稿PR #231/1568d9d，独立[草稿PR #232](https://github.com/forfreek/tgbox/pull/232)；未合并部署。完整构建120项通过（167.43秒），Web类型383文件零错误警告、2项既有提示，三语正文逐字比对及diff检查通过。详见[防诈骗指南](search-quality/SCAM-GUIDE.md)。

2026-12-22 按站主要求删除缺乏实质内容的 AI 交流群选择指南：简体、繁体、英文正文及首页、群目录、AI分类和详情入口一并移除，指南列表与地图随内容集合自动移除；资源条目保留。工作树 C:/Users/123/.codex/worktrees/tgsearch-remove-ai-guide/tgbox，分支 codex/tgsearch-remove-ai-guide，独立[草稿PR #231](https://github.com/forfreek/tgbox/pull/231)，未合并部署。完整构建回归119项通过（122.69秒）；Web类型383文件零错误警告、2项既有提示，diff检查通过。首轮118通过、1条旧繁体入口断言失败，已修正并整轮重跑通过。

2026-12-21 你搜文章删除已按授权发布：PR #228合入main，源码2ed6d88，Web部署50729425430成功，Worker版本e3f385ec-ce06-4657-82f6-b0e4a0e5c6bf。失败CI50728218513是旧head24eff2f的旧断言，修复head03fc509的CI50728686401成功。本地119项通过；正式三语文章及三语指南列表6项HTTP检查通过，含全文/SEO/FAQ结构化数据无你搜/nisou及原11.00%，其余数据、规范地址和语言入口保留。原用户修改保留，未动资源条目或Google后台。最新main CI仍后台运行，不等它继续。记录分支codex/tgsearch-nisou-removal-release，树C:/Users/123/.codex/worktrees/tgsearch-remove-nisou/tgbox；旧未部署段落为历史。

2026-12-21 复审前内容核查完成首轮：4篇核心指南三语12项线上检查通过，确认已有实测/样本/官方文档解读增量。搜索比较中的综合评价、海搜治理及Argo审核因果来自站主补充，需补出处或确认限定表述，未擅改手稿。全目录/投诉风险未作全量审查，现有举报功能不重复建设；CMP/真实地区待办保留，尚不申请复审。仅文档，分支codex/tgsearch-review-readiness，树C:/Users/123/.codex/worktrees/tgsearch-review-readiness/tgbox。 见[核查](search-quality/REVIEW-READINESS.md)。

2026-12-21 按站主要求从搜索机器人比较文章移除你搜（Nisou），三语同步删除介绍段、开头推荐、FAQ推荐、数据行及关键词，标题改为快搜/海搜/Argo；四工具表述、跨段指代与更新日期同步。保留其他工具原始数据、既有slug及三语路径；不下架资源条目，不删除原始测试历史。本节点分支codex/tgsearch-remove-nisou，树 C:/Users/123/.codex/worktrees/tgsearch-remove-nisou/tgbox；构建验证结果另记，未部署。

2026-12-21 CMP后续复核：站主明确无真实EEA/英国/瑞士出口，选择保留地区待验证。当前独立引导的探测请求未找到可保证关闭的官方接口，消息抑制实验无效不重试；保留CMP及统计覆盖，不更换供应商或减少采集页面。严格零探测与真实地区返回/撤回仍未完成。见[CMP后续](search-quality/CMP-FOLLOWUP.md)。本节点仅文档，分支codex/tgsearch-cmp-followup，工作树tgsearch-consent-release/tgbox，未部署或申请复审。

2026-12-21 最终发布记录 [PR #226](https://github.com/forfreek/tgbox/pull/226)，分支codex/tgsearch-consent-release-record，工作树 C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox。#225生产源码ae8d02c已部署成功；160项本地、23项HTTP和三语12流程状态通过。CMP广告拦截检测的间歇脚本请求及真实EEA补验仍保留，A3不整体完成，未提交AdSense复审。

2026-12-21（Asia/Shanghai，核验窗口UTC 12月20日21:56起）：Google同意控制已正式发布。#225补丁合入main为ae8d02ca2ec7962df38fb25a4237ed21c708c4b6，Web部署50684824175成功，Worker版本6b8953dc-8071-405d-bc92-b2ff1fdbeda8；PR与main CI均成功。最终160项本地、23项线上HTTP及三语12个同意流程状态通过；5个普通地域/排除页的本站广告资格符合，但CMP广告拦截检测偶尔加载广告脚本，不能宣称排除页零供应商请求。CMP受控故障时保持拒绝且搜索可打开。后台三项自动采集关闭/GTM版本2已核验。非EEA官方预览不等于真实EEA/跨访问保存验证，A3主体工程已发布，探测请求和地区补验仍待，A3不整体完成，未提交AdSense复审。恢复树 C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox，最终记录分支codex/tgsearch-consent-release-record。下方“补丁发布中”及旧未部署段落为历史。 见[发布记录](search-quality/CONSENT-RELEASE.md)。

2026-12-21（Asia/Shanghai）后台网站搜索、表单互动及用户提供数据已由站主关闭，GTM版本2发布已只读核验。#220/#221/#223/#224按序合入main，84b49dd部署50682886290及CI成功。真实SDK预览发现地区3早于弹窗的时序问题，补丁对显式GDPR预览禁用3放行、弹窗可见期间阻断迟到回调；普通非适用地区规则保留。160项/类型通过，真实SDK预检初始拒绝与同意通过。补丁正式发布及最终线上验收仍进行中，A3暂不整体完成。恢复 C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox、codex/tgsearch-consent-release。以下旧未发布/后台待办按日期保留。 见[发布记录](search-quality/CONSENT-RELEASE.md)。

2026-12-20 网站端Google同意门禁已交付[草稿PR #224](https://github.com/forfreek/tgbox/pull/224)，实现3950cb0，依赖#223/870c042。恢复 C:/Users/123/.codex/worktrees/tgsearch-consent-gate/tgbox、codex/tgsearch-consent-gate，读该树docs/search-quality/CONSENT-GATE.md、STATE.md、MEMORY.md。158项、Web类型及最终本地Edge8场景通过；默认拒绝、按用途加载、撤回停用并刷新，保留A1广告资格。未合并部署，不等待CI；Google后台自动采集与实际发布核验仍待，A3未整体完成。

2026-12-20 A3网站端同意门禁已实现，树C:/Users/123/.codex/worktrees/tgsearch-consent-gate/tgbox、codex/tgsearch-consent-gate，依赖#223/870c042。默认四项拒绝，独立CMP，按用途加载GTM/合格广告，未知/拒绝/未配置关闭，撤回停用GA并刷新一次；默认页面/来源去参数。最终158项、Web类型383文件零错误警告/2旧提示、本地Edge8场景通过。见[门禁](search-quality/CONSENT-GATE.md)。未改Google后台/生产资源或部署；后台自动采集、真实发布验证仍待，A3未整体完成。

2026-12-20 Consent Mode双向映射复测交付[草稿PR #223](https://github.com/forfreek/tgbox/pull/223)，依赖父分支d4483b4（#222已合入该父分支，尚非main发布）。恢复 C:/Users/123/.codex/worktrees/tgsearch-consent-retest/tgbox、codex/tgsearch-consent-retest，读docs/search-quality/ANALYTICS-PRIVACY.md与STATE.md；同意四项GRANTED、撤回/不同意四项DENIED。网站默认状态与GTM自动采集仍待办，A3整体未完，未部署。原始证据在前核验树tgsearch-analytics-privacy/tgbox的.scratch/a3/cmp2-*。

2026-12-20 20:41 UTC [PR #222](https://github.com/forfreek/tgbox/pull/222)追加复测：站主配置后的Consent Mode同意四项GRANTED、重新选择不同意后四项DENIED，映射已生效。恢复tgsearch-analytics-privacy/tgbox的docs/search-quality/ANALYTICS-PRIVACY.md、STATE.md；剩余网站默认状态与自动采集控制，A3仍进行中，未改源码或部署。

2026-12-20 [PR #222](https://github.com/forfreek/tgbox/pull/222)追加CMP实测：窗口、同意/拒绝/撤回TCF变化有效，Google已有自动页脚入口；Consent Mode四项仍未配置、未选择已有GA4请求/Cookie，A3仍待联动。恢复tgsearch-analytics-privacy/tgbox、codex/tgsearch-analytics-privacy的docs/search-quality/ANALYTICS-PRIVACY.md与STATE.md。本轮仅核验记录，未改生产配置或部署。

2026-12-20 A3站内修订已提交[草稿PR #222](https://github.com/forfreek/tgbox/pull/222)，实现c544b6e，依赖#221/fa691ae。恢复 C:/Users/123/.codex/worktrees/tgsearch-analytics-privacy/tgbox、codex/tgsearch-analytics-privacy，读该树docs/search-quality/ANALYTICS-PRIVACY.md、STATE.md、MEMORY.md。三语独立隐私与关于页说明，129项构建/繁体、8项共享回归、Web类型及6份产物核验通过；Google配置、CMP与同意四路径仍待授权验证，A3整体未完成，未合并部署、不等待CI。

2026-12-20 A3站内隐私披露与统计数据流核对，见[A3](search-quality/ANALYTICS-PRIVACY.md)、[状态](search-quality/STATE.md)。树C:/Users/123/.codex/worktrees/tgsearch-analytics-privacy/tgbox，codex/tgsearch-analytics-privacy，依赖#221/fa691ae。三语独立隐私稿、关于页说明，129项构建/繁体与8项统计回归、Web类型及6份产物核验通过。Google自动采集/CMP配置与四路径仍待授权验证，A3未整体完成，未合并部署。

2026-12-20 A2已提交[草稿PR #221](https://github.com/forfreek/tgbox/pull/221)，实现6353dbd，依赖#220/e294347。恢复 C:/Users/123/.codex/worktrees/tgsearch-feedback-review/tgbox、codex/tgsearch-feedback-review，读该树docs/search-quality/FEEDBACK-REVIEW.md、STATE.md、MEMORY.md。推广/横幅按站主已处理，仅保留一个公告；剩余反馈63项单元/集成、15项Edge和4项生产只读检查通过。仅文档，未改公告或部署，未发送真实反馈/通知，不等待CI，下一A3。

2026-12-20 A2按站主确认收尾：推广/首页横幅已处理，仅保留一个公告；只回归现有反馈链路。见[A2记录](search-quality/FEEDBACK-REVIEW.md)、[状态](search-quality/STATE.md)。树C:/Users/123/.codex/worktrees/tgsearch-feedback-review/tgbox，codex/tgsearch-feedback-review，依赖#220/e294347。63项单元/集成、15项Edge交互与4项生产只读入口通过；未改公告、配置或部署。下一A3。

2026-12-20 C8已提交[草稿PR #220](https://github.com/forfreek/tgbox/pull/220)，实现7942ab6，base=main7840e92。恢复 C:/Users/123/.codex/worktrees/tgsearch-tag-pagination/tgbox、codex/tgsearch-tag-pagination，读该树docs/search-quality/TAG-PAGINATION.md、STATE.md、MEMORY.md。10对17列表21页集合及三语21项边界通过，保留原URL/索引/内链；6项新工具、11项基线与6项分页回归通过。未合并部署，不等待CI，下一A2；GSC重抓仍待观察，原树用户修改保留。

2026-12-20 C8最终线上结果：主集合21页及三语21项边界全部通过；正常分页自指canonical且入图，薄标签/latest为noindex，越界与/1/返回404，响应头无额外索引排除。Google地图440，未改变生产规则。


2026-12-20 C8首批标签与分页复核，恢复[C8记录](search-quality/TAG-PAGINATION.md)、[状态](search-quality/STATE.md)、[记忆](search-quality/MEMORY.md)。树C:/Users/123/.codex/worktrees/tgsearch-tag-pagination/tgbox，codex/tgsearch-tag-pagination，基于main7840e92；10对17列表21页真实集合，全部保留原URL与索引，不做批量跳转。新增离线工具6项/旧基线11项/分页6项通过，未部署，下一A2；Google重抓另待观察。


2026-12-20 发布记录 [PR #219](https://github.com/forfreek/tgbox/pull/219)，文档分支 codex/tgsearch-batch-release，恢复树 C:/Users/123/.codex/worktrees/tgsearch-batch-release/tgbox。本批 #210–#217 已合并上线，生产源码 ed2dcff，部署与 main CI 成功；42 项线上检查及 21 个浏览器场景通过。详见该树 docs/search-quality/BATCH-RELEASE.md、STATE.md、MEMORY.md。未提交 AdSense 复审；原工作树用户修改保留。

2026-12-20本批8个PR #211–#217/#210已正常合并部署，最终源码ed2dcff，Web50634509027与main CI50634508920成功，Worker2121f79d-59cb-4062-9097-53dd715e20db。42项HTTP/21线上网络场景及三语导航通过，Google地图440。恢复[发布](search-quality/BATCH-RELEASE.md)、[状态](search-quality/STATE.md)、[记忆](search-quality/MEMORY.md)，树C:/Users/123/.codex/worktrees/tgsearch-batch-release/tgbox、codex/tgsearch-batch-release；C8/A2/A3仍待交付，未申请AdSense复审。

2026-12-20用户授权本批正常合并部署，见[发布记录](search-quality/BATCH-RELEASE.md)、[状态](search-quality/STATE.md)、[记忆](search-quality/MEMORY.md)。#211–#217已合并且内容Web发布成功，独立A1 #210在新树 C:/Users/123/.codex/worktrees/tgsearch-ad-release-resolution/tgbox、codex/tgsearch-ad-release-resolution合main82e05ec，173项回归及全仓检查通过，待最终发布。原任务与原A1树未提交修改保留。

2026-12-20 草稿 [PR #218](https://github.com/forfreek/tgbox/pull/218)，base=main cd73464，实现edf553a；已打开页面保持显示修复，三语定向Edge夹具/Biome/diff通过，无新增请求或依赖；完整端到端和生产发布未执行，切换空窗另列待办。


2026-12-20 按用户确认修复已打开页面到期消失：移除浏览器端有效期隐藏及计时器，已渲染卡片保持至刷新/导航，包含后台切回及BFCache恢复；服务端过期/禁用/版本校验保持，新请求仍最多一次KV、无D1。旧页面不保证15分钟内撤销或自动更新，优先于先前浏览器到期隐藏约定。无新增依赖/轮询/Cloudflare请求及调度变更。三语系统Edge定向夹具通过（16分钟模拟、pageshow、暂停、移除、请求0/运行异常0）；Biome/diff通过，完整Astro端到端及线上发布未执行，交CI/后续授权。发布切换空窗仍待单独修复。独立工作树home-featured-retain-open/tgbox，分支codex/home-featured-retain-open，base main cd73464。

2026-12-20 C7 [草稿PR #217](https://github.com/forfreek/tgbox/pull/217)，实现55424f0，base=#216/66b7425，首页及相关页三语指南入口已推送；恢复[交付](search-quality/GUIDE-LINKS.md)、[状态](search-quality/STATE.md)。128项回归、全仓检查、168视口及无JS/键盘通过，未合并部署，下一C8。

2026-12-20 C7首页与内链实现及验收，见[交付](search-quality/GUIDE-LINKS.md)、[状态](search-quality/STATE.md)、[记忆](search-quality/MEMORY.md)。树C:/Users/123/.codex/worktrees/tgsearch-guide-links/tgbox，codex/tgsearch-guide-links，依赖#216/66b7425；三语任务入口、总览及相关详情指南，英文缺译用真实译文替代，128项回归、全仓检查、168视口及无JS/键盘通过，未部署。

2026-12-20本批核对修补[草稿PR #216](https://github.com/forfreek/tgbox/pull/216)，实现c99d49f/2bc9e87，base=#215/cf80e4f，恢复[核对](search-quality/PREFLIGHT.md)与[状态](search-quality/STATE.md)。172项合并态回归、最终全仓检查与189浏览器视口/12无JS正文通过，源码等值核验完成，未合并部署；C7等后续节点保留。

2026-12-20本批发布前核对及浏览器修补完成，见[核对](search-quality/PREFLIGHT.md)、[状态](search-quality/STATE.md)、[记忆](search-quality/MEMORY.md)。树C:/Users/123/.codex/worktrees/tgsearch-release-preflight/tgbox，codex/tgsearch-release-preflight，父#215/cf80e4f；六个PR已有CI成功，172项单元/构建、最终pnpm check与189视口/12篇无JS正文通过，修正平板/加粗/焦点，未部署。C7/C8/A2/A3仍待交付。

2026-12-20 C6 [草稿PR #215](https://github.com/forfreek/tgbox/pull/215)，实现c81aac4，依赖#214/066d660，现有找频道指南三语修订已推送。恢复[交付](search-quality/CHANNEL-GUIDE.md)、[状态](search-quality/STATE.md)，未合并部署；C5按用户确认已有指南跳过重复新增。

2026-12-20 C6现有找频道指南三语修订，见[来源及交付](search-quality/CHANNEL-GUIDE.md)、[状态](search-quality/STATE.md)、[记忆](search-quality/MEMORY.md)。工作树 C:/Users/123/.codex/worktrees/tgsearch-channel-guide/tgbox，codex/tgsearch-channel-guide，依赖C4 #214/066d660。C5按用户确认已有指南跳过重复新增，不覆盖原文或摘要；C6繁中/构建127项及类型检查通过，未部署。

2026-12-20 C4 [草稿PR #214](https://github.com/forfreek/tgbox/pull/214)，实现93a6f28，base=#213/89f0764，三语指南与分类入口已推送，来源和边界见[交付](search-quality/GROUP-ADMIN.md)，未合并或部署。下条为创建PR前记录。

2026-12-20 C4 群管理机器人三语独立指南，见[交付及来源](search-quality/GROUP-ADMIN.md)、[状态](search-quality/STATE.md)、[记忆](search-quality/MEMORY.md)。工作树 C:/Users/123/.codex/worktrees/tgsearch-group-admin-guide/tgbox，codex/tgsearch-group-admin-guide，依赖#213/89f0764；不覆盖既有摘要，无授权测试群按官方文档对照。146项单元/构建及类型检查通过，未部署。

2026-12-20 C3 排行可复算变化示例三语[草稿PR #213](https://github.com/forfreek/tgbox/pull/213)，见[交付](search-quality/RANK-REVIEW.md)、[状态](search-quality/STATE.md)、[记忆](search-quality/MEMORY.md)。工作树 C:/Users/123/.codex/worktrees/tgsearch-rank-review/tgbox，codex/tgsearch-rank-review，沿交付链堆叠#212/09f0c13；两条公开数据复算一致，143项单元/构建及类型检查通过，未部署。

2026-12-20 C2 AI交流群选择指南三语[草稿PR #212](https://github.com/forfreek/tgbox/pull/212)，见[交付](search-quality/AI-GROUPS.md)、[状态](search-quality/STATE.md)、[记忆](search-quality/MEMORY.md)。工作树 C:/Users/123/.codex/worktrees/tgsearch-ai-group-guide/tgbox，codex/tgsearch-ai-group-guide，依赖#211/1856ac8的原生繁中能力；三项公开来源有界核对，123项单元/构建及类型检查通过，未部署。

2026-12-20 C1 #211补齐完整英文与台湾繁中独立稿，见[三语交付](search-quality/LANGUAGES.md)、[状态](search-quality/STATE.md)。119项单元/构建及类型检查通过，未部署。C2另树tgsearch-ai-group-guide/tgbox、codex/tgsearch-ai-group-guide复用此原生本地化能力，依赖#211堆叠交付，原始公开资料已部分核对，未验证内容保留边界。

2026-12-20 C1 #211按最终澄清改为十个中文搜索词的全组汇总表，单词例子移除，实际分母及未知数保留，Argo英文另列。见[交付](search-quality/SEARCH-BOTS.md)、[状态](search-quality/STATE.md)。60份记录重算一致，纯内容改动未上线。

2026-12-20 C1 #211数据段按澄清精简为查询结果相关分布和本次准确度百分比，去掉附加解读。口径及结果见[交付](search-quality/SEARCH-BOTS.md)、[状态](search-quality/STATE.md)，纯文字调整未上线。

2026-12-20 C1 #211补少量搜索质量数据，六份单项回读核对，在五个工具段落给查询实例，保留未知和语言条件，不写整体准确率。见[交付](search-quality/SEARCH-BOTS.md)、[状态](search-quality/STATE.md)。仅内容追加，未上线。

2026-12-20 C1 #211按用户手稿删标记并排版：删除验证FAQ，海搜已由用户确认站内启用并补链接，顺序快搜/海搜/你搜/中文索引/Argo。见[状态](search-quality/STATE.md)、[交付](search-quality/SEARCH-BOTS.md)。用户新增补充来源区别记录于[编辑审核](search-quality/SEARCH-BOTS-EDITORIAL.md)，未部署。

2026-12-20 C1 #211按正式写作要求重写“Telegram 搜索机器人怎么选？快搜、你搜与 Argo 实测对比”，SEO信息及非发布审核见[编辑审核](search-quality/SEARCH-BOTS-EDITORIAL.md)，恢复[状态](search-quality/STATE.md)。保留实际差异、条件与异常，纯内容追加，未上线。工作树与分支沿用下条。

2026-12-20 C1 #211追加访客版终稿“在 Telegram 找频道和群组，试试这几个搜索机器人”，按用户反馈改用具体情境自然讲述，去掉报告表格和编号教程。恢复[交付修订](search-quality/SEARCH-BOTS.md)、[状态](search-quality/STATE.md)。工作树和分支沿用下条，精简稿107项构建通过，终稿纯文案单独做同步及链接检查；尚未部署。

2026-12-20 C1 搜索机器人比较文章[草稿 PR #211](https://github.com/forfreek/tgbox/pull/211)，见[交付](search-quality/SEARCH-BOTS.md)、[状态](search-quality/STATE.md)。工作树 C:/Users/123/.codex/worktrees/tgsearch-search-bots-review/tgbox，codex/tgsearch-search-bots-review。依据用户提供的60次实测，快搜优先、你搜其次，机器人链接站内化；海搜404暂不链接。check及107项构建回归通过，尚未部署，不等待CI；A1 #210 为独立节点。

2026-12-20 A1 广告资格与验证分离见[交付](search-quality/ADSENSE.md)、[状态](search-quality/STATE.md)。工作树 C:/Users/123/.codex/worktrees/tgsearch-ad-eligibility/tgbox，codex/tgsearch-ad-eligibility。24单测、103构建与12浏览器场景通过，尚未部署。

2026-12-20 S3 已完成上线、GSC提交切换与旧路由生产退役。恢复[状态](search-quality/STATE.md)、[发布](search-quality/RELEASE.md)、[清理](search-quality/CLEANUP.md)。PR #207/#208 已合并，复用工作树当前分支 codex/tgsearch-sitemap-verified。

2026-12-20 Google 旧专属地图路由清理见[说明](search-quality/CLEANUP.md)、[状态](search-quality/STATE.md)。复用工作树 C:/Users/123/.codex/worktrees/tgsearch-sitemap-release/tgbox，当前分支 codex/tgsearch-sitemap-cleanup。新地图已上线及成功读取，清理代码待发布。

2026-12-19 S3 Google 地图已发布及提交，GSC 成功读取431，两条旧提交已移除。恢复[状态](search-quality/STATE.md)、[发布记录](search-quality/RELEASE.md)。工作树 C:/Users/123/.codex/worktrees/tgsearch-sitemap-release/tgbox。旧文件清理与收录观察尚待后续。

2026-12-19 S2 单文件 Google 地图与语言关联见[交付](search-quality/SITEMAP.md)、[状态](search-quality/STATE.md)。工作树 C:/Users/123/.codex/worktrees/tgsearch-google-sitemap/tgbox，codex/tgsearch-google-sitemap，依赖 #205。未部署或修改 GSC。

2026-12-19 TGsearch 收录、内容质量与 AdSense 新方案见[状态](search-quality/STATE.md)、[计划](search-quality/PLAN.md)、[记忆](search-quality/MEMORY.md)。S1 实施见[交付](search-quality/BASELINE.md)，工作树 C:/Users/123/.codex/worktrees/tgsearch-index-baseline/tgbox。旧 Google 核心地图记录保留为历史。

2026-12-19 用户授权合并收尾：#200（90f8b97）、#201（72fe3ae）、#202（9d70b5d）已依次普通合并main，#203已改base=main，作为最后配置及实机记录节点提交合并。10:40 UTC线上独立读回：enabled/published均1，JOBS1/CONFIRM1/诊断0；Cron已刷新generation18，新活动构建6f56cb6d，安全期限有效。iPhone12/iOS26/Chrome三语用户自测无问题已记录。继续公开测试，不自动关闭；最终合并提交及CI/发布状态以GitHub实时记录为准。本次不重复整套测试、不修改生产数据。


2026-12-19 实机反馈已收到：用户在 iPhone 12 / iOS 26 / Chrome 测试简体、繁体、英文，目前未遇到问题。记为单台真实iPhone的用户自测反馈，未单独量化五项操作或性能指标，不扩展为Android/Safari验证。与既有单资源撤销实测合并，先前请求的两项验收已有对应证据；继续按授权公开测试，不执行关停或额外部署。追加至草稿PR #203。


2026-12-19 草稿 [PR #203](https://github.com/forfreek/tgbox/pull/203)，base=codex/home-featured-final-acceptance（#202），实现22bc276；线上精选及JOBS已持续开启，三语30张冒烟通过。配置源码同步1待合并；不自动关闭，实机结果待用户反馈。


2026-12-19 用户授权持续公开测试，替代此前短期自动收尾：线上精选enabled=true/revision23、已发布generation12，三语首页均200/可见30张；JOBS1/CONFIRM1/诊断0保持，既有Cron持续刷新，不主动定时关闭。实机结果仍待用户反馈。源码同步JOBS1避免后续Admin部署覆盖线上设置，待PR合并；无额外全站构建。独立工作树home-featured-public-test/tgbox，codex/home-featured-public-test，依赖#202；恢复 [PUBLIC-TEST](home-featured/PUBLIC-TEST.md)。


2026-12-19 草稿 [PR #202](https://github.com/forfreek/tgbox/pull/202)，base=codex/home-featured-revocation（#201），记录5e679a1；单资源撤销通过并已关闭试验，真实手机结果待用户反馈，不能标记全部验收完成。


2026-12-19 单资源撤销已实测通过：同构建 f6d3529b/Web4d100f93，简体 @qumao 禁止后消失，三语仍各30张，SJC首次观察上界24.864秒；已恢复原五条人工规则，关闭并发布 revision21/generation11，三语首页200/隐藏0张、JOBS0/CONFIRM1/诊断0独立读回。用户确认可配合实机，但设备及五项结果尚未收到，实机门槛保留。独立工作树 home-featured-final-acceptance/tgbox，codex/home-featured-final-acceptance，依赖#201；恢复 [FINAL-ACCEPTANCE](home-featured/FINAL-ACCEPTANCE.md)。本节点无运行源码变更，无额外构建。


2026-12-19 草稿 [PR #201](https://github.com/forfreek/tgbox/pull/201)，base=codex/home-featured-confirm-live（#200），记录47295cf；同构建禁用撤销六次HTTP验证通过，单LAX观察上界最大76.539秒，已关闭精选/任务，长期确认保持。


2026-12-19 同构建禁用撤销通过：aa027ee5/Web c12e5e44全程一致，三语从各30张到隐藏0张，LAX首次观察上界最大76.539秒，早于旧包到期；仅六次GET，不代表全球传播。已恢复精选false/JOBS0，长期CONFIRM1保持。home-featured-revocation/tgbox，codex/home-featured-revocation，依赖#200，恢复 [REVOCATION](home-featured/REVOCATION.md)。实机及单资源撤下仍待办。


2026-12-19 发布记录草稿 [PR #200](https://github.com/forfreek/tgbox/pull/200)，base=main11bee469，记录4e9ef98；两次正常发布自动confirmed，最后revision14/活动/同次Web一致，精选及任务关闭、持续确认开启。


2026-12-19 #199已普通合并main11bee469；持续确认下两次正常发布50468730680/50469622916真实成功暂存并由Cron confirmed/attempts1。最新active=aa027ee5、revision14、generation2、精选false，与Web c12e5e44唯一100%版本一致；确认1/诊断和推荐任务0保持，三语完整HTTP200/隐藏通过。独立记录树home-featured-confirm-live/tgbox，codex/home-featured-confirm-live，恢复 [CONTINUOUS-VERIFIED](home-featured/CONTINUOUS-VERIFIED.md)。同构建撤销及真实手机仍未完成。


2026-12-19 草稿 [PR #199](https://github.com/forfreek/tgbox/pull/199)，base=main ba1dfea，实现233635d；持续确认线上已授权开启，源码配置固化待合并，必要5项/JSONC/Biome/链接/diff通过。推荐任务及展示仍关闭，下一正常发布确认尚待观察。


2026-12-19 用户授权长期确认：CI CANDIDATES=1，Admin CONFIRM=1已实际开启/独立读回；MANIFEST=0、诊断/推荐任务0、D1精选false保持。源码确认配置同步1待合并，已有Worker5项/目标JSONC/Biome通过；不额外构建，下一自然发布的自动确认尚待观察。工作树home-featured-confirm-always/tgbox，codex/home-featured-confirm-always，恢复 [CONTINUOUS-CONFIRM](home-featured/CONTINUOUS-CONFIRM.md)。


2026-12-19 草稿 [PR #198](https://github.com/forfreek/tgbox/pull/198)，base=codex/home-featured-live-acceptance（#197），实现a054f7d；手机导航复核/纵向触摸模拟2项通过，最终Biome/链接/diff通过。无布局及生产变更，同构建撤销操作单待线上执行。


2026-12-19 手机导航本地复核：home-featured-mobile-review/tgbox，codex/home-featured-mobile-review，依赖#197。390×667/900复现临时叠放，正常滚动后两行均可见；新增复核与既有纵向触摸模拟2项通过，截图已查看，无需布局改动。撤销同构建观察操作单已准备、尚未线上执行，见 [MOBILE-REVIEW](home-featured/MOBILE-REVIEW.md)。没有生产操作，真实手机仍待办。


2026-12-19 线上验收记录草稿 [PR #197](https://github.com/forfreek/tgbox/pull/197)，base=main，记录4332d91；真实试验已关闭、临时开关均0，12个线上样本及CPU证据已保存，剩余门槛见LIVE-ACCEPTANCE。


2026-12-19 短期线上验收已结束：#195/#196合并，实际50448668584严格确认新构建；后台启用/发布三语各30张约5分钟后关闭并发布空墓碑，Admin/CI临时开关均0。12个线上样本CLS0，首页CPU关闭1/4ms、精选12/20ms（中位/最大，各6条）；真实手机、导航覆盖与同构建撤销传播仍待办。恢复 [LIVE-ACCEPTANCE](home-featured/LIVE-ACCEPTANCE.md)，工作树home-featured-live-acceptance/tgbox，codex/home-featured-live-acceptance。


2026-12-19 草稿 [PR #196](https://github.com/forfreek/tgbox/pull/196)，base=codex/home-featured-confirm-verified（#195），验收实现e712603；7项发布安全/33项原生渲染/12项Edge交互通过，12个本地性能样本已留档。没有生产操作，真实手机/现场INP/线上CPU及KV仍待办，CI由用户反馈。


2026-12-19 本地必要验收：独立工作树 `C:/Users/123/.codex/worktrees/home-featured-acceptance/tgbox`，分支 `codex/home-featured-acceptance`，依赖 #195/1baff6a；恢复 [ACCEPTANCE](home-featured/ACCEPTANCE.md)。Core安全7项、原生HTMLRewriter集成33项、Edge定向交互12项通过；同构建12个本地性能样本CLS/动画请求均0。明确15分钟原始期限和离线终端边界；没有生产操作，线上CPU/KV、现场INP和真实手机仍待验收。


2026-12-19 发布记录草稿 [PR #195](https://github.com/forfreek/tgbox/pull/195)，base=main ca1e7b0，实现d01852e；真实CI→Admin严格确认首次成功，revision8/active/同次证据一致，所有演练开关0、精选false，完整三语HTML复核通过。

2026-12-19 首次严格确认真实贯通：home-featured-confirm-verified/tgbox，codex/home-featured-confirm-verified，main ca1e7b0；恢复 [STATE](home-featured/STATE.md) / [CONFIRM-VERIFIED](home-featured/CONFIRM-VERIFIED.md)。CI/Admin/D1/HTML独立一致、revision8，演练开关已恢复0，精选保持关闭。

2026-12-19 草稿 [PR #194](https://github.com/forfreek/tgbox/pull/194)，base=main e745630，实现53e12b4。合法头像v契约修补20项/Admin类型通过，修补未部署；0040/0041/Admin/CI暂存实际已完成但消费未启用，所有开关0，真实确认未验收。

2026-12-19 候选真实上线/头像契约修补：home-featured-avatar-proof/tgbox，codex/home-featured-avatar-proof，base main e745630；恢复 [STATE](home-featured/STATE.md) / [CONFIRM-ROLLOUT](home-featured/CONFIRM-ROLLOUT.md)。迁移/Admin和CI暂存完成，消费者未启用，合法头像v修补待CI，所有开关保持关闭。

2026-12-19 草稿 [PR #193](https://github.com/forfreek/tgbox/pull/193)，base=codex/home-featured-candidate（#192），实现92dfa1e。Admin严格消费代码节点必要18项/类型/构建通过，独立开关默认0；0040/0041及真实端到端演练尚未执行，精选关闭。

2026-12-19 Admin确认消费代码：home-featured-confirm-consumer/tgbox，codex/home-featured-confirm-consumer，依赖#192；恢复 [STATE](home-featured/STATE.md) / [CONFIRM-CONSUMER](home-featured/CONFIRM-CONSUMER.md)。18项必要验证/类型/构建通过，默认关闭，尚未生产迁移部署。

2026-12-19 草稿 [PR #192](https://github.com/forfreek/tgbox/pull/192)，base=codex/home-featured-access-check（#191），实现49b4bc0。候选生产者必要9项/类型/格式通过，0040未生产迁移、入口默认关闭；Admin消费下一节点。

2026-12-19 候选暂存入口：home-featured-candidate/tgbox，codex/home-featured-candidate，依赖#191；恢复 [STATE](home-featured/STATE.md) / [CANDIDATE](home-featured/CANDIDATE.md)。仅默认关闭的CI生产者，0040及Admin消费者未上线，精选关闭。

2026-12-19 草稿 [PR #191](https://github.com/forfreek/tgbox/pull/191)，base=codex/home-featured-delta-release（#190），实现b2bf00d；真实三语可达性通过，探针/任务0独立读回，自动确认闭环待开发。

2026-12-19 Admin可达性实测：home-featured-access-check/tgbox，codex/home-featured-access-check，依赖#190；恢复 [STATE](home-featured/STATE.md) / [ACCESS-CHECK](home-featured/ACCESS-CHECK.md)。真实三语探针通过并已恢复0，精选关闭；确认闭环待开发。

2026-12-19 发布记录草稿 [PR #190](https://github.com/forfreek/tgbox/pull/190)，base=main，实现ce9d228；实际生产迁移/部署已完成，精选保持关闭，HTTP完整正文核验因网络超时待办。

2026-12-19 实际增量上线：工作树home-featured-delta-release/tgbox，分支codex/home-featured-delta-release，main3dde049；恢复 [STATE](home-featured/STATE.md) / [RELEASE-DELTA](home-featured/RELEASE-DELTA.md)。四PR合并/备份/0038—0039/Admin及最终Web部署完成，精选保持关闭。

2026-12-19 草稿 [PR #188](https://github.com/forfreek/tgbox/pull/188)，base=codex/home-featured-reuse（#187），实现c678340。必要41项/类型/格式/76专题链接/diff通过；未迁移部署，CI由用户反馈。

2026-12-19 最新变化增量：独立工作树 home-featured-delta/tgbox，codex/home-featured-delta，依赖 #187；恢复 [STATE](home-featured/STATE.md) / [DELTA](home-featured/DELTA.md)。必要验证通过，未迁移部署；16层压实及性能待办见说明。

草稿 [PR #187](https://github.com/forfreek/tgbox/pull/187)，base=codex/home-featured-evidence-cost（#185），实现0ccef94。无变化清单复用节点；必要验证通过，未迁移/部署，开发CI由用户反馈。

无变化部署复用节点：codex/home-featured-reuse，独立工作树 home-featured-reuse/tgbox，依赖 #185；恢复 [STATE](home-featured/STATE.md) / [REUSE](home-featured/REUSE.md)。必要验证通过，未迁移或部署；有变化时逐条增量仍待办。

草稿[PR #185](https://github.com/forfreek/tgbox/pull/185)，base=codex/home-featured-confirm-release（#184），实现e32910c；2026-12-11核验。尚未部署，CI由用户反馈。

成本节点进一步将大HTML证据归档设为手动显式导出、默认关闭；正常发布只保留manifest/小回执，显式导出再按必要文件减包。未部署，D1策略/证明门槛未改；恢复COST/STATE。

2026-12-11 发布证明成本与减包：独立工作树 `C:/Users/123/.codex/worktrees/home-featured-evidence-cost/tgbox`，分支codex/home-featured-evidence-cost，依赖#184；恢复[STATE](home-featured/STATE.md)/[COST](home-featured/COST.md)。必要证据精确打包、本机同构建样本减12.15%，D1写入策略未变，未部署；仍先验证现有Admin云端可达性，精选关闭。

现有Admin只读探针草稿[PR #184](https://github.com/forfreek/tgbox/pull/184)，base=main，实现7d284ae；180项本地/类型/构建通过，默认关闭且未部署。复用独立工作树home-featured-controlled-confirm的新分支codex/home-featured-confirm-release，恢复STATE/CONFIRM-RELEASE。

现有Admin只读可达性诊断已开发，独立门禁默认关闭、复用原Cron，Admin180项/类型/构建通过；尚未生产部署，不证明云端可达，也不激活清单。当前分支codex/home-featured-confirm-release，恢复STATE/CONFIRM-RELEASE。

2026-12-11 #183上线与新构建确认：复用 `C:/Users/123/.codex/worktrees/home-featured-controlled-confirm/tgbox`，新记录分支codex/home-featured-confirm-release；恢复[STATE](home-featured/STATE.md)/[CONFIRM-RELEASE](home-featured/CONFIRM-RELEASE.md)。Web48718335870成功，正式CLI确认6408条；精选仍关闭。用户未同意常驻本机或新服务器，下一步优先验证既有Admin Worker/Cron能否承接严格确认，当前不保证可行、不安装后台组件。

受控首次确认与导入修补草稿[PR #183](https://github.com/forfreek/tgbox/pull/183)，base=main，实现46d3202；活动清单真实确认成功，脚本修补待CI/合并，精选仍关闭，恢复见STATE/CONTROLLED-CONFIRM。

2026-12-11 首页精选受控清单确认成功：最新工作树 `C:/Users/123/.codex/worktrees/home-featured-controlled-confirm/tgbox`，分支codex/home-featured-controlled-confirm；先读[STATE](home-featured/STATE.md)/[CONTROLLED-CONFIRM](home-featured/CONTROLLED-CONFIRM.md)。#182合并、Web48714264672成功，本机严格确认6405条并独立读回；保留Bot Fight，模块/任务仍关闭。远端SQL导入解析修补本地通过但未合并，持续自动化与完整生产验收仍待后续。

受控环境交接草稿[PR #182](https://github.com/forfreek/tgbox/pull/182)，base=main，实现78ae82d；12项本地测试通过，CI用户反馈，证据交接尚未生产发布。

2026-12-11 首页精选受控环境交接：恢复 `C:/Users/123/.codex/worktrees/home-featured-probe-release/tgbox`，分支codex/home-featured-probe-release；先读[STATE](home-featured/STATE.md)/[PROBE-RELEASE](home-featured/PROBE-RELEASE.md)。诊断已上线并证明Bot Fight挑战，用户选择保留防护；开发真实部署证据/静态文件交接，尚未上线，清单/精选仍关闭。

清单探针诊断草稿[PR #181](https://github.com/forfreek/tgbox/pull/181)，依赖#180，实现ab15cad；两次生产确认失败后恢复关闭，诊断修补未上线，恢复见STATE/MANIFEST-RELEASE。

2026-12-11 首页精选清单确认阻塞：恢复 `C:/Users/123/.codex/worktrees/home-featured-manifest-release/tgbox`，分支codex/home-featured-manifest-release，依赖#180；先读[STATE](home-featured/STATE.md)/[MANIFEST-RELEASE](home-featured/MANIFEST-RELEASE.md)。两次Web部署后严格探针拒绝，清单未激活，确认开关退回0；精选/任务仍关闭，仅增强错误诊断，不改WAF或跳过证明。

构建证明上线记录草稿[PR #180](https://github.com/forfreek/tgbox/pull/180)已建立，目标固定为forfreek/tgbox的main，无冲突；误投上游TGrpg/tgbox的#11已关闭且未合并。恢复codex/home-featured-proof-release工作树的STATE；后续gh PR操作显式指定`--repo forfreek/tgbox`，不合并上游来消除误投冲突。

2026-12-11 首页精选构建证明修补已上线：最新工作树 `C:/Users/123/.codex/worktrees/home-featured-proof-release/tgbox`，分支 `codex/home-featured-proof-release`；先读[STATE](home-featured/STATE.md)/[BUILD-PROOF-RELEASE](home-featured/BUILD-PROOF-RELEASE.md)。#178/#179合并、仅Web48600117947成功；两轮三语实际探针/另15项HTTP通过，清单确认/精选/任务仍关闭，Admin/Bot与AI设置保持。后续按授权放行清单及首次推荐发布。

构建证明修补草稿[PR #179](https://github.com/forfreek/tgbox/pull/179)，依赖记录#178；实现8f09de0、本地154项通过，CI由用户反馈，修补未生产发布。

2026-12-11 首页精选构建证明修复：最新工作树 `C:/Users/123/.codex/worktrees/home-featured-build-proof/tgbox`，分支 `codex/home-featured-build-proof`，依赖#178；先读[STATE](home-featured/STATE.md)/[BUILD-PROOF](home-featured/BUILD-PROOF.md)。关闭态生产已发布，修补尚未上线；模块、执行和清单确认继续关闭。

首页精选2026-12-11关闭态发布记录草稿[PR #178](https://github.com/forfreek/tgbox/pull/178)，仅脱敏文档；启用阻塞另行修复，恢复见下文STATE。

2026-12-11 首页精选关闭态已生产发布：最新工作树 `C:/Users/123/.codex/worktrees/home-featured-release/tgbox`，分支 `codex/home-featured-release`；先读[STATE](home-featured/STATE.md)/[RELEASE-DISABLED](home-featured/RELEASE-DISABLED.md)。0035–0037、#168–#177合并、Web/Admin发布及14项HTTP检查完成，模块/任务/清单确认仍关闭，Bot及AI配额保持；启用前须修复降级删除构建标识的确认阻塞。

2026-12-06 卡片语言修补#166已发布：恢复[CARD-LANGUAGE](ai-summary/CARD-LANGUAGE.md)/[STATE](ai-summary/STATE.md)，工作树不变、记录分支codex/manual-intro-card-language-release。main代码ac1d8ec，Web47661106968成功，三语clipsaverhubbot卡片及详情核验通过；仅Web，运行配置保持。

2026-12-06 人工正文卡片语言一致性：恢复[AI摘要STATE](ai-summary/STATE.md)/[CARD-LANGUAGE](ai-summary/CARD-LANGUAGE.md)，工作树`C:/Users/123/.codex/worktrees/manual-intro/tgbox`、分支`codex/manual-intro-card-language`。卡片补读当前locale的公开正文，测试/上线状态见STATE。

2026-12-06 人工三语正文已合并部署：恢复 `C:/Users/123/.codex/worktrees/manual-intro/tgbox`（`codex/manual-intro-release`）[STATE](ai-summary/STATE.md) / [发布记录](ai-summary/MANUAL-INTRO-RELEASE.md)。0034、Admin47655141414/Web47655475032及11项线上检查通过，AI关闭状态和原额度保持。真实供稿/受认证编辑待点验，整体模板清理仅文档待办。

2026-12-06 人工三语正文与详情页渐进替换：工作树 `C:/Users/123/.codex/worktrees/manual-intro/tgbox`，恢复 [AI摘要STATE](ai-summary/STATE.md) / [人工正文计划及后续模板清理入口](ai-summary/MANUAL-INTRO.md)。草稿#161→#162→#163→#164按序交付；外部供稿及翻译、后台版本发布，自动链路保持。未生产迁移、合并、部署；整体模板清理仅文档待办。

2026-12-02 健康通知PR #109已合并，0028/Bot已生产发布，16:30真实Cron通知首次投递成功；最新本地发布工作树（路径已脱敏），分支 codex/health-notifications-release。恢复 [STATE](health-check/STATE.md#2026-12-02-通知链生产发布) 与 [发布记录](health-check/NOTIFICATIONS-RELEASE.md)；下方开发记录为历史。

验证码ready上线记录草稿[PR #125](https://github.com/forfreek/tgbox/pull/125)，仅文档；代码#124已合并发布，真实挑战/三端验收仍保留。

2026-12-03 10:47验证码ready修补#124已上线，最新记录分支codex/report-turnstile-ready-release复用C:/Users/123/tgbox-report-turnstile-ready。先读[STATE](entry-report/STATE.md)及[修补发布记录](entry-report/TURNSTILE-READY-RELEASE.md)：修补/main CI及Web部署通过，线上新资产无.ready调用，用户开关/密钥绑定/额度保持，真实验证码及三端点验仍待进行。

验证码ready修补草稿[PR #124](https://github.com/forfreek/tgbox/pull/124)，base=main；7项单测、15项Edge E2E、Web类型通过，生产未合并部署。

2026-12-03验证码加载修补最新入口C:/Users/123/tgbox-report-turnstile-ready，分支codex/report-turnstile-ready。先读[STATE](entry-report/STATE.md)及[TURNSTILE-READY](entry-report/TURNSTILE-READY.md)：async脚本错误调用ready导致验证框无法渲染，已本地复现修补，生产合并/部署尚待授权。用户已自行开启反馈/验证码，旧关闭态发布记录不能当当前状态。

生产关闭态发布脱敏记录草稿[PR #123](https://github.com/forfreek/tgbox/pull/123)，仅文档；部署及线上检查已完成，反馈仍关闭。

2026-12-03生产关闭态发布完成：恢复C:/Users/123/tgbox-entry-report-release，分支codex/entry-report-release。先读[STATE](entry-report/STATE.md)及[RELEASE-DISABLED](entry-report/RELEASE-DISABLED.md)：主库0029—0033、依赖合并、Web/Admin/Bot部署与11项HTTP检查完成；反馈/验证码保持关闭，最终main CI通过。后台实际Access302、三端/验证码/实际CPU等未验收边界明确保留。

迁移演练交付草稿[PR #122](https://github.com/forfreek/tgbox/pull/122)，依赖#121；生产关闭态发布仍按明确授权执行。

2026-12-03最新：本地真实备份迁移演练已完成，工作树C:/Users/123/tgbox-entry-report-rehearsal，分支codex/entry-report-rehearsal，依赖#121。先读[STATE](entry-report/STATE.md)和[MIGRATION-REHEARSAL](entry-report/MIGRATION-REHEARSAL.md)。旧业务数据与结构保持，生产未迁移/恢复/部署，下一节点按关闭态发布边界授权。

备份交付草稿[PR #121](https://github.com/forfreek/tgbox/pull/121)，base为#120；恢复入口与验证限制见下文及BACKUP。

2026-12-03备份节点最新入口C:/Users/123/tgbox-entry-report-backup，分支codex/entry-report-backup，依赖#120。先读[STATE](entry-report/STATE.md)及[BACKUP](entry-report/BACKUP.md)：主D1完整导出及两次本地恢复验证完成，私有文件在仓库外；FTS导出不能直接导回D1，发布前刷新书签和备份，未生产迁移/恢复/部署。

2026-12-03最新：集成草稿#120的0f0e982已通过Linux全仓CI47006467627，工作树C:/Users/123/tgbox-entry-report-integration。先读[STATE](entry-report/STATE.md)和[INTEGRATION](entry-report/INTEGRATION.md)，后续生产操作按PREFLIGHT/RELEASE，未合并部署。

2026-12-03失效反馈节点5恢复 C:/Users/123/tgbox-entry-report-verification，分支codex/entry-report-verification，依赖#115。先读[STATE](entry-report/STATE.md)，隔离SQL/耗时与清理约束见[PERFORMANCE](entry-report/PERFORMANCE.md)，待授权发布操作与未放行门槛见[RELEASE](entry-report/RELEASE.md)。未生产操作，PR/测试以STATE为准。

2026-12-02失效反馈节点4独立草稿[PR #115](https://github.com/forfreek/tgbox/pull/115)，工作树C:/Users/123/tgbox-entry-report-admin，分支codex/entry-report-admin，依赖节点3草稿#114。先读[STATE](entry-report/STATE.md)，后台开关/分页/原子审计/通知重试与权限验收见[ADMIN](entry-report/ADMIN.md)，步骤见[PLAN](entry-report/PLAN.md)。f38427b的Linux全仓CI46887301705通过，随后仅补记录；节点5待指示，生产未变更。

2026-12-02 健康异常通知链修复草稿 [PR #109](https://github.com/forfreek/tgbox/pull/109)，工作树 C:/Users/123/tgbox-health-notifications，分支 codex/health-notifications。恢复先读 [健康检查STATE](health-check/STATE.md#2026-12-02-健康异常通知链)，阈值与上线操作单见 [NOTIFICATIONS](health-check/NOTIFICATIONS.md)。实现80e877d的Linux全仓CI46835156588通过。本节点仅开发交付，未生产迁移、合并、部署或发送真实消息。

2026-11-28搜索分析最终验收工作树C:/Users/123/tgbox-search-analytics-verification；恢复[STATE](search-analytics/STATE.md)，报告[VERIFICATION](search-analytics/VERIFICATION.md)、待确认[发布操作单](search-analytics/RELEASE.md)、当前[技术债](search-analytics/DEBT.md)。生产未修改；工具扫描ACL限制和真实站点验收门槛明确保留。

2026-11-28搜索分析阶段五工作树C:/Users/123/tgbox-search-analytics-admin，先读[STATE](search-analytics/STATE.md)、[Admin报告](search-analytics/ADMIN.md)及05约束。八视图本地完成，PR/CI以状态记录为准；生产未修改。

2026-11-28 搜索分析阶段四位于 `C:/Users/123/tgbox-search-analytics-publication`，恢复先读[STATE](search-analytics/STATE.md)、[阶段报告](search-analytics/PUBLICATION.md)和当前阶段约束。已本地接入聚合/KV/gate/清理，生产未修改；PR/CI按状态核验。

2026-11-28 搜索分析阶段三接入工作树 `C:/Users/123/tgbox-search-analytics-collection`，恢复先读 [STATE](search-analytics/STATE.md) 和 [采集实施报告](search-analytics/COLLECTION.md)。本地三入口及19项浏览器测试已验证；PR/CI见状态，生产未变更。

2026-11-25 详情页三语开场精简见[内容工作状态](content-review/STATE.md#2026-11-25-详情页三语开场)和[文案项目记忆](content-review/MEMORY.md)。

2026-11-25 手写三语摘要及单击发布见 [AI 摘要状态](ai-summary/STATE.md) 与 [后台手写流程](ai-summary/ADMIN.md#手写三语摘要)。

2026-11-24 最新自动发布时序修补PR #79已部署Worker/Admin，105项及全仓CI45409126181通过；settings/131人工记录/认证保持，无新推理。恢复 `tgbox-ai-summary-auto-publish` 的STATE及AUTO-PUBLISH构建期间更新保护；记录证据仅按需读取。

2026-11-24 自动发布上线复核发现构建期间AI变更的dirty时间戳问题，最新分支codex/ai-summary-publication-dirty，恢复先读STATE及[AUTO-PUBLISH](ai-summary/AUTO-PUBLISH.md#构建期间更新保护2026-11-24)。已复现并修补、105项Worker测试通过，生产修补待核验；此前自动发布已上线，配额和观察范围不变。

2026-11-24 自动发布已上线，代码PR #77已合并，Worker/Admin/Web部署及配额、人工稿保护读回见[AUTO-PUBLISH](ai-summary/AUTO-PUBLISH.md#生产验收2026-11-24)。记录分支codex/ai-summary-auto-publish-records，工作树tgbox-ai-summary-auto-publish；当前触限等待，不增配额，新机器正向生产发布仍待恢复后观察。

2026-11-24 自动发布节点见[自动发布](ai-summary/AUTO-PUBLISH.md)，恢复先读[STATE](ai-summary/STATE.md)。最新授权取消机器摘要逐条人工审核；全局公开投影构建接入、人工保护及自动撤回已实现，本地专项通过，PR/生产部署待核验。工作树tgbox-ai-summary-auto-publish；配额保持线上最新值，勿恢复旧快照。

22:32全局自动生成已部署，scope=all且生成ID名单空，配额逐字段保持；证据见[GLOBAL](ai-summary/GLOBAL.md)及按需JSON。代码PR #76，观察至11-25晚；不要再用此前50条限制描述当前生成范围，也不要将预留台账叫作实际消耗。

全局生成PR #76，代码CI45194532044通过，生产全局部署已发起；最新核验查本工作树STATE与GLOBAL。配额字段读回与部署前完全一致，禁止把9500预留误称真实消耗。

最新全局自动生成及配额纠正见[GLOBAL](ai-summary/GLOBAL.md)，恢复先读[STATE](ai-summary/STATE.md)，工作树tgbox-ai-summary-global。用户取消50条生成限制，明确禁止改额度；只读当前800预留保持，9500仅为累计内部预留。all模式已实现并有89项测试，不代审批，全局部署待核验。

最新记录PR #75及自动化两天观察见[BATCH2](ai-summary/BATCH2.md)，先读STATE。22:07本批50条autoScan已开启，其余200 calls/800预留/100单次/1 attempt不变，观察至11-25晚；触限仅停新推理、次日08:00恢复，不是网站或扫描全停。

第二批已完成及两天自动化观察见[BATCH2](ai-summary/BATCH2.md)：38成功/11跳过/1失败，新增44调用；最新预算800/日，保持设置只开本批50条扫描。先读STATE，元数据证据按ID读取，不将19:03预算快照当最新设置。

最新新增第二批50条自主生成见[BATCH2](ai-summary/BATCH2.md)，先读[STATE](ai-summary/STATE.md)，工作树tgbox-ai-summary-batch2。#74已合并，Worker/Admin及配置已同步v8；新50条已入队，程序自主处理，不人工编辑或代批准。旧稿及展示名单保持，结果待核验，证据按需读取。

提示词边界候选草稿PR #74，代码入口tgbox-ai-summary-prompt-v8/apps/ai-summary/src/prompts.ts，恢复先读本工作树STATE及PROMPT-V8。生产保持v7，未部署候选或重新回填50条。

最新提示词边界增补见[PROMPT-V8](ai-summary/PROMPT-V8.md)，先读[STATE](ai-summary/STATE.md)。工作树tgbox-ai-summary-prompt-v8；加入整体介绍/不列单篇片名边界并修正示例，#1940定向实测改善，C6仍有归纳限制。当前仅候选，生产v7/50条灰度保持。

上线记录PR #73（仅docs），后续从[OBSERVE50](ai-summary/OBSERVE50.md)恢复观察与抽检；代码#72已上线，保持固定50条，不自动批准新稿。

七D已完成50条上线及18页三语验收，最新见[OBSERVE50](ai-summary/OBSERVE50.md)，先读本工作树[STATE](ai-summary/STATE.md)。代码#72、Web部署45154564101成功；36草稿/13跳过/1失败，保留3份人工批准，当前观察记录工作树tgbox-ai-summary-observe50。机器证据仅按需定位读取，不自动扩围。

2026-11-23 七D最新上线观察入口[STATE](ai-summary/STATE.md)、[OBSERVE50](ai-summary/OBSERVE50.md)，工作树tgbox-ai-summary-observe50。50条首批36草稿/13跳过/1失败，新增40调用；保留3条人工批准，未自动批准新稿。Web最终验收待追加，按需读取机器证据。

七D主分支集成PR #72，base已核验main；#71仅合入旧堆叠base。部署及50条任务正在执行，最新结果查本工作树[STATE](ai-summary/STATE.md)与[ROLLOUT50](ai-summary/ROLLOUT50.md)。

2026-11-23 最新七D固定50条灰度及审核弹层见[ROLLOUT50](ai-summary/ROLLOUT50.md)，先读[STATE](ai-summary/STATE.md)。工作树tgbox-ai-summary-rollout50，依赖#70；本地已验证，PR及生产上线待执行。保留人工审核，禁止全站扩散。

2026-11-23 七C固定12条真实生成与审阅见[LIVE-PILOT](ai-summary/LIVE-PILOT.md)，恢复先读[STATE](ai-summary/STATE.md)。工作树tgbox-ai-summary-live-pilot，依赖#69；10次调用，7草稿/3弃答/2预检跳过，3草稿需编辑，生成已关闭，页面未启用。保留并行管理员审批，不自动代为批准或展示。

2026-11-23 最新七B已按授权生产部署但保持AI关闭，先读[STATE](ai-summary/STATE.md)，实际版本、迁移、零任务核验及限制见[RELEASE-DISABLED](ai-summary/RELEASE-DISABLED.md)。工作树tgbox-ai-summary-release，交付依赖七A#68；七C真实生成、七D展示均未执行。

2026-11-23 最新AI摘要进入七A生产准备审查，先读 [STATE](ai-summary/STATE.md)，具体证据、合并部署影响及分节点执行清单见 [ROLLOUT-PREP](ai-summary/ROLLOUT-PREP.md)。工作树tgbox-ai-summary-rollout，依赖六C#67。七A只读核验和本地检查，尚未合并、迁移、创建资源、部署或线上灰度。

最新六C页面接入见 [STATIC-PAGES](ai-summary/STATIC-PAGES.md)，独立tgbox-ai-summary-pages，base为六B。默认关闭、人工繁中保护、开关前后HTML及实际搜索契约已本地验证；尚未生产启用。恢复先读本工作树STATE。

最新六B数据实现见 [STATIC-DATA](ai-summary/STATIC-DATA.md)，独立tgbox-ai-summary-data，基于六A。公开投影/审批失效、可选隔离导出、快照指纹复核已实现；六C页面尚未接入。恢复先读该工作树STATE。

步骤六目前为接入前契约审查，见 [STATIC-CONTRACT](ai-summary/STATIC-CONTRACT.md)。独立tgbox-ai-summary-static，公开投影、可选导出和人工繁中保护尚未实现；步骤六不能标完成。恢复先读本工作树STATE。

当前AI摘要恢复先读 [STATE](ai-summary/STATE.md)，步骤五后台与版本/配额保护见 [ADMIN](ai-summary/ADMIN.md)。工作树tgbox-ai-summary-admin、base为步骤四模型分支；后台节点不合并部署，下一步静态接入。以下步骤四记录保留历史。

当前恢复先读 [STATE](ai-summary/STATE.md)，最新为 [V7-REVIEW](ai-summary/V7-REVIEW.md)：Gemma v7在既有16条来源中完成三项定向修复，14次调用符合本批预期，步骤四按受审草稿范围完成。下一节点为后台人工控制，仍不自动发布、合并或部署。以下v6及更早说明为历史。

最新提示词v6、实际输入—输出示例和边界回归见 [FEWSHOT](ai-summary/FEWSHOT.md)。按用户最新要求停止小模型评估，保持Gemma；以下v5及型号比较为历史。

更大参数候选Llama70B、gpt-oss-120B的八次真实对照见 [LARGER-MODELS](ai-summary/LARGER-MODELS.md)：本批仍有套话，GPT还补写无依据群组活动，暂不更换默认模型。

联网搜索已由用户取消。上一步研究草案与v5的四条真实输出对照见 [COMPARISON](ai-summary/COMPARISON.md)，新草案尚未达到介绍感目标，不替换v5。

Workers AI联网补充资料的能力、计费前置条件及接入缺口见 [WEB-ENRICHMENT](ai-summary/WEB-ENRICHMENT.md)，目前仅可行性建议，未实施。

最新“像人介绍资源”的案例研究与完整提示词草案见 [PROMPT-RESEARCH](ai-summary/PROMPT-RESEARCH.md)。草案未替换v5，未新增推理。

AI 摘要最新提示词 v5、字数目标及真实前后对照见 [STYLE](ai-summary/STYLE.md)，旧 PILOT/QUALITY 保留各自版本边界。

AI 摘要实际生成质量与页面增值评估见 [QUALITY](ai-summary/QUALITY.md)：结构与源文核对通过不等于内容增强目标通过。

AI 资源摘要模块恢复先读 [STATE](ai-summary/STATE.md)，步骤四已选模型、真实小批结果及提示词版本见 [PILOT](ai-summary/PILOT.md)，接口与离线复算见 [MODELS](ai-summary/MODELS.md)，步骤三数据与异步任务见 [TASKS](ai-summary/TASKS.md)，步骤二契约见 [CONTRACTS](ai-summary/CONTRACTS.md)。按问题读取指定专题，禁止一次性读取全部文档与源码。

头像 URL 协议相对地址导致的 Invalid URL 错误与修复见 [刷新状态](refresh-progress/STATE.md#2026-11-21-头像-url-兼容修复) 和 [补充计划](refresh-progress/PLAN.md#头像-url-兼容补充节点)。

网站标题与关键词优化先读 [当前状态](seo-titles/STATE.md)，实施节点、动态摘要与提醒见 [计划](seo-titles/PLAN.md)，数据链路与可复用决策见 [项目记忆](seo-titles/MEMORY.md)。

收录头像补齐、Cron 跳段证据与持久刷新进度修复见 [当前状态](refresh-progress/STATE.md)、[实施与验收](refresh-progress/PLAN.md)、[决策记录](refresh-progress/MEMORY.md)。生产头像补齐已完成，调度修复是否上线须按 STATE 核验。

构建读取 R2 与 Bot Fight 隔离见 [方案与验收](build-media/PLAN.md)、[当前状态](build-media/STATE.md)、[决策记录](build-media/MEMORY.md)。

构建数据增长、全量读取与静态文件数量风险见 [容量与扩展性待办](build-media/SCALING.md)。该问题尚未解决，恢复评估时先读此文及 STATE；不要把 R2 读取修复视为已完成增量构建或动态化。

AdSense 验证脚本接入与检查见 [交付记录](adsense/DELIVERY.md)。

Google 标签接入见 [交付记录](google-tag/DELIVERY.md)。

按当前任务读取单个专题，较长文件先定位章节，再读取所需行段。

| 任务 | 入口 | 何时读取 |
| --- | --- | --- |
| 中文语言包教程 | [交付记录](content-review/CHINESE-LANGUAGE-GUIDE.md) | 查看文章路径、SEO、指南介绍与验证 |
| 后台 Crypto Pay 回调地址 | [状态记录](content-review/STATE.md) | 查看 2026-11-16 线上变量修正及凭据核对 |
| AI 差异化简介链路 | [差异化核查](content-review/AI-DIFFERENTIATION.md) | 查看实际输入、模型任务、保存展示缺口与修正后的主线 |
| 第 2 步简介链路核查 | [核查交付](content-review/DESCRIPTION-CHAIN-AUDIT.md) | 查看最新样本、复现问题、代码位置及下一步验收要求 |
| 剩余两篇指南改写 | [改写记录](content-review/REMAINING-GUIDES.md) | 查看技能版本、来源、内容修改与上游复测 |
| 详细收录要求指南 | [收录指南记录](content-review/LISTING-GUIDE.md) | 查看禁止收录范围、入口和验证 |
| 公共文案与身份交付 | [交付记录](content-review/COPY-DELIVERY.md) | 查看本节点修改、上游清查和验证 |
| 当前文案优先顺序与上游残留 | [文案计划](content-review/COPY-PLAN.md) | 本轮执行入口，按最新用户指示改写 |
| 搜索数据参考 | [搜索分析](content-review/SEARCH-NEXT.md) | 用于样本选择与效果复核，当前顺序以文案计划为准 |
| 第一篇中英指南样板 | [样板记录](content-review/GUIDE-SAMPLE.md) | 查看已改内容、来源与验证 |
| 简介链路、30 条样本与模型验证 | [AI 核验](content-review/AI-AUDIT.md) | 决定简介和模型改动范围 |
| 内容差异度核验证据 | [核验报告](content-review/VERIFICATION.md) | 判断是否需要改写或调整生成链路之前 |
| 内容优化与 AI 简介审查 | [计划](content-review/PLAN.md) | 内容调整、指南、简介和审核准备 |
| 当前决策与恢复点 | [状态记录](content-review/STATE.md) | 恢复本任务、确认授权和已核实信息 |

动态化相关资料目前位于其他独立分支。涉及该工作时先核对分支及其现有索引，再读取目标文件。

## SEO 第一阶段

先查 [实施进度](seo-phase1/STATE.md)，按需查 [计划与回滚](seo-phase1/PLAN.md)、[约束](seo-phase1/CONSTRAINTS.md)、[项目记忆](seo-phase1/MEMORY.md)。范围为 AI 群组分类与排行榜的三语言页面。

恢复排行榜工作时先查 STATE 中的“排行榜节点记录”，需要算法与回滚细节时再读取 PLAN 的节点二与实际交付映射。

第一阶段上线结果与生产验证边界见 [发布验收记录](seo-phase1/STATE.md#排行榜发布验收)。

已上线六页的 Google 收录与搜索表现复核见 [搜索复核](seo-phase1/SEARCH-REVIEW.md)，包含数据窗口、时区、私有报告和下一次复核入口。

2026-11-26 头像补齐延迟根因与缺头像优先通道恢复入口：C:/Users/123/tgbox-avatar-priority，见 [刷新状态](refresh-progress/STATE.md#2026-11-26-缺头像优先刷新)。生产bot于11-25已更新旧修复，本次优先通道尚未部署；不要将网站构建成功视为头像抓取完成。
2026-11-26 PR #82已合并并发布bot优先头像刷新，版本c079943c；生产点验及剩余批次见docs/refresh-progress/STATE.md的生产发布记录。

## 资源健康检查与机器人验证

2026-11-27 新专题入口：C:/Users/123/tgbox-health-check。[状态](health-check/STATE.md)、[四阶段计划](health-check/PLAN.md)、[项目记忆](health-check/MEMORY.md)。覆盖轮询误隐藏、头像任务副作用隔离、机器人身份与功能验证；当前仅阶段一实施，生产未部署。恢复先读STATE，不把旧头像专题的发布等同本次健康规则已上线。
阶段一已交付草稿PR #84：https://github.com/forfreek/tgbox/pull/84；恢复先读health-check/STATE.md。尚未合并或部署。
阶段二最新入口 C:/Users/123/tgbox-health-contract/docs/health-check/STATE.md、CONTRACT.md。2026-11-27交付2A契约，依赖阶段一#84；2B实现尚未开始，生产未变更。
2026-11-27 健康检查2B1数据层最新入口 C:/Users/123/tgbox-health-data/docs/health-check/STATE.md、DATA.md。已实现共享证据、D1增量迁移/事务及来源退避基础；运行/UI接入为下一2B2，阶段二未完成，生产未变更。
2B1实现草稿PR #86：https://github.com/forfreek/tgbox/pull/86，依赖#85；数据API已本地验证，运行/UI尚未接入。

2026-11-27 健康检查2B2运行/后台最新恢复入口 C:/Users/123/tgbox-health-integration/docs/health-check/STATE.md、[接入验收](health-check/INTEGRATION.md)。统一来源退避、停用旧隐藏恢复、人工功能与身份记录及后台/三语接入已本地验证；依赖#86，生产尚未迁移/部署，历史修复与最终清理仍待后续阶段。

2B2草稿PR #87：https://github.com/forfreek/tgbox/pull/87 ，依赖#86，最新恢复本工作树health-check/STATE.md与INTEGRATION.md；生产未变更。

2026-11-27 健康检查阶段三最新恢复入口 C:/Users/123/tgbox-health-history/docs/health-check/STATE.md、[历史只读复核](health-check/HISTORY.md)。15条候选实时复核：5当前可识别、1类型异常、9无法确认；仅只读采集，无生产恢复/迁移/部署。依赖#87，正式修复与阶段四验收未完成。

2026-11-27 阶段三只读复核草稿PR #88 https://github.com/forfreek/tgbox/pull/88 ，base=codex/health-check-integration（#87），代码aa574b7。最新恢复 C:/Users/123/tgbox-health-history/docs/health-check/STATE.md、HISTORY.md。15条候选中5当前公开身份可识别、1类型异常、9无法确认；未迁移/部署/恢复，旧工作树历史边界保留。

2026-11-27 健康检查已按明确授权合并#84–#88并完成兼容迁移及Bot/Admin/Web发布，最新恢复 C:/Users/123/tgbox-health-release/docs/health-check/STATE.md、[发布记录](health-check/RELEASE.md)。原历史清单为带日期快照，12条隐藏未恢复；全目录观察、人工核验与旧字段清理仍待完成。

2026-11-27 最新生产发布记录PR #89 https://github.com/forfreek/tgbox/pull/89 ，工作树C:/Users/123/tgbox-health-release，分支codex/health-check-release，base=main。#84–#88已合并，0027与Bot/Admin/Web已部署；真实头像/常规tick及配置保护读回见RELEASE.md。历史隐藏未恢复，完整巡检/人工功能验证/旧字段清理仍未完成。PR检查与合并状态按远端最新核验。

## 真实热门搜索与搜索分析

恢复先读 [阶段状态](search-analytics/STATE.md)，再读 [约束和节点索引](search-analytics/AGENTS.md)；按当前节点进入 [计划](search-analytics/PLAN.md)、[架构决策](search-analytics/ADR.md)、[项目记忆](search-analytics/MEMORY.md)。2026-11-28 开始阶段一，独立工作树 C:/Users/123/tgbox-search-analytics，运行时尚未接入，生产未修改。

2026-11-28 搜索分析阶段二共享服务在C:/Users/123/tgbox-search-analytics-service，按[STATE](search-analytics/STATE.md)恢复；实现和成本见[SERVICE](search-analytics/SERVICE.md)、[RESOURCE-USAGE](search-analytics/RESOURCE-USAGE.md)。阶段三入口接入尚未开始，生产未变更。

2026-11-28 搜索分析进入已授权生产发布，当前codex/search-analytics-release仍位于verification工作树，恢复STATE及PRODUCTION-RELEASE.md；已创建资源，按实时记录判断，不引用历史“未创建”快照。

## AADS 广告接入

2026-12-01 顶部悬浮广告 2463850 代码接入，恢复 [状态](aads/STATE.md)、[计划](aads/PLAN.md)、[记忆](aads/MEMORY.md)。工作树 C:/Users/123/tgbox-aads，生产未部署。

2026-12-01 AADS 改为普通页面内展示，替代#98顶部悬浮方案；首页热门榜与新近收录之间、详情推广位之后。当前分支 codex/aads-inline-ad，恢复 [STATE](aads/STATE.md)。

## Adcash In-Page Push 广告接入

2026-12-01 按用户提供的 In-Page Push 代码（zoneId 12512254，maxAds 2）接入公共网站 BaseLayout head。恢复 [状态](adcash/STATE.md)、[计划](adcash/PLAN.md)、[记忆](adcash/MEMORY.md)。草稿 PR #100 https://github.com/forfreek/tgbox/pull/100 ，分支 `codex/adcash-in-page-push`，生产未部署。

2026-12-01 用户反馈 Adcash 审核拒绝，移除公共页 BaseLayout 中的 In-Page Push 标签（zone 12512254）。保留本专题文档记录接入与移除历史，不假装从未接入。工作树 `/workspace/tgbox-remove-adcash`，分支 `codex/remove-adcash`，基线 `origin/main`（已含已合并的 #100）。正式 PR #105 https://github.com/forfreek/tgbox/pull/105 ；不合并、不部署。不改动 AdSense、GTM、AADS、Adsterra、TinyAdz。

## Adsterra 横幅广告接入

2026-12-01 在三语言首页搜索区与赞助商推广之间接入 Adsterra 桌面 728×90 / 移动 320×50 横幅，按视口只加载一套脚本。恢复 [状态](adsterra/STATE.md)、[计划](adsterra/PLAN.md)、[记忆](adsterra/MEMORY.md)。工作树 `/workspace/tgbox-adsterra`，分支 `codex/adsterra-leaderboard`，基线 `origin/main`。正式 PR #102 https://github.com/forfreek/tgbox/pull/102 已合并。

2026-12-01 在三语言详情页右侧「推广」栏、「广告位招租」之后接入 Adsterra 300×250（key `451f53c9cf87dcba1e4126dd49f3b455`），位于既有 TinyAdz 与 AADS 之前；详情页不加载首页横幅，避免 `atOptions` 冲突。恢复 [状态](adsterra/STATE.md)、[计划](adsterra/PLAN.md)、[记忆](adsterra/MEMORY.md)。工作树 `/workspace/tgbox-adsterra-detail`，分支 `codex/adsterra-detail-sidebar`，基线 `origin/main`（已含 #102、#103）。正式 PR #104 https://github.com/forfreek/tgbox/pull/104 ；不合并、不部署。

2026-12-02 先补记已在线上的 Native Banner；随后用户授权把 Social Bar（key `9b067bd76d3b274abf91bc951fc26e85`，`https://bauval.org/14/{key}`，放在公共页 `</body>` 前）加进同一 PR，并合并、触发部署，不等待部署结束。不改首页横幅、#104、TinyAdz、AADS、AdSense、GTM，不进入 Mini App。恢复 [状态](adsterra/STATE.md)、[计划](adsterra/PLAN.md)、[记忆](adsterra/MEMORY.md)。工作树 `/workspace/tgbox-adsterra-native-docs`，分支 `codex/adsterra-native-banner-records`，基线 `origin/main`（`58f81c0`）。正式 PR #106 https://github.com/forfreek/tgbox/pull/106 。

2026-12-02 用户要求移除已在线上的 Native Banner（key `bc093558556970a201ae5249c1d40a5d`，`https://bauval.org/21/{key}` + `container-{key}`），因其影响手机端布局。按用户确认仍视为线上单元；在最新 `origin/main`（`165746c`）、全部分支、线上首屏 HTML、已发布 GTM-5VXM285L 以及 Cloudflare Zaraz/Snippets/`tgbox-web` 中未找到可经 git 删除的注入代码，故本 PR 只记录请求与检索结果，并增加构建断言防止误植，不宣称站点已移除该广告。不改 Social Bar、首页横幅、#104、TinyAdz、AADS、AdSense、GTM、Mini App。恢复 [状态](adsterra/STATE.md)、[计划](adsterra/PLAN.md)、[记忆](adsterra/MEMORY.md)。工作树 `/workspace/tgbox-remove-adsterra-native`，分支 `codex/remove-adsterra-native-banner`，基线 `origin/main`（`165746c`）。正式 PR #107 https://github.com/forfreek/tgbox/pull/107；不合并、不部署。

2026-12-02 用户要求移除 Adsterra Social Bar（key `9b067bd76d3b274abf91bc951fc26e85`，`https://bauval.org/14/{key}`）。删除组件并从公共页 BaseLayout 去掉渲染；构建测试改为断言公共页与 Mini App 均不含该标签。不改首页 `/22/` 横幅、未合并的 #104 与 #107、AADS、AdSense、GTM、Mini App。恢复 [状态](adsterra/STATE.md)、[计划](adsterra/PLAN.md)、[记忆](adsterra/MEMORY.md)。工作树 `/workspace/tgbox-remove-socialbar-tinyadz`，分支 `codex/remove-adsterra-socialbar-tinyadz`，基线 `origin/main`（`e281b1a`）。正式 PR #116 https://github.com/forfreek/tgbox/pull/116 ；与 TinyAdz 移除同一独立 PR；不合并、不部署。

## TinyAdz 广告接入

2026-12-01 按用户指定的三个位置接入 TinyAdz 手动广告位，页面脚本 site id `6b0ed8466d8c8bff56d2757d`，生产 `data-test-mode="false"`，容器宽度自适应、不另放移动端标签。恢复 [状态](tinyadz/STATE.md)、[计划](tinyadz/PLAN.md)、[记忆](tinyadz/MEMORY.md)。工作树 `/workspace/tgbox-tinyadz`，分支 `codex/tinyadz-placements`，基线 `origin/main`。正式 PR #103 https://github.com/forfreek/tgbox/pull/103 ；不合并、不部署。

## Bitmedia 广告

2026-12-02 用户要求删除全部 `https://bitmedia.io/` 广告代码。仓库、全部分支、线上首屏 HTML、已发布 GTM-5VXM285L 与 Cloudflare Zaraz/Snippets/`tgbox-web` 中未见 `bitmedia.io` 或官方脚本域 `cdn.bmcdn6.com` / `cdn.bmcdn7.com` / `bitmediacdn.com`，故本节点只记录请求与检索结果，并增加构建断言防止误植，不宣称站点已移除该广告。与 Native Banner 移除记录放在同一 PR。不改 Social Bar、首页横幅、#104、TinyAdz、AADS、AdSense、GTM、Mini App。恢复 [状态](bitmedia/STATE.md)、[计划](bitmedia/PLAN.md)、[记忆](bitmedia/MEMORY.md)。工作树 `/workspace/tgbox-remove-adsterra-native`，分支 `codex/remove-adsterra-native-banner`，基线 `origin/main`（`165746c`）。正式 PR #107 https://github.com/forfreek/tgbox/pull/107；不合并、不部署。

2026-12-02 用户要求移除 TinyAdz 相关广告代码。删除页面脚本（site id `6b0ed8466d8c8bff56d2757d`）、三处手动容器及仅为该脚本而加的 `before-body-end` 插槽，不留下空预留盒。构建测试改为断言公共页与 Mini App 均不含这些标签。恢复 [状态](tinyadz/STATE.md)、[计划](tinyadz/PLAN.md)、[记忆](tinyadz/MEMORY.md)。工作树 `/workspace/tgbox-remove-socialbar-tinyadz`，分支 `codex/remove-adsterra-socialbar-tinyadz`，基线 `origin/main`（`e281b1a`）。正式 PR #116 https://github.com/forfreek/tgbox/pull/116 ；与 Social Bar 移除同一独立 PR；不合并、不部署。

## Google 核心收录

2026-12-01 只让 Google 收录已确认的核心页，其他搜索引擎不受这条新限制。恢复 [状态](google-seo/STATE.md)、[计划](google-seo/PLAN.md)、[记忆](google-seo/MEMORY.md)。工作树 `/workspace/tgbox-google-seo`，分支 `codex/google-core-index`，基线 `main`。草稿 PR #101 https://github.com/forfreek/tgbox/pull/101 。2026-12-01 范围变更为目录页仍给 Google 收录，各条详情页先不对 Google 收录；随后确认赞助页和隐私政策也给 Google 收录。不合并、不部署；本次不向 Search Console 提交 sitemap。

2026-12-02 页面标题与浏览器语言自动选择：[状态](title-language/STATE.md)、[计划](title-language/PLAN.md)、[记忆](title-language/MEMORY.md)。

2026-12-02 内容失效反馈与可切换 Turnstile 实施计划：独立工作树 C:/Users/123/tgbox-entry-report，分支 codex/entry-report-plan。恢复先读 [STATE](entry-report/STATE.md)，再按需读 [PLAN](entry-report/PLAN.md)、[MEMORY](entry-report/MEMORY.md)、[CAPACITY](entry-report/CAPACITY.md)。本节点仅计划，功能未实现、生产未变更；后续各节点独立 PR。
草稿 PR #111：https://github.com/forfreek/tgbox/pull/111 ，base=main，未合并；本专题仍仅计划。

2026-12-02 内容失效反馈节点 1 数据与防滥用服务：工作树 C:/Users/123/tgbox-entry-report-data，分支 codex/entry-report-data，依赖计划 PR #111。恢复 [STATE](entry-report/STATE.md)、[DATA](entry-report/DATA.md)；本地验证以 STATE 为准，未生产迁移或部署。
节点1草稿 PR #112 https://github.com/forfreek/tgbox/pull/112 ，依赖 #111；实现 dacf40f，本地测试通过，CI以STATE最新核验为准。
2026-12-02 节点1实现头8e4beb6通过Linux全仓CI46861478341（https://github.com/forfreek/tgbox/actions/runs/46861478341）；节点2待指示，最新文档头检查另核验。

2026-12-02 内容失效反馈节点2：C:/Users/123/tgbox-entry-report-api，分支codex/entry-report-api，依赖节点1 PR #112。恢复 [STATE](entry-report/STATE.md)、[API](entry-report/API.md)、[MEMORY](entry-report/MEMORY.md)。本节点仅后端接入，默认关闭，未生产迁移或部署。
节点2草稿 PR #113 https://github.com/forfreek/tgbox/pull/113 ，依赖 #112；实现d913469，本地结果见STATE，Linux CI另核验。
2026-12-02 节点2实现9292f2b通过Linux全仓CI46867558312（https://github.com/forfreek/tgbox/actions/runs/46867558312）；下一步节点3待指示，后续文档头检查另核验。

2026-12-02 内容失效反馈节点3前台：C:/Users/123/tgbox-entry-report-ui，分支codex/entry-report-ui，依赖#113。恢复 [STATE](entry-report/STATE.md)、[UI及截图](entry-report/UI.md)、[MEMORY](entry-report/MEMORY.md)。Edge E2E14项及专项代码通过，默认关闭，未生产部署。
节点3草稿PR #114 https://github.com/forfreek/tgbox/pull/114 ，依赖#113，截图及QA见entry-report/UI.md；本地代码/Edge验证通过，Linux CI另核验。
2026-12-02 节点3实现a290ef5已通过Linux全仓CI46877659792 attempt2（https://github.com/forfreek/tgbox/actions/runs/46877659792/attempts/2），Edge15项通过；下一步节点4待指示，后续文档头CI另核验。

2026-12-03节点5草稿PR #118 https://github.com/forfreek/tgbox/pull/118 ，恢复tgbox-entry-report-verification的STATE/PERFORMANCE/RELEASE，依赖#115；Linux CI待核验。

2026-12-03反馈项目CI排查及并行度修补见[CI](entry-report/CI.md)，追加草稿#118；本地快照56/Bot刷新36通过，GitHub当前故障下Linux待补验。

2026-12-03最新：反馈节点5/CI修补6135b44已通过Linux全仓CI46931322084，恢复tgbox-entry-report-verification的STATE及CI.md；#118仍草稿，生产门槛见RELEASE，尚未生产操作。

2026-12-03最新依赖审查恢复C:/Users/123/tgbox-entry-report-preflight，先读[STATE](entry-report/STATE.md)及[PREFLIGHT](entry-report/PREFLIGHT.md)。发现main合并自动部署Web的顺序约束，已补操作单；文档节点未生产操作。

依赖预审独立草稿PR #119 https://github.com/forfreek/tgbox/pull/119 ，base=codex/entry-report-verification；先读本工作树STATE/PREFLIGHT。

2026-12-03最新集成验证入口 C:/Users/123/tgbox-entry-report-integration，先读STATE及[INTEGRATION](entry-report/INTEGRATION.md)，本地合入main7504dda但未生产操作，PR/测试结果见状态。

集成验证草稿PR #120 https://github.com/forfreek/tgbox/pull/120 ，依赖#119，当前测试/CI查STATE。

2026-12-03集成#120的b19c879已完成本地10包/类型/构建/E2E/脚本验证，Linux待触发；源代码已整合main7504dda，未生产部署。详见本工作树STATE/INTEGRATION。

## 托管费用与基础源码开源

2026-12-03：恢复 C:/Users/123/tgbox-hosting-notice；先读 [STATE](hosting-and-source/STATE.md)，按需读 [PLAN](hosting-and-source/PLAN.md) 和 [MEMORY](hosting-and-source/MEMORY.md)。当前仅修正费用提醒，基础版未拆分。

## 详情页直达新标签页

2026-12-03：独立工作树 C:/Users/123/tgbox-detail-new-tab，分支 codex/detail-open-new-tab。先读 [STATE](detail-navigation/STATE.md)，按需读 [PLAN](detail-navigation/PLAN.md) 和 [MEMORY](detail-navigation/MEMORY.md)。

2026-12-03 11:45：直达新标签页 #127 已合并部署；PR/main CI 及 Web 发布成功，三语六处线上属性通过。记录分支 codex/detail-new-tab-release，工作树 C:/Users/123/tgbox-detail-new-tab，先读 [STATE](detail-navigation/STATE.md)。

2026-12-03 #104 已获合并授权，冲突整合见 [Adsterra 状态](adsterra/STATE.md)；保留 main 的 TinyAdz/Social Bar 删除，历史入口保留。

2026-12-03：#104、#107、#110 已通过更新后全仓 CI 并按顺序合并；#128 整合记录，之前开放 PR 保持不动。最新结果见各专题 STATE/MEMORY。

2026-12-03 安全依赖阶段1：独立工作树 C:/Users/123/tgbox-security-baseline，分支 codex/security-dependency-baseline。先读 [STATE](security-dependencies/STATE.md)，基线/失败与补验见 [BASELINE](security-dependencies/BASELINE.md)，后续计划及回退门槛见同专题 PLAN/MEMORY/ROLLBACK。仅文档与原版本验证，未升级、合并或部署。

2026-12-03安全依赖阶段2：C:/Users/123/tgbox-security-admin-critical，codex/security-admin-critical，依赖#129。恢复[STATE](security-dependencies/STATE.md)，修复/验收/发布门槛见[ADMIN-CRITICAL](security-dependencies/ADMIN-CRITICAL.md)。最新授权仅阶段2验收后上线观察，后续阶段等待指示。

2026-12-03安全依赖阶段2已上线观察：#129/#130已合并main fed82e7，CI/Web发布及Admin重建部署成功。恢复C:/Users/123/tgbox-security-admin-critical（codex/security-admin-critical-release）[STATE](security-dependencies/STATE.md)及[RELEASE](security-dependencies/RELEASE.md)。仅阶段2，阶段3/4等待指示，真实登录/缓存/长时观察保留限制。

2026-12-03 首页三语 SEO 文案节点恢复入口：C:/Users/123/tgbox-home-seo，分支 codex/home-seo-localization；先读 docs/seo-titles/STATE.md，计划与记忆见同专题。用户确认简体文案，繁体本地化、英文 TGsearch，核对 hreflang/canonical；生产未部署。

首页三语 SEO 草稿 PR #132 https://github.com/forfreek/tgbox/pull/132 ，本地172项/类型/格式检查通过；恢复 tgbox-home-seo/docs/seo-titles/STATE.md，生产未部署。

2026-12-03 机器人目录三语优化恢复：C:/Users/123/tgbox-bot-directory-copy，分支codex/bot-directory-copy；先读docs/seo-titles/STATE.md，证据与范围见BOT-DIRECTORY.md，计划/记忆同专题。覆盖/bot/及全部17子类三语，未部署。

机器人目录三语优化草稿PR #133 https://github.com/forfreek/tgbox/pull/133 ，恢复C:/Users/123/tgbox-bot-directory-copy/docs/seo-titles/STATE.md、BOT-DIRECTORY.md。本地180测试/69浏览器场景及类型格式检查通过，未部署。

2026-12-03 频道目录三语改写恢复：C:/Users/123/tgbox-channel-directory-copy，codex/channel-directory-copy；先读docs/seo-titles/STATE.md，按需查CHANNEL-DIRECTORY.md及同专题PLAN/MEMORY。/channel/及21子类，先读实际内容后逐类写66组文案，未部署。

频道目录三语改写草稿PR #134 https://github.com/forfreek/tgbox/pull/134 ，恢复C:/Users/123/tgbox-channel-directory-copy/docs/seo-titles/STATE.md、CHANNEL-DIRECTORY.md。实际收录证据、66组文案及188测试/87浏览器验收见专题；未部署。

2026-12-04 群组目录三语改写恢复：C:/Users/123/tgbox-group-directory-copy，codex/group-directory-copy；先读docs/seo-titles/STATE.md，范围与证据见GROUP-DIRECTORY.md，PLAN/MEMORY同专题。覆盖总目录与线上17类三语，未部署。

群组目录三语改写草稿PR #135 https://github.com/forfreek/tgbox/pull/135 ，恢复C:/Users/123/tgbox-group-directory-copy/docs/seo-titles/STATE.md、GROUP-DIRECTORY.md。54组文案，199测试/75浏览器与类型格式检查通过，未部署。

2026-12-04 AADS / Adsterra 移除恢复入口：C:/Users/123/tgbox-remove-ads，分支 codex/remove-aads-adsterra；先读 docs/aads/STATE.md。首页与详情第三方组件及专用留白移除，站内推广保留；本节点未合并部署。

移除广告草稿 PR #136 https://github.com/forfreek/tgbox/pull/136；本地94项构建回归及类型检查通过，未合并部署。

2026-12-04 首页横幅三语与设备适配：C:/Users/123/tgbox-promotion-i18n，codex/promotion-i18n。恢复 [STATE](promotion-i18n/STATE.md)、[PLAN](promotion-i18n/PLAN.md)、[MEMORY](promotion-i18n/MEMORY.md)。未合并部署。

首页横幅三语草稿 PR #137：https://github.com/forfreek/tgbox/pull/137 。197单元/构建及24 Edge场景通过，未合并部署。

2026-12-04 首页移动端广告紧凑还原：C:/Users/123/tgbox-home-ads-compact，codex/home-ads-compact，恢复 docs/promotion-i18n/STATE.md。仅首页窄屏恢复两列，详情优化和三语保留；未合并部署。

2026-12-04 首页移动端广告紧凑还原草稿 PR #138 https://github.com/forfreek/tgbox/pull/138 ，C:/Users/123/tgbox-home-ads-compact（codex/home-ads-compact），源码ad736d3。17单测、18 Edge及类型格式通过；详情优化/三语/后台保持，未合并部署。

2026-12-04 推广条目英文可读性优化入口：C:/Users/123/tgbox-home-ads-compact，codex/promoted-card-readability，先读docs/promotion-i18n/STATE.md。仅推广条目卡片布局，横幅/后台保持；未合并部署。

2026-12-04 推广条目可读性草稿PR #139 https://github.com/forfreek/tgbox/pull/139 ，C:/Users/123/tgbox-home-ads-compact（codex/promoted-card-readability），代码6cde7d7。94构建回归、18三语六宽度Edge、类型格式通过；网格/排序/横幅/后台保持，未合并部署。

撤回PR #140 https://github.com/forfreek/tgbox/pull/140 ，原组件与7e893c6逐字一致，17单测通过。用户授权撤回，待CI后合并并核验Web部署。

2026-12-04 搜索推广优先需求与计划：恢复 [STATE](search-promotion/STATE.md)、[PLAN](search-promotion/PLAN.md)、[MEMORY](search-promotion/MEMORY.md)。以首页排名模块的条目推广类型为来源，频道/群组/机器人均适用，排除横幅/公告；本节点仅文档，尚未实施或部署。

2026-12-04 浏览器语言改为提示恢复入口：C:/Users/123/tgbox-language-suggest，分支codex/browser-language-suggest；见[STATE](title-language/STATE.md)、[PLAN](title-language/PLAN.md)、[MEMORY](title-language/MEMORY.md)。浏览器及存储偏好均只提示，不自动切换URL。
2026-12-04 搜索推广优先代码节点恢复 [STATE](search-promotion/STATE.md)、[PLAN](search-promotion/PLAN.md)、[MEMORY](search-promotion/MEMORY.md)，分支 codex/search-promotion-order，依赖计划 #141。只重排原关键词命中的首页列表推广，三类条目均适用，不增加搜索推广标识；专项验证及限制见 STATE，未合并部署。

2026-12-04 搜索推广优先 main 补入修复：当前恢复分支 codex/search-promotion-main，工作树 C:/Users/123/tgbox-search-promotion，见 [STATE](search-promotion/STATE.md) 最新段。#142合入计划分支而非main，导致成功重部署仍缺实现；新修复基于main9f283e8并直接面向main，保留#143语言提示，未发布。

2026-12-04 隐私政策搜索记录与基础设施表述更新：C:/Users/123/tgbox-privacy-policy（codex/privacy-search-records），恢复 [STATE](privacy-policy/STATE.md)，计划及记忆见同专题。未合并部署。

2026-12-04 零结果推荐机器人：C:/Users/123/tgbox-search-empty-bots（codex/search-empty-bots），恢复 [STATE](search-empty-bots/STATE.md)、[PLAN](search-empty-bots/PLAN.md)、[MEMORY](search-empty-bots/MEMORY.md)。4个后台配置位，沿用条目start参数与/go/，未合并部署。

2026-12-04 零结果推荐用户名保存修复：草稿PR #147，C:/Users/123/tgbox-search-empty-bots，codex/search-empty-bots-validation；恢复docs/search-empty-bots/STATE.md。统一站内用户名规则并支持@/链接，未合并部署。

2026-12-04 搜索相关性修复：C:/Users/123/tgbox-search-relevance（codex/search-relevance），先读[STATE](search-relevance/STATE.md)、[PLAN](search-relevance/PLAN.md)、[MEMORY](search-relevance/MEMORY.md)。英文完整词验证防gohome缩成go，保留中文分词与组合；未合并部署。

2026-12-04 零结果推荐视觉调整草稿PR #148：C:/Users/123/tgbox-search-empty-bots（codex/search-empty-bots-style），恢复docs/search-empty-bots/STATE.md。隐藏用户名，复用目录卡片上浮/阴影/按压。Web9/Edge6/类型通过，未合并部署，仅Web。

2026-12-04 广告可选图片：C:/Users/123/tgbox-promotion-images（codex/promotion-images），先读[STATE](promotion-images/STATE.md)、[PLAN](promotion-images/PLAN.md)、[MEMORY](promotion-images/MEMORY.md)。投放中上传/替换/移除，三语共图和移动端预览，空置位保持；未合并部署。
2026-12-04 首页三语介绍更新：独立工作树 C:/Users/123/tgbox-home-intro，分支 codex/home-intro；恢复 docs/content-review/STATE.md「首页三语介绍更新」段，文案入口 apps/web/src/i18n/ui-home.ts。

2026-12-04 页脚三语文案本地化：C:/Users/123/tgbox-home-intro当前分支codex/footer-copy，恢复docs/content-review/STATE.md「页脚三语文案本地化」段。首页#151保留原分支边界。


2026-12-05 来源故障诊断日志恢复入口 C:/Users/123/.codex/worktrees/health-source-logs/tgbox（codex/health-source-logs），先读 docs/health-check/STATE.md 与 SOURCE-DIAGNOSTICS.md。复用 Workers Logs 保留真实失败及恢复原因，无新增日志表/清理 Cron，原退避规则保持；独立草稿 PR 与实际验证结果在专题 STATE 登记，尚未部署。

2026-12-05 来源故障诊断日志独立草稿 PR #153 https://github.com/forfreek/tgbox/pull/153 ，恢复 C:/Users/123/.codex/worktrees/health-source-logs/tgbox/docs/health-check/STATE.md、SOURCE-DIAGNOSTICS.md。Telegram108/core192/Bot196及刷新专项38、全仓类型11任务通过；远端CI按PR最新头核验，未合并部署。

2026-12-05 来源诊断日志#153已合并main7357ac0，发布恢复分支codex/health-source-logs-release仍在 C:/Users/123/.codex/worktrees/health-source-logs/tgbox。发布前发现Web未启用持久日志，补齐配置后按专题STATE核验最终部署，历史未部署描述保留。


2026-12-05 来源诊断日志#153/#154已合并发布，main3c0bc94；Bot/Admin/Web100%切换且绑定/变量/AI配额保持，Web持久日志补启用并真实读回成功。最新恢复 C:/Users/123/.codex/worktrees/health-source-logs/tgbox（codex/health-source-logs-release-records）docs/health-check/STATE.md、SOURCE-DIAGNOSTICS-RELEASE.md。6项HTTP检查和最终main CI/三端发布通过；自然失败及恢复字段仍待事件验证。

2026-12-05 来源诊断日志发布记录草稿PR #155 https://github.com/forfreek/tgbox/pull/155 ，恢复上述工作树SOURCE-DIAGNOSTICS-RELEASE.md。#153/#154已发布，记录PR仅文档不部署。

2026-12-05 导航维护：见 [状态](source-link/STATE.md) 与 [记录](source-link/MEMORY.md)。

2026-12-06 机器人三语欢迎语收录规则：见 [状态](bot-welcome/STATE.md)、[计划](bot-welcome/PLAN.md)、[记忆](bot-welcome/MEMORY.md)。独立工作树 C:/Users/123/.codex/worktrees/bot-welcome-rules/tgbox，尚未合并部署。

2026-12-06 欢迎语 #157 已合并部署：Bot47612547129/main CI47612545528/Web47612545511成功，新版71b21fb6承接100%流量、三语源码核验，绑定/变量/Cron保持。恢复 C:/Users/123/.codex/worktrees/bot-welcome-rules/tgbox（codex/bot-welcome-release），docs/bot-welcome/STATE.md、RELEASE.md；真实聊天待点验。

2026-12-06 欢迎语末段三语去除共同审核歧义，PR #159；见 docs/bot-welcome/STATE.md、MEMORY.md。按用户授权推送后直接合并，不等CI；本次未触发Bot部署。

2026-12-06 欢迎语末段#159已部署：Bot47613326724成功，c2516a46承接100%流量，三语末段及旧句移除读回确认，配置/Cron保持。恢复 C:/Users/123/.codex/worktrees/bot-welcome-rules/tgbox（codex/bot-welcome-scope-release），docs/bot-welcome/STATE.md、SCOPE-RELEASE.md。


2026-12-06 人工三语正文与渐进替换：恢复 [专题计划](ai-summary/MANUAL-INTRO.md)。用户外部完成正文与翻译；后台保存版本及发布，自动链路保持。剩余机械模板统一清理仅记录后续入口，本次不开发清理接口。

## 首页精选资源（HTMLRewriter）

2026-12-10 生产前核验：恢复 `C:/Users/123/.codex/worktrees/home-featured-preflight/tgbox`（`codex/home-featured-preflight`），先读 [STATE](home-featured/STATE.md) 与 [PREFLIGHT](home-featured/PREFLIGHT.md)。草稿 [PR #177](https://github.com/forfreek/tgbox/pull/177)，基线#176/fdd2c08；真实完整备份、独立恢复与0035–0037副本/故障演练通过，verify_only已触发待用户反馈。未生产迁移/合并/部署/开启；下一步关闭态发布门槛，历史节点边界保留。

2026-12-10 节点7：恢复 `C:/Users/123/.codex/worktrees/home-featured-integration/tgbox`（`codex/home-featured-integration`），先读 [STATE](home-featured/STATE.md)、[集成/操作单](home-featured/INTEGRATION.md) 与 [16项交付对照](home-featured/REPORT.md)。草稿 [PR #176](https://github.com/forfreek/tgbox/pull/176)，依赖#175；真实构建清单、严格成功回执与D1确认、本地演练/性能对照。生产仍关闭，真实登录/手机/备份回执/CPU账单及CWV待实际验收；下方保留历史边界。

2026-12-10 节点 6b：恢复 `C:/Users/123/.codex/worktrees/home-featured-admin-ui/tgbox`（`codex/home-featured-admin-ui`），先读 [STATE](home-featured/STATE.md) 与 [ADMIN-UI](home-featured/ADMIN-UI.md)。草稿 [PR #175](https://github.com/forfreek/tgbox/pull/175)，依赖 #174；沿用原后台风格的完整页面、只读预览、规则与CAS发布，0037仅本地迁移。下一步节点7清单/回执与迁移演练、性能集成，生产仍未操作。下方保留历史边界。

2026-12-10 节点 6a：恢复 `C:/Users/123/.codex/worktrees/home-featured-admin/tgbox`（`codex/home-featured-admin`），先读 [STATE](home-featured/STATE.md) 与 [ADMIN](home-featured/ADMIN.md)。草稿 [PR #174](https://github.com/forfreek/tgbox/pull/174)，依赖 #173，后台权限/配置规则/搜索/状态接口；6b 接页面、预览和发布操作，保留原有节点边界。

2026-12-10 节点 5：恢复 `C:/Users/123/.codex/worktrees/home-featured-motion/tgbox`（`codex/home-featured-motion`），先读 [STATE](home-featured/STATE.md) 与 [INTERACTIONS](home-featured/INTERACTIONS.md)。草稿 [PR #173](https://github.com/forfreek/tgbox/pull/173)，依赖 #172；原生双行循环、暂停/触摸/有效期与清理，后续节点 6 后台管理、节点 7 真实部署/性能集成。下方保留历史节点边界。

2026-12-10 节点 4：恢复 `C:/Users/123/.codex/worktrees/home-featured-render/tgbox`（`codex/home-featured-render`），先读 [STATE](home-featured/STATE.md) 与 [RENDERING](home-featured/RENDERING.md)。草稿 [PR #172](https://github.com/forfreek/tgbox/pull/172)，依赖 #171；首页原生 HTMLRewriter 与隐藏降级，交互留节点 5，真实部署清单接入留节点 7。下方保留各历史节点边界。

2026-12-10 节点 3b：恢复 `C:/Users/123/.codex/worktrees/home-featured-publish/tgbox`（`codex/home-featured-publish`），先读 [STATE](home-featured/STATE.md) 与 [PUBLICATION](home-featured/PUBLICATION.md)。依赖 #170，实现 D1/KV 后端发布和默认关闭调度；生产未迁移、开启、合并或部署。后续节点 4/7 必须完成构建 ID 校验及真实发布清单接入。

2026-12-10 节点 3a：工作树 `C:/Users/123/.codex/worktrees/home-featured-publication/tgbox`（`codex/home-featured-publication`），恢复 [STATE](home-featured/STATE.md) 与 [SELECTION](home-featured/SELECTION.md)。依赖 #169，先完成选择器，后续 3b 接入 D1/KV；生产未操作。原始分阶段设计见下方历史入口。

2026-12-10 节点 2：恢复 `C:/Users/123/.codex/worktrees/home-featured-data/tgbox`（`codex/home-featured-data`），先读 [STATE](home-featured/STATE.md)，数据契约/迁移报告见 [DATA](home-featured/DATA.md)。依赖节点 1 PR #168；本地数据测试通过，未操作生产，推荐发布与页面接入尚未实施。下段保留节点 1 历史边界。

2026-12-10：独立工作树 C:/Users/123/.codex/worktrees/home-featured/tgbox，分支 codex/home-featured。恢复先读 [STATE](home-featured/STATE.md)，任务拆分见 [PLAN](home-featured/PLAN.md)，架构与边界见 [ARCHITECTURE](home-featured/ARCHITECTURE.md)，决策见 [MEMORY](home-featured/MEMORY.md)。当前仅节点 1 文档，代码及生产变更尚未实施。

2026-12-11 Telegram 固定机器人搜索入口草稿 [PR #186](https://github.com/forfreek/tgbox/pull/186)：恢复 [STATE](telegram-search-link/STATE.md)、[PLAN](telegram-search-link/PLAN.md)、[MEMORY](telegram-search-link/MEMORY.md)，独立工作树 C:/Users/123/.codex/worktrees/telegram-search-link/tgbox，分支 codex/telegram-search-link。三语固定按钮与64项测试、类型/构建/12组浏览器检查通过；尚未配置远端 Secret 或部署。

2026-12-27 首页「新近收录」前移扩容已上线。[PR #256](https://github.com/forfreek/tgbox/pull/256) 合并至 `b715136`，[Web 部署 52034190706](https://github.com/forfreek/tgbox/actions/runs/52034190706)成功。三语 9 组布局与交互验收通过。工作树 `C:/Users/123/.codex/worktrees/tgsearch-home-latest/tgbox` 已切到 `codex/tgsearch-home-latest-release`，发布记录已提交独立文档草稿 [PR #257](https://github.com/forfreek/tgbox/pull/257)。见[计划](search-quality/PLAN.md#首页新近收录前移与扩容)、[状态](search-quality/STATE.md#首页新近收录前移与扩容)及[线上验收](search-quality/MEMORY.md#三语首页生产验收)。

## 首页恢复排行在前

2026-12-29 三语首页恢复排行在前、新近收录在后。保留桌面 28 条及窄屏 12 条按需展开。见[计划](search-quality/PLAN.md#首页恢复排行在前)、[状态](search-quality/STATE.md#首页恢复排行在前)和[项目记忆](search-quality/MEMORY.md#首页恢复排行在前)。

2026-12-29 已提交[草稿 PR #260](https://github.com/forfreek/tgbox/pull/260)，功能提交 b2effb0。

2026-12-29 [PR #260](https://github.com/forfreek/tgbox/pull/260) 已上线，首页恢复排行在前，三语复测通过。见[发布状态](search-quality/STATE.md#首页恢复排行在前)和[验收记录](search-quality/MEMORY.md#首页恢复排行在前)。

2026-12-29 [发布记录草稿 PR #261](https://github.com/forfreek/tgbox/pull/261) 仅含文档，未合并。

2027-01-01 [Telegram 短信验证指南及三语首页入口](search-quality/STATE.md#telegram-短信验证指南)，分支 codex/numisim-guide。

2027-01-01 [PR #267](https://github.com/forfreek/tgbox/pull/267) 已按站主授权合并至 main ad1af1f，[Web 部署](https://github.com/forfreek/tgbox/actions/runs/53100631623)成功。三语首页、指南列表、文章及两份站点地图共 11 项线上检查通过。 详见[发布核验](search-quality/MEMORY.md#telegram-短信验证指南)。
