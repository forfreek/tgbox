# 决策与证据入口

## 2026-12-31 聊天收录先重试再对照

12 月 31 日 00:21:54（北京时间），#266 的线上日志记录到目标和对照均返回带 Contact 标题的缺资料页。仅计一次退避，00:30:40 头像巡检恢复。该样本没有测试尾斜杠重试。上游返回模板的原因仍不确定。

[PR #262](https://github.com/forfreek/tgbox/pull/262) 的早期版本在第二次遇到缺资料页时直接返回，跳过了 #266 的对照检查。整合后保留最终目标结果，只有对照结果影响本次解析失败的全局判定。明确限流、挑战或 Retry-After 时不追加请求。详见[验证与日志查询](BOT-PROFILE-RETRY.md)。

## 2026-12-30 主页诊断仅使用 Workers Logs

北京时间 22:53:52 与 22:59:33 的 Bot 提交返回 HTTP 200，包含 Telegram 容器和 resolve 链接，缺少标题、头像、附加资料。两次全局退避影响巡检，23:10:40 头像任务成功。历史日志无法确定上游原因。

- 在 Workers Logs 中按 subject=health_source_v1:tme_profile、event=health_source_failure 和时间定位失败。evidence.parseReason 区分容器不匹配和资料、占位页均未命中。标题只保留模板、长度与用户名匹配结果。取前 65536 个字符重建最多 2048 个字符的标签及固定短语，遮蔽未知文字，不保留原始正文、URL、Cookie 或脚本。日志留存和采样由 Cloudflare 管理。
- 用失败 checkId 查 health_profile_control，再用 controlCheckId 对照检查请求的 failure、backoff 或 recovered。是否实际退避以 health_source_backoff.accepted 为准。
- 用户提交或预览遇到主页解析失败时，最多补查一次 @telegram 主页，目标同名则检查 @durov。对照确认为频道时隔离原目标失败，对照失败只计一次，对照不确定时保持旧状态。原响应明确要求等待时直接退避。管理员和巡检沿用原策略。

2026-12-27 纯文档合并核对。已核对主线和各分支的记录，保留原始验收证据。冲突标记、文档链接及 git diff --check 检查通过，无运行代码变更。文中的草稿状态为当时快照。本批涉及 [#240](https://github.com/forfreek/tgbox/pull/240)（原提交 65e5277）。

## 2026-12-02 通知链发布记录

- 用户明确授权合并部署；PR #109合并main e281b1a，0028成功应用（id28，16:20:41），原部署工作流target=bot 46840452408成功，Bot新版本于16:23:30接100%流量。独立记录工作树tgbox-health-notifications-release/分支codex/health-notifications-release；详见NOTIFICATIONS-RELEASE.md。
- 生产绑定与源码plain_text一致，使用既有keep-vars工作流，未读取Secret值。发布后绑定/兼容日期/Cron、业务settings、AI设置/配额、人工摘要数和发布状态计数逐项一致。本机旧健康/证据/site_state备份保存在受控私有备份目录，精确路径不公开、不入Git。
- 已有身份复核在16:30:42通过真实Cron投递成功，sent=1/failed=0、attempts=1、last_error=NULL，通知7次/共享总计42<=45且outcome=ok；16:25常规tick32请求通过。接收通道不变，只证明Telegram接受，不声称人工阅读。未改变来源退避、频率、发布状态或制造生产异常。迁移回填不确定记录只记一次观察；记录PR在STATE登记。
- 发布记录为独立草稿PR #110：https://github.com/forfreek/tgbox/pull/110 ，仅改文档，git diff --check通过；最终CI以PR头检查为准，不将记录PR当再次部署。代码PR #109已合并上线。
- 记录PR初轮CI46842366968在旧AI摘要admin.test.ts:328触发5000ms超时；保持原配置，单worker完整文件22项本地通过（13秒，tests2.51秒）。最终远端CI另按PR头核验，保留初轮失败证据，不将文档记录导致的全仓重跑超时混同线上异常。
- PR #110的安全评论4766740271要求最小披露：公开发布记录只保留“账号与权限已核验/未读取Secret”结论，不复制账号标识、权限列表或部署UUID；STATE/MEMORY及PR描述同样遵守，细节查私有备份。已按此范围移除本节点新增副本；仅证实元数据披露，未报告Token正文。保留Git提交/工作流作为公开审计入口，旧提交及审查引用不因普通修补提交消失；未擅自重写Git历史、撤销凭据或修改生产配置。
- 评论4766792743/4766792819的新增工作站路径一并脱敏：公开文档保留分支与相对恢复链接，本机原任务索引保留准确本地路径。定向检查覆盖本PR新增行，不以此声称清除了主分支既有历史文档或Git历史。

## 2026-12-02 通知链修复

- 原通知随旧自动隐藏/恢复停用，新通知从entry_health和health_source_v1变化产生；公开网页诊断不修改发布状态。复用reviewRecipients及既有Bot token/管理员配置，不另建外部通知服务。
- 0028用D1事务内触发器写subjects/events；准备/领取均核对当前episode、binding及status。来源故障不逐条发通知；一般不确定2次/30分钟、来源2次/5分钟、身份异常立即排队。严重程度升级保留同一连续异常episode，使恢复可覆盖升级前已经收到异常的人。
- event_id/chat_id台账保存部分成功，2分钟租约、10秒HTTP超时、token栅栏；指数退避最高6小时，429至少等待供应商retry_after并暂停本链。Telegram接受而本地确认前崩溃仍可能重复，保留事件编号，不承诺恰好一次。
- 触发器副作用计入D1 meta.changes；compareAndSetSiteState已改RETURNING判断实际CAS行。回归证据为health-source.test.ts及数据库全套113项。不能再用meta.changes===1判断带触发器的主表写入。
- 代码入口：packages/db/src/health-notices.ts、0028_health_notices.sql、apps/bot/src/health-notices.ts与index.ts。测试：db健康通知14项/来源3项、Bot通知7项（含scheduled与来源恢复文案）、scripts迁移1项；Bot全套187/core161通过，全仓typecheck11任务与scripts类型检查通过。Linux最终CI在STATE登记。
- 发布边界及回填策略见NOTIFICATIONS.md：旧不确定回填仅一次观察、等新鲜复查；旧身份复核排队；不硬编码生产15+1历史快照。生产迁移/消息/部署未执行。独立工作树和分支见STATE。
- 草稿PR #109：https://github.com/forfreek/tgbox/pull/109 。实现80e877d的Linux全仓CI 46835156588全部通过；最后补齐文档后的PR头检查另核验。复用这一证据时应区分代码提交和后续文档提交。

2026-11-27，Asia/Shanghai。

- 公开网页占位及预览重定向是弱信号；已有资源记未知，新收录身份校验单独处理，防止把未知当成自动通过。
- 头像优先刷新此前调用applyActiveSnapshot及recordLivenessResult，扩大旧误判规则触发机会。阶段一增加avatarOnly写入范围，并禁止该通道进入存活记录路径，包含成功恢复也不能在头像任务发生。
- 代码：packages/telegram/src/{liveness,snapshot}.ts、packages/core/src/refresh.ts。测试对应Telegram测试与apps/bot/test/refresh/refresh.test.ts。
- 全项目以一个健康检查专题管理两类资源，共享证据/重试/人工保护；机器人功能验证单独，不以没回复、没月活或没头像判断失效。
- 旧type_changed自动隐藏和混合计数仍存在，阶段一不是最终策略。必须通过后续契约迁移与清理闭环，不能长期维护两套判断。完整任务拆分及门禁见PLAN。
- 生产12条系统隐藏为此前11-27排查快照；本节点不恢复任何生产条目，历史处理需重新获取证据与明确授权。
- 阶段一本地验证：Telegram91项、core159项、bot刷新32项及三包类型检查通过，bot全套另按STATE核验。测试特意保留旧type_changed策略的通知覆盖，不能误读为最终健康策略；阶段二必须替换该旧路径。
- 阶段一最终本地bot全套15文件172项通过；Telegram91、core159项及三包类型检查通过。独立草稿PR #84 https://github.com/forfreek/tgbox/pull/84 ，Linux全仓CI按最新检查核验，生产未部署。

- 阶段二先交付2A契约（CONTRACT.md），再2B实现。所有当前web结果均无修改发布status权限；旧系统隐藏不因一次正常网页自动恢复。Bot功能结果与公开身份分离，来源profile/preview不被称为独立验证。
- 旧liveness消费方不仅Cron与后台列表，还包括review/dashboard/add、Bot三语、seed及DTO差异展示。必须整体切换及清理，不能只换recordLivenessResult留下旧误导标签。证据采用固定容量环且不进入静态导出，幂等/CAS/identity binding和预算是实现验收要求，不是本节点已实现能力。
- #84全仓CI 45942342071于本节点核验通过。2A文档无运行时代码变更，以源码映射审阅、迁移/验收依赖核对及git diff --check验证；生产能力仍未改变。
- 2A独立草稿PR #85 https://github.com/forfreek/tgbox/pull/85 ，依赖#84；2A只交付契约，2B代码/迁移/UI均未实施。恢复先读本工作树STATE及CONTRACT。

- 2B1落地DATA.md：两张私有健康表及0027增量migration，不把旧active回填为验证成功；SQL条件UPSERT+D1 batch保证状态与环形证据事务一致，按2 SQL保守预算计账；来源控制复用site_state CAS，不加Cron。
- 本地规模2093资源、100条页实际读300行，需报告测量而非把LIMIT当有界证据。身份变化保持人工复核、独立功能验证清除，确认带revision与时间栅栏，不伪造成功网页。无稳定Telegram ID仍不能证明同名主体未更换，不自动恢复历史隐藏。
- 2B1没有修改任何运行入口/UI；下一2B2必须统一鉴权/审计/DTO/三语与tick预算并停用旧路径，阶段二未完成。生产迁移/部署/恢复未执行。
- 2B1本地shared205/db96项、专项22项及Node旧库迁移1项通过，scripts类型与全仓10个typecheck任务通过（Astro314文件0诊断）。本地全仓check受既有CRLF格式诊断阻断，变更11个TS文件Biome通过，不将Linux CI或生产验收推定为通过。
- 2B1独立草稿PR #86 https://github.com/forfreek/tgbox/pull/86 ，依赖#85/#84；代码14635f0。恢复至本工作树STATE/DATA，后续2B2使用已验证API接入可信服务端，不能仅部署此基础库就声称误隐藏修复生效。

## 2B2接入决策与证据（2026-11-27）

- 恢复入口tgbox-health-integration，INTEGRATION.md记录策略/预算/验证。来源退避跨Cron与交互共享；头像不写健康；所有生产recordLivenessResult调用清零，旧定义仅留至阶段四删列清理。
- 手动功能记录使用服务端actor/时间/UUID和revision；健康、证据、审计同事务，重放或冲突无审计，审计失败回滚。身份确认只允许待复核，清为未检查，不恢复发布。
- D1 batch结果使用列名映射：同时选择entry_stats和entry_health全表会重复entry_id，造成后续列错位。Admin健康选择采用唯一health_*别名，回归同时断言成员、健康、缺行、binding及筛选。
- 正常网页不能解除identity_review；完整资料更新取数据库实际接受的publicState，阻止迟到/复核中元数据替换。Bot三语展示功能实际操作/范围/时间；不把可识别身份当成可用性。
- 验证全量与专项数字见STATE，源码入口见INTEGRATION；本地模拟浏览器已验证保存/冲突/未认证401和隐藏状态不变。生产观察、历史误隐藏处理和旧字段最终清理仍未完成。

2026-11-27 2B2运行/后台已交付草稿PR #87 https://github.com/forfreek/tgbox/pull/87 ，base=codex/health-check-data（#86），代码ece8088。恢复 C:/Users/123/tgbox-health-integration/docs/health-check/STATE.md、INTEGRATION.md。#86 CI45944985860通过；#87 CI按最新检查核验。生产未迁移/部署，未恢复历史条目；本工作树此前节点边界保留。

2026-11-27 PR #87 CI45949457611：lint/typecheck通过，测试发现繁体生成词典不同步（简体源格式化后未重生成，且localeCompare受宿主ICU默认排序影响）。已修正为固定码点顺序、规范生成换行，按最终简体源重新生成；同步测试只忽略checkout换行，新增禁止宿主localeCompare及CRLF/LF等价回归。Hant本地6项与类型检查通过；最新完整CI待核验。

2026-11-27 PR #87 CI45949801379：Hant同步、lint/typecheck及其余9个包测试通过，Web Mini App测试4项因DB mock缺readHealthSources失败。已补齐mock并发现/修正Mini App preview直接采集漏接共享退避；新增真实采集函数下preview+submit冷却期零网络/零收录回归，API63项通过。Mini App未确认文案改为本次未确认，seed离线CLI仍仅作正向导入校验，不写新健康或发布决策。

## 阶段三只读复核决策（2026-11-27）

- 恢复tgbox-health-history的STATE/HISTORY.md；依赖#87（9f41632，CI45950431638已核验通过）。生产新健康表/0027尚未上线，不把代码已交付当成线上已生效。
- 当前15候选=12系统隐藏+3上线异常；5当前channel可识别、1原bot现channel、9占位。正向主页不能证明原主体连续性，四个bot功能未验证；不自动恢复。二次快照15条逐字段相同，生产查询meta均0写入。
- 直连超时为本机未沿代理的采集故障；首轮立即退避，不将延后项称检查失败。等待到期沿系统既有代理继续，上一报告sources传入并保留Retry-After，不修改代理或D1控制。
- scripts/health-history.ts只读工具和8项回归验证绑定/人工保护/限量/指纹/规范JSON摘要/退避/类型差异/逐条证据复算；报告与SQL入口见HISTORY。未创建未授权的恢复执行器，修复事务/审计/dirty/并发演练仍为后续门禁。

2026-11-27 阶段三只读复核草稿PR #88 https://github.com/forfreek/tgbox/pull/88 ，base=codex/health-check-integration（#87），代码aa574b7。最新恢复 C:/Users/123/tgbox-health-history/docs/health-check/STATE.md、HISTORY.md。15条候选中5当前公开身份可识别、1类型异常、9无法确认；未迁移/部署/恢复，旧工作树历史边界保留。

2026-11-27 PR #88首轮CI45953535909在未改动snapshot的build-site-data.test.ts第362行触发5000ms超时，格式/类型检查通过。该文件随后本地单worker完整复跑28项通过（53.63s）；没有改业务代码或放宽测试超时。Node新增专项8项+迁移1项、scripts类型与变更Biome通过；最终提交CI重新核验。

## 生产发布保护（2026-11-27）

- 依据本轮明确生产授权合并#84–#88，先0027再Bot/Admin/Web一致发布；不从旧liveness回填。来源main与交付tree核对相同，版本与CI见RELEASE.md。
- keep-vars不会保护配置中同名变量的旧值，Admin上线前须将线上plain_text完整写入忽略的build配置再keep-vars；本次保留既有Access与不同R2 URL，三服务bindings读回一致。AI配额以发布前真实100 calls/6000 reservation预算/100单次/1 attempt为准，enabled/auto_scan均0，全部保持。
- 后台匿名302是既有Cloudflare Access保护，随跳转的200是登录页，不能称后台界面或middleware验收；生产人工记录未执行。头像真实tick14子请求且不写health，常规证据验收后追加。

2026-11-27 发布验收补充：17:50 missing_avatar真实tick成功（14子请求、健康0写入），17:55 regular真实tick成功（41<=45子请求，3条新健康/证据，3条预算延期，nextId=131、avatarNextId=1935、无隐藏/恢复、无异常）。D1新证据为health-v1/tme-profile-v2/HTTP200；最终AI/settings及12条历史状态保持。main CI45976512365和最终Web部署45976512454均成功。完整目录巡检和生产人工验证/历史修复/旧字段清理仍未完成，不能标专题关闭。

2026-11-27 最新生产发布记录PR #89 https://github.com/forfreek/tgbox/pull/89 ，工作树C:/Users/123/tgbox-health-release，分支codex/health-check-release，base=main。#84–#88已合并，0027与Bot/Admin/Web已部署；真实头像/常规tick及配置保护读回见RELEASE.md。历史隐藏未恢复，完整巡检/人工功能验证/旧字段清理仍未完成。PR检查与合并状态按远端最新核验。

2026-12-03：用户授权合并 #110，整合最新 main 的索引，保留健康通知发布记录和后续专题入口；本次只改文档，无新增生产迁移或资源操作。原头 Linux CI 已通过，整合后以新头 CI 为准。


## 2026-12-03 合并核验

用户授权 #104 及之后开放 PR 合并，之前开放 PR 保持不动。#104 已合入 main affd249，更新后全仓 CI 47037032194 成功；本地构建 91/91、Web 类型 0 错误/0 警告、变更源码 Biome 通过。#107 已合入 b8e02c8，整合 #104 后 CI 47037275670 成功；#110 已合入 4b1cfbd，冲突整合 CI 47037078035 成功。保留后续 TinyAdz / Social Bar 删除，未操作生产配额、迁移或外部广告设置。#104 触发现有 Web 自动发布，结果以 Actions 为准，真实广告填充未点验。本节取代旧等待授权及未合并快照。


## 2026-12-05 来源故障诊断日志

恢复入口 C:/Users/123/.codex/worktrees/health-source-logs/tgbox，codex/health-source-logs，独立草稿 PR 待登记。实现与查询说明见 [SOURCE-DIAGNOSTICS](SOURCE-DIAGNOSTICS.md)。复用 Workers Logs，记录每次失败、写入结果及成功恢复；无新增 D1 查询/表/迁移/清理任务，退避/预算/发布保护保持。既往两次异常具体错误未留存，不声称已查明或修复原始抓取原因。验证结果完成后追加；尚未合并部署。


2026-12-05 本地验证：Telegram 全量8文件108项通过；core 全量20文件192项通过，最终诊断专项2项再次通过；Bot 全量17文件196项通过，新增普通/头像巡检用例后刷新专项38项通过。12个变更源码/测试文件 Biome 与 git diff --check 通过。源码复核确认每请求回调在批次合并前执行、原状态写入/预算/退避保持、未新增 D1 调用、错误名及顶层/直接 cause 错误码固定允许列表。全仓类型检查正在收尾；远端 Linux CI 待 PR 触发，未生产部署或发送消息。


2026-12-05 最终本地检查：全仓 turbo typecheck 11/11任务通过，Web 362文件0错误/0警告（既有 keyCode 弃用提示1项）；最终 Telegram 108项、core诊断专项2项、Bot刷新专项38项通过。前述“类型检查正在收尾”由本段完成结果取代。


2026-12-05 已提交独立草稿 [PR #153](https://github.com/forfreek/tgbox/pull/153)，base=main 8e3fe7e，源码 c4f85e8；分支 codex/health-source-logs。上述待登记由本段取代。本地验证结果见 STATE/SOURCE-DIAGNOSTICS；Linux CI 按最新 PR 头核验。尚未合并部署，原始两次抓取失败根因仍待新诊断观察。


## 2026-12-05 发布核对补齐 Web 持久日志

用户已授权触发部署，#153 合入 main7357ac0。发布前 Cloudflare settings 读回发现 Bot/Admin observability 已启用且100%采样，Web 无 observability 配置；原文“复用现有日志且配置保持”不适用于 Web。为确保网站提交路径的诊断可查询，补 apps/web/wrangler.jsonc observability.enabled=true，使用默认全量采样；不启用 traces，不新增资源，不改绑定/变量/配额/退避。单独配置修补PR待登记。原#153实现和验证保持，发布流程和版本在 SOURCE-DIAGNOSTICS-RELEASE.md 收尾。


## 2026-12-05 来源诊断日志发布完成

用户授权触发部署后，#153/#154已合入main3c0bc94；Bot38fe88ed/Admin5341d02f/Web80d3e768均100%流量，最终main CI47503301602与Web47503301657、Admin47502857006、Bot47503134777均成功。三端代码含故障/恢复日志，6项HTTP检查通过，Web真实health请求持久日志可查；绑定/变量、Bot调度和AI设置配额保持。新Bot真实Cron在既有来源冷却下正常延期，没有提前解除退避。

恢复 C:/Users/123/.codex/worktrees/health-source-logs/tgbox，记录分支codex/health-source-logs-release-records；详见 [SOURCE-DIAGNOSTICS-RELEASE](SOURCE-DIAGNOSTICS-RELEASE.md)。原未部署和Web配置保持描述由本次发布核对取代。完整自然失败/恢复日志字段待真实事件观察，历史抓取故障具体原因仍未确认。记录PR待登记，仅文档不部署。


2026-12-05 发布记录独立草稿 [PR #155](https://github.com/forfreek/tgbox/pull/155)，分支codex/health-source-logs-release-records，基于最终main3c0bc94。#153/#154已合并发布，#155仅记录，不触发生产部署；本地diff检查通过，记录PR最新CI按远端核验。


## 2026-12-25 主页结构失败排查

生产Bot/Admin获取共享tme_profile退避。已留存日志确认ioslitmit为HTTP200/parse_error/14ms，同checkId退避CAS成功。原诊断未保留响应结构，不能声称已排除软拦截。精确匹配tgme_page容器是候选脆弱点，尚未证实本次DOM变化。新增固定枚举、布尔及数字结构字段，不记录正文/任意头值，不改退避和额度。证据、限制及发布门禁见PROFILE-PARSE-DIAGNOSIS.md，测试与PR见STATE。


2026-12-25 独立草稿[PR #239](https://github.com/forfreek/tgbox/pull/239)已提交，实现dc59798；Telegram111/core259项、四包类型及格式/diff检查通过。未合并部署，不等待CI，实际检查状态按PR最新头核验。生产结构采证及根因修复仍待，详见PROFILE-PARSE-DIAGNOSIS.md。


## 2026-12-25 结构诊断发布回执

#239已合并main8c4b363，三端发布及PR/main CI成功。后台原链接只读实时预览可识别，未改变原审核或条目资料，偶发上游原因仍待复现。三端bindings/observability/Cron与AI设置均保留；Bot发布曾覆盖控制台Issues，已PATCH恢复，今后发布须逐项核对。证据和限制见PROFILE-PARSE-RELEASE.md；记录分支codex/telegram-profile-diagnosis-release，仅文档不再部署。


2026-12-25 发布记录独立草稿[PR #240](https://github.com/forfreek/tgbox/pull/240)，分支codex/telegram-profile-diagnosis-release，回执0f998bb；392个相对链接与diff检查通过。本PR仅文档，不再部署；#239代码已经生产发布，详细证据见PROFILE-PARSE-RELEASE.md。
