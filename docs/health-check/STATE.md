# 当前状态

## 2026-12-31 聊天收录重试

[PR #266](https://github.com/forfreek/tgbox/pull/266) 已合并至 da556b0 并发布，见 [Web](https://github.com/forfreek/tgbox/actions/runs/52783573171)、[Bot](https://github.com/forfreek/tgbox/actions/runs/52784163524)、[Admin](https://github.com/forfreek/tgbox/actions/runs/52784308820)。下方未发布状态为历史记录。

[草稿 PR #262](https://github.com/forfreek/tgbox/pull/262)，工作树 /workspace/tgbox，分支 `codex/submit-profile-fallback`，整合 main 8acff08。保留原分支 07c7e9c 的提交历史，更新[重试与对照验证](BOT-PROFILE-RETRY.md)。本次重试尚未合并、部署。

整合后本地验证通过。Telegram 133 项、Core 来源诊断 14 项、Bot 收录和巡检 70 项，共 217 项。Telegram、Core、Bot、Admin 类型检查、9 个 TypeScript 文件的 Biome 和 git diff --check 通过。相对基线未修改数据库、后台、Web 或工作流。

## 2026-12-30 提交隔离与 Workers Logs

工作树 /workspace/tgbox，分支 `codex/profile-failure-evidence`，基线 `4f0c733`，[草稿 PR #266](https://github.com/forfreek/tgbox/pull/266)。已撤回早期草稿的 D1 诊断存储、清理与后台查询设计。保留对照请求和脱敏日志，详见 [MEMORY](MEMORY.md)。未合并、未部署，生产数据未改动。

本地验证通过。Telegram 118 项、Core 来源诊断 9 项、Bot 巡检 38 项。Telegram 和 Core 类型检查、变更文件 Biome、git diff --check 通过。对照基线 apps 和 packages/db 无差异。线上日志需发布后验证。

2026-12-27 纯文档合并核对。工作树 C:/Users/123/.codex/worktrees/tgbox-merge-dec25-27/tgbox，在各 PR 原分支同步 main，保留验收和审查记录。未触发生产部署。本批涉及 [#240](https://github.com/forfreek/tgbox/pull/240)。

## 2026-12-25 结构诊断已合并部署

按用户明确授权，#239已合并main8c4b363，Web51765320438/Bot51765329037/Admin51765718243及PR/main CI全部成功。三端100%流量且生产代码含新字段。原ioslitmit后台只读实时预览成功，未复现失败；不改原审核结果或已有资料。最终bindings/完整observability/Cron及AI设置与发布前一致；Bot Issues被发布覆盖后已恢复。详见 [PROFILE-PARSE-RELEASE](PROFILE-PARSE-RELEASE.md)。

恢复分支`codex/telegram-profile-diagnosis-release`，工作树由原入口导航；发布记录独立草稿PR待登记。下一步查询新发生的结构异常，原上游原因仍未确认，不将诊断部署称为根因修复。下方未合并部署状态为历史。

## 2026-12-25 收录失败与主页结构诊断

当前分支`codex/telegram-profile-diagnosis`，main基线8e87dc6；独立工作树恢复入口由原任务索引维护。先读 [PROFILE-PARSE-DIAGNOSIS](PROFILE-PARSE-DIAGNOSIS.md)。生产17:18:44 ioslitmit请求的HTTP200/parse_error与同checkId全局退避已核实，17:30:40其他条目成功解除来源冷却。此次失败日志已保留；旧诊断未记录响应结构，不能断言200正文的具体内容或排除软拦截。

已补固定枚举/数值/布尔页面结构字段，不改变抓取、退避或发布规则。Telegram111项、core259项、Telegram/core/Bot/Admin四包类型及diff检查通过。独立草稿PR交付中，未合并部署；下一步授权发布后复测，生产发布须明确授权。本段优先于下方历史状态。

## 2026-12-02 通知链生产发布

最新本地发布工作树（路径已脱敏），分支 codex/health-notifications-release，基线main e281b1a。用户已明确授权“pr推送部署”；PR #109已合并，0028生产迁移已完成，Bot新版本于16:23:30接100%流量，原Web自动发布成功。发布记录见NOTIFICATIONS-RELEASE.md。以下开发节保留上线前历史边界。

发布前备份、本地dry-run、main CI46840295095及runtime发布46840452408成功；保护读回全部保持。16:25常规tick成功（32子请求），16:30真实通知sent=1/failed=0（通知7次、共享总计42<=45）；D1首次投递成功、无错误。Telegram已接受，不冒充管理员已阅读。发布记录独立草稿 [PR #110](https://github.com/forfreek/tgbox/pull/110)，文档检查通过，远端CI按PR最新头核验。未改AI设置/配额、人工稿或条目发布状态，未人工伪造异常。

记录PR初轮CI46842366968的既有AI摘要admin测试超时5000ms，未改配置本地单worker复跑该文件22项通过；详见发布报告。此记录节点只改文档，最后远端状态按PR头核验，不能把初轮超时当通过或生产发布失败。

已处理PR #110审查评论4766740271：移除本节点公开文档新增的账号标识、具体OAuth权限清单及部署版本标识，包括STATE/MEMORY中的版本副本；保留Git提交、工作流和核验结论。邮件及评论报告的是运维元数据披露，未报告凭据正文；原始证据保留在本机私有备份。定向内容检查及git diff --check通过，未改运行代码/配置或再次部署；最终CI按PR头核验。

同轮评论4766792743、4766792819指出本节点新增的本机绝对路径，已同步脱敏发布报告、总索引及本节工作树路径，并泛化私有备份目录。分支名和相对文档链接保留，准确本地恢复入口在本机原任务索引中维护；不扩大为全库历史文档改写。

## 2026-12-02 健康异常通知链

本节为当前节点，后续2026-11-27段落是历史边界。工作树 C:/Users/123/tgbox-health-notifications，分支 codex/health-notifications，基线main 953367a。用户已授权开发交付，生产迁移/合并/部署未授权、未执行。独立草稿PR #109：https://github.com/forfreek/tgbox/pull/109 。最新远端CI按PR头提交检查核验。

- 已完成新健康结果到现有审核群/管理员通道的通知连接、同事务outbox、按接收人去重/失败退避/429暂停、异常恢复和来源汇总。实现及上线操作单见NOTIFICATIONS.md。
- 每15分钟有预算时最多2条接收人投递，预留最多11次子请求；保留USDT/广播优先。只通知复核，不隐藏/恢复条目、不测试机器人回复。
- 最终数据库113项通过；Bot全量187项、core161项通过；最终schema和领取预算改动后的Bot通知专项7项通过；旧库升级1项、scripts类型检查、全仓typecheck11任务通过。初轮发现来源CAS依赖meta.changes=1，已改RETURNING并经回归修复。
- 本地源码审查已核对事务、去重、租约/迟到确认、绑定/status保护、恢复收件人、429、请求预算及Secret日志保护。实现80e877d已通过Linux全仓CI [46835156588](https://github.com/forfreek/tgbox/actions/runs/46835156588)（格式/全仓类型、全仓测试、scripts类型与测试全部成功）；后续仅文档提交，PR头检查另核验。没有发送真实消息或修改生产数据/资源/AI设置，真实收件尚未验证。
- 下一步：PR审查；等待明确生产授权后按操作单上线。历史健康专题阶段三/四未完成项保持。

核验日期：2026-11-27，Asia/Shanghai。

- 工作树C:/Users/123/tgbox-health-check，分支codex/health-check-stage1，基线main 31778c9。
- 用户已授权拆分任务并按阶段实施；当前实施阶段一。阶段二统一证据/策略，阶段三历史修复，阶段四生产验收及清理，范围与验收见PLAN。
- 已实现已有资源占位页unknown、正常主页不被预览重定向推翻，以及头像优先通道仅写头像且不影响健康/发布状态。
- 新收录身份限制保留，不将未知自动收录。机器人身份可识别与功能可用没有合并成一个结论。
- 阶段一仍保留常规轮询旧type_changed策略与历史字段，明确由阶段二替换、阶段四清理；历史误隐藏未处理，不能声称完整问题解决。
- 验证结果和PR在完成后追加。生产未部署、未改数据、未执行迁移；原任务工作树修改保留。

## 阶段一验证与交付

- Telegram全套7文件91项通过；core全套15文件159项通过；bot刷新专项32项通过，bot全套15文件172项通过。
- Telegram/core/bot类型检查通过，6个变更TypeScript文件Biome检查与git diff --check通过。首轮类型检查发现测试残留的previewRedirected参数，已移除并复查；该判定参数已经从源码及测试删除。
- 源码审查：已有资源占位页只进入unknown，正常频道预览重定向不再改写主页判定；头像通道提前结束非头像写入且不进入存活记录；旧类型变化路径以真实类型差异测试保留覆盖，阶段二替换。
- 所有测试为本地D1/R2和模拟网络，不以测试通过当作真实Telegram恢复或生产验收。

- 阶段一草稿PR #84：https://github.com/forfreek/tgbox/pull/84 。代码d51150f；Linux全仓CI按PR最新检查核验。阶段一代码交付完成，尚未合并/部署；下一节点为阶段二契约、数据模型及策略统一。

## 阶段二2A契约节点

2026-11-27：用户要求PR下一步，进入阶段二，先交付2A契约和迁移设计。当前工作树C:/Users/123/tgbox-health-contract，分支codex/health-check-contract，堆叠base=codex/health-check-stage1（#84，e1b2576）。阶段一工作树历史边界保持。

- CONTRACT.md定义正向识别/不确定/身份复核与发布状态分离、机器人功能结果独立、当前web自动隐藏/恢复充分证据清单为空。
- 已按源码梳理Cron、手动、新增/审核、后台列表/仪表板/标签、Bot三语、seed与snapshot消费者，列清旧字段迁移、16槽有界证据存储、幂等/乱序/binding保护及请求预算验收。
- 本节点只文档，未创建表/修改运行时/UI/生产，也没有真实采集证据或恢复历史条目。阶段二实现与验收仍为2B，不声称已完成。
- #84仍未合并；CI结果按当前远端核验，不将先前检查快照当最新结果。
- 2026-11-27核验：阶段一#84全仓CI 45942342071通过（check 1m58s）。2A文档经源码入口核对与git diff --check验证，未改可执行代码，因此不重复运行实现测试；2A与后续2B不可混为已实现。
- 2A已提交草稿PR #85：https://github.com/forfreek/tgbox/pull/85 ，base=codex/health-check-stage1，代码9727ce2。阶段一#84已标记ready且CI通过；两PR均未合并。本节点git diff --check通过，远端CI按PR最新检查核验。

## 2026-11-27 阶段二2B1数据与判定基础

- 工作树C:/Users/123/tgbox-health-data，分支codex/health-check-data，基线2A a2d88eb，堆叠base=codex/health-check-contract（#85）。独立PR待完成验证后登记。
- 新增共享证据/功能/身份确认校验与判定、0027本地迁移、16槽证据、事务化条件写入、有界分页及来源退避/CAS。实现和限制见DATA.md。
- 当前只交付2B1；2B2的Cron/手动/后台/三语/收录入口与预算接入未实施，旧运行路径仍存在，阶段二整体未完成。本节点未执行生产迁移、部署或历史数据修复。
- 不将2B1 API导出当成已有生产观测。新API没有发布状态变更权限，未来入口亦不得退回旧自动隐藏。

## 2B1验证结果（2026-11-27）

- shared全套9文件205项、db全套17文件96项通过；最新数据/来源专项22项通过。Node SQLite旧库升级测试1项、scripts类型检查通过。
- 全仓turbo typecheck 10个实际任务通过，Astro314文件0诊断；11个变更TS文件Biome及git diff --check通过。
- 本地pnpm check因未改动文件大量CRLF格式诊断未通过，没有批量格式化全仓；Linux全仓CI按PR最新检查核验。
- 源码审查核对条件UPSERT与证据同事务、16槽采样与功能明细保留、复核栅栏、actor/时间需可信服务端、来源CAS与不提前解除Retry-After，以及静态导出allowlist未扩入私有表。
- 2B1是可独立审阅的基础实现；2B2运行/UI接入、整体tick预算与浏览器验证尚未执行。没有授权或执行生产迁移/部署/历史恢复。
- 2B1已提交草稿PR #86：https://github.com/forfreek/tgbox/pull/86，base=codex/health-check-contract（#85），代码14635f0。#85 CI 45942928545核验通过；#86 Linux CI按最新检查核验。下一节点2B2接入运行/UI并停用旧隐藏路径，本节点不声称已完成该工作。

## 2026-11-27 阶段二2B2运行与后台集成

当前工作树C:/Users/123/tgbox-health-integration，分支codex/health-check-integration，基线2B1 90ba34e，堆叠base=codex/health-check-data（#86）。阶段二运行/后台本地集成完成，详见INTEGRATION.md；独立PR创建后登记。

- Cron/手动/收录/审核/Bot采集接入统一证据与来源退避；旧自动隐藏/恢复调用和失效通知已停用，头像通道不写健康。
- Admin列表/仪表板/证据与人工验证、服务端白名单/actor/审计事务、三语Bot口径接入；未知不自动收录或恢复。已解决D1 batch联合查询重复entry_id导致列映射错位，并加入成员与健康过滤回归。
- 本地全量Telegram96/core161/db99/Admin113项通过；Bot全量175项通过，随后新增admin三语专项12项与刷新36项通过。全仓typecheck10任务、Admin生产构建、Node旧库迁移1项通过。变更文件Biome与最终Linux CI在交付检查登记。
- 浏览器桌面/手机表单、真实本地POST及审计读回、并发冲突、GET未认证401通过。仅模拟资源，未发送真实机器人消息；不将QA视为生产验证。
- 2B1 #86 Linux CI45944985860核验通过。阶段三历史评估、阶段四生产发布/观察/旧列清理尚未执行；禁止把本节点交付写成线上已修复或专题结束。生产迁移/部署/数据恢复均未执行。

2026-11-27 2B2运行/后台已交付草稿PR #87 https://github.com/forfreek/tgbox/pull/87 ，base=codex/health-check-data（#86），代码ece8088。恢复 C:/Users/123/tgbox-health-integration/docs/health-check/STATE.md、INTEGRATION.md。#86 CI45944985860通过；#87 CI按最新检查核验。生产未迁移/部署，未恢复历史条目；本工作树此前节点边界保留。

2026-11-27 PR #87 CI45949457611：lint/typecheck通过，测试发现繁体生成词典不同步（简体源格式化后未重生成，且localeCompare受宿主ICU默认排序影响）。已修正为固定码点顺序、规范生成换行，按最终简体源重新生成；同步测试只忽略checkout换行，新增禁止宿主localeCompare及CRLF/LF等价回归。Hant本地6项与类型检查通过；最新完整CI待核验。

2026-11-27 PR #87 CI45949801379：Hant同步、lint/typecheck及其余9个包测试通过，Web Mini App测试4项因DB mock缺readHealthSources失败。已补齐mock并发现/修正Mini App preview直接采集漏接共享退避；新增真实采集函数下preview+submit冷却期零网络/零收录回归，API63项通过。Mini App未确认文案改为本次未确认，seed离线CLI仍仅作正向导入校验，不写新健康或发布决策。

## 2026-11-27 阶段三只读复核（最新）

- 当前工作树C:/Users/123/tgbox-health-history，分支codex/health-check-history，基线9f41632，堆叠base=codex/health-check-integration（#87）。#87 Linux CI45950431638于本次核验成功，仍OPEN/draft，未合并/部署。
- 生产SELECT重新确认12条系统隐藏+3条上线旧异常；实时网页5条当前channel可识别、1条bot识别为channel、9条占位无法确认。见HISTORY.md与四份精简证据，不把可识别写成原主体或机器人功能确认。
- 首次Node直连超时后停批，等待退避到期并沿现有代理重采；20次GET完成15条。二次只读导出的15条与之前一致，所有查询0写入；新迁移/健康表未上线。
- 新增只读采集/评估与指纹工具，没有生产应用命令；Node专项8项和scripts类型检查通过，PR/最终CI在交付后登记。
- 阶段三正式数据修复尚未完成：需要安全版本上线、独立人工原主体证据、明确恢复授权、新鲜快照及本地执行器演练。阶段四生产观察和旧列最终清理亦未完成。本节点无生产变更。

2026-11-27 阶段三只读复核草稿PR #88 https://github.com/forfreek/tgbox/pull/88 ，base=codex/health-check-integration（#87），代码aa574b7。最新恢复 C:/Users/123/tgbox-health-history/docs/health-check/STATE.md、HISTORY.md。15条候选中5当前公开身份可识别、1类型异常、9无法确认；未迁移/部署/恢复，旧工作树历史边界保留。

2026-11-27 PR #88首轮CI45953535909在未改动snapshot的build-site-data.test.ts第362行触发5000ms超时，格式/类型检查通过。该文件随后本地单worker完整复跑28项通过（53.63s）；没有改业务代码或放宽测试超时。Node新增专项8项+迁移1项、scripts类型与变更Biome通过；最终提交CI重新核验。

## 2026-11-27 合并部署（最新）

用户已明确授权“pr 合并部署”。#84–#88已按顺序合并main acf9e3d；0027生产兼容迁移、Bot/Admin及最终Web部署完成。记录工作树C:/Users/123/tgbox-health-release，分支codex/health-check-release，实际版本与验证见RELEASE.md；后续真实常规tick与最终保护读回待追加。历史12条未恢复，原主体/机器人功能验证、完整巡检和旧列最终清理仍未完成。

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


2026-12-25 独立草稿[PR #239](https://github.com/forfreek/tgbox/pull/239)已提交，实现dc59798；Telegram111/core259项、四包类型及格式/diff检查通过。未合并部署，不等待CI，实际检查状态按PR最新头核验。生产结构采证及根因修复仍待，详见PROFILE-PARSE-DIAGNOSIS.md。


2026-12-25 发布记录独立草稿[PR #240](https://github.com/forfreek/tgbox/pull/240)，分支codex/telegram-profile-diagnosis-release，回执0f998bb；392个相对链接与diff检查通过。本PR仅文档，不再部署；#239代码已经生产发布，详细证据见PROFILE-PARSE-RELEASE.md。
