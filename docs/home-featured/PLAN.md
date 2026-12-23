# 首页精选实施计划

2026-12-23 发布切换修复：现有Cron先确认再发布；构建后把已验证语言详情路径写入静态容器，Web一次KV读取后按当前静态详情筛选跨构建包，移除仅编号不同造成的隐藏；过期/禁用/非法包仍隐藏。87项定向测试、四处类型检查、Biome/diff通过；无新增依赖/访客请求/调度或生产操作，CPU解析增量未线上量化。独立工作树home-featured-handoff/tgbox，codex/home-featured-handoff，base main529c7f2。恢复 [HANDOFF](HANDOFF.md)。Web需正常构建发布、Admin需现有runtime部署，尚未执行。


2026-12-20 按用户确认修复已打开页面到期消失：移除浏览器端有效期隐藏及计时器，已渲染卡片保持至刷新/导航，包含后台切回及BFCache恢复；服务端过期/禁用/版本校验保持，新请求仍最多一次KV、无D1。旧页面不保证15分钟内撤销或自动更新，优先于先前浏览器到期隐藏约定。无新增依赖/轮询/Cloudflare请求及调度变更。三语系统Edge定向夹具通过（16分钟模拟、pageshow、暂停、移除、请求0/运行异常0）；Biome/diff通过，完整Astro端到端及线上发布未执行，交CI/后续授权。发布切换空窗仍待单独修复。独立工作树home-featured-retain-open/tgbox，分支codex/home-featured-retain-open，base main cd73464。


2026-12-19 用户授权合并收尾：#200（90f8b97）、#201（72fe3ae）、#202（9d70b5d）已依次普通合并main，#203已改base=main，作为最后配置及实机记录节点提交合并。10:40 UTC线上独立读回：enabled/published均1，JOBS1/CONFIRM1/诊断0；Cron已刷新generation18，新活动构建6f56cb6d，安全期限有效。iPhone12/iOS26/Chrome三语用户自测无问题已记录。继续公开测试，不自动关闭；最终合并提交及CI/发布状态以GitHub实时记录为准。本次不重复整套测试、不修改生产数据。


2026-12-19 实机反馈已收到：用户在 iPhone 12 / iOS 26 / Chrome 测试简体、繁体、英文，目前未遇到问题。记为单台真实iPhone的用户自测反馈，未单独量化五项操作或性能指标，不扩展为Android/Safari验证。与既有单资源撤销实测合并，先前请求的两项验收已有对应证据；继续按授权公开测试，不执行关停或额外部署。追加至草稿PR #203。


2026-12-19 用户授权持续公开测试，替代此前短期自动收尾：线上精选enabled=true/revision23、已发布generation12，三语首页均200/可见30张；JOBS1/CONFIRM1/诊断0保持，既有Cron持续刷新，不主动定时关闭。实机结果仍待用户反馈。源码同步JOBS1避免后续Admin部署覆盖线上设置，待PR合并；无额外全站构建。独立工作树home-featured-public-test/tgbox，codex/home-featured-public-test，依赖#202；恢复 [PUBLIC-TEST](PUBLIC-TEST.md)。


2026-12-19 单资源撤销已实测通过：同构建 f6d3529b/Web4d100f93，简体 @qumao 禁止后消失，三语仍各30张，SJC首次观察上界24.864秒；已恢复原五条人工规则，关闭并发布 revision21/generation11，三语首页200/隐藏0张、JOBS0/CONFIRM1/诊断0独立读回。用户确认可配合实机，但设备及五项结果尚未收到，实机门槛保留。独立工作树 home-featured-final-acceptance/tgbox，codex/home-featured-final-acceptance，依赖#201；恢复 [FINAL-ACCEPTANCE](FINAL-ACCEPTANCE.md)。本节点无运行源码变更，无额外构建。


2026-12-19 同构建禁用撤销通过：aa027ee5/Web c12e5e44全程一致，三语从各30张到隐藏0张，LAX首次观察上界最大76.539秒，早于旧包到期；仅六次GET，不代表全球传播。已恢复精选false/JOBS0，长期CONFIRM1保持。home-featured-revocation/tgbox，codex/home-featured-revocation，依赖#200，恢复 [REVOCATION](REVOCATION.md)。实机及单资源撤下仍待办。


2026-12-19 #199已普通合并main11bee469；持续确认下两次正常发布50468730680/50469622916真实成功暂存并由Cron confirmed/attempts1。最新active=aa027ee5、revision14、generation2、精选false，与Web c12e5e44唯一100%版本一致；确认1/诊断和推荐任务0保持，三语完整HTTP200/隐藏通过。独立记录树home-featured-confirm-live/tgbox，codex/home-featured-confirm-live，恢复 [CONTINUOUS-VERIFIED](CONTINUOUS-VERIFIED.md)。同构建撤销及真实手机仍未完成。


2026-12-19 用户授权长期确认：CI CANDIDATES=1，Admin CONFIRM=1已实际开启/独立读回；MANIFEST=0、诊断/推荐任务0、D1精选false保持。源码确认配置同步1待合并，已有Worker5项/目标JSONC/Biome通过；不额外构建，下一自然发布的自动确认尚待观察。工作树home-featured-confirm-always/tgbox，codex/home-featured-confirm-always，恢复 [CONTINUOUS-CONFIRM](CONTINUOUS-CONFIRM.md)。


2026-12-19 手机导航本地复核：home-featured-mobile-review/tgbox，codex/home-featured-mobile-review，依赖#197。390×667/900复现临时叠放，正常滚动后两行均可见；新增复核与既有纵向触摸模拟2项通过，截图已查看，无需布局改动。撤销同构建观察操作单已准备、尚未线上执行，见 [MOBILE-REVIEW](MOBILE-REVIEW.md)。没有生产操作，真实手机仍待办。


2026-12-19 短期线上验收已结束：#195/#196合并，实际50448668584严格确认新构建；后台启用/发布三语各30张约5分钟后关闭并发布空墓碑，Admin/CI临时开关均0。12个线上样本CLS0，首页CPU关闭1/4ms、精选12/20ms（中位/最大，各6条）；真实手机、导航覆盖与同构建撤销传播仍待办。恢复 [LIVE-ACCEPTANCE](LIVE-ACCEPTANCE.md)，工作树home-featured-live-acceptance/tgbox，codex/home-featured-live-acceptance。


2026-12-19 本地必要验收：独立工作树 `C:/Users/123/.codex/worktrees/home-featured-acceptance/tgbox`，分支 `codex/home-featured-acceptance`，依赖 #195/1baff6a；恢复 [ACCEPTANCE](ACCEPTANCE.md)。Core安全7项、原生HTMLRewriter集成33项、Edge定向交互12项通过；同构建12个本地性能样本CLS/动画请求均0。明确15分钟原始期限和离线终端边界；没有生产操作，线上CPU/KV、现场INP和真实手机仍待验收。


2026-12-19 首次真实CI→Admin严格确认成功：#194合并main ca1e7b0，Admin50444217786/CI50444511038实际发布，候选ca7be7d1的6267条投影首次Cron confirmed/attempts1，revision7→8且active与同次Web/manifest一致。确认开启约99秒后恢复0，其余绑定不变，CI/直接确认/诊断/推荐任务均0，精选false；确认后完整三语HTML/隐藏状态复核通过。独立记录树home-featured-confirm-verified/tgbox，codex/home-featured-confirm-verified，恢复 [CONFIRM-VERIFIED](CONFIRM-VERIFIED.md)。性能、三端、撤销与小变化样本等待办保留，不是正式启用。

2026-12-19 受控上线部分完成：#190—#193合并/main e745630，备份恢复/0040—0041/Admin发布成功，真实CI50441892815成功暂存6273条投影候选（实际变化5586/删除189），未激活。发现消费者拒绝合法头像v参数，Admin未启用；修补home-featured-avatar-proof/tgbox，codex/home-featured-avatar-proof。必要20项/Admin类型通过，修补未部署；所有相关开关0、原revision7/active保持。见 [CONFIRM-ROLLOUT](CONFIRM-ROLLOUT.md)。CI通过后沿用授权继续，不重复询问。

2026-12-19 Admin消费者代码节点：home-featured-confirm-consumer/tgbox，codex/home-featured-confirm-consumer，依赖#192/595955f；独立默认0开关，单候选租约/摘要校验/两轮精确三语证明/受版本和期限守卫的batch确认。必要18项/Admin及db类型/构建通过；0040—0041未生产迁移，未部署或改开关，真实CI端到端演练待办，精选关闭。恢复 [CONFIRM-CONSUMER](CONFIRM-CONSUMER.md)。

2026-12-19 CI可信候选生产者开发：home-featured-candidate/tgbox，codex/home-featured-candidate，依赖#191/a0ec59f。默认关闭--stage-only先校验实际HTML/部署回执和完整D1读回，再登记小证据pending候选，不激活；0040未生产迁移，Admin消费者下一节点。必要9项/scripts及db类型通过，未部署或改开关。恢复 [CANDIDATE](CANDIDATE.md)。

2026-12-19 现有Admin云端可达性真实验证通过：三语200/无挑战/HTML和容器canonical均匹配，reachable；探针仅开启4分38秒后恢复0，任务0/其他绑定一致，独立GET及D1控制行保持。当前Admin恢复版本bc0b0f59，未激活清单。独立工作树home-featured-access-check/tgbox，codex/home-featured-access-check，依赖#190/fb6e014；见 [ACCESS-CHECK](ACCESS-CHECK.md)。下一步开发可信候选→严格确认闭环，不能以探针代替证明。

2026-12-19 已授权发布：#184/#185/#187/#188按序合并，main3dde049；主库备份本地恢复验证通过，0038/0039迁移并API读回成功。Admin50353242245及最终Web50353815873实际部署成功，API版本/真实回执一致；精选/任务/探针/仓库确认仍关闭。原活动revision7/generation0保持，无新清单导入。恢复 [RELEASE-DELTA](RELEASE-DELTA.md)，工作树home-featured-delta-release/tgbox，codex/home-featured-delta-release。只核验实际发布，不重跑上游41项；线上HTTP最终补记另列。

2026-12-19 变化增量节点：工作树 C:/Users/123/.codex/worktrees/home-featured-delta/tgbox，分支 codex/home-featured-delta，依赖 #187/c76f0ec。新增/改卡写变化行，撤下写删除标记，不原地改旧快照；16层上限后压实。必要41项/scripts及db类型通过，规模/生产演练留待办；未迁移部署。恢复 [DELTA](DELTA.md)。

当前节点：无变化部署复用不可变详情清单，见 [REUSE](REUSE.md)。工作树 C:/Users/123/.codex/worktrees/home-featured-reuse/tgbox，分支 codex/home-featured-reuse，依赖 #185；必要验证40项及scripts/db类型通过，未迁移/部署。来源保护与新部署证明保留；有变化时仍全量，逐条增量和扩大验证列待办。

当前补充：大HTML证据归档改成手动显式导出、默认关闭，日常发布只保留小manifest/原始回执等，不反复打/传约143MB；需要受控确认时同次真实部署传export_featured_evidence=true。该改动未部署，不改变D1导入策略，不替代尚未完成的自动确认或成本实测。

2026-12-11 成本节点：解释安全证明与全量投影/大包搬运不是同一要求，先按manifest精确归档，真实样本本机减12.15%但仍143MB，见[COST](COST.md)。不把临时归档当长期方案，也不把访客D1为0说成全部开销0。下一步仍先#184云端可达性验证，再做可信CI暂存/Admin确认及清单指纹复用评估；本次没有改D1结构或放宽证明、没有生产写入。

当前开发已补现有Admin只读可达性诊断，默认0，复用原五分钟Cron；Admin180项/类型/构建通过，尚未部署云端实测。下一步先上线默认关闭，再短期启用诊断取证并恢复；若真实可达，再开发可信非活动暂存→严格证明/CAS链路。不要把诊断成功当确认完成，也不安装外部常驻程序。

2026-12-11 最新：#183修补已合并发布，正式CLI新构建6408条确认成功，见[CONFIRM-RELEASE](CONFIRM-RELEASE.md)。长期确认方案尚未闭环；用户未同意常驻本机/额外服务器。下一节点优先实测既有Admin Worker公开首页fetch的Bot Fight可达性，再评估复用五分钟Cron确认非活动候选的可信链路；不先安装runner/后台任务，不默认增加运行依赖。精选计算/展示维持原Cloudflare架构，持续自动化及真实生产验收完成前不开放。

2026-12-11 当前：#182已合并发布，受控本机使用真实证据完成6405条清单严格确认，独立读回通过，见[CONTROLLED-CONFIRM](CONTROLLED-CONFIRM.md)。修补远端文件导入输出与查询结果的混用，尚待合并；下一步接通每次静态发布后的持续受控确认，并补真实认证/手机等门槛，不因首次成功直接开启精选。归档实际约163MB，后续按实际数据缩减。

2026-12-11 当前路线：诊断已上线并精确定位Bot Fight拦截。用户选择保留该防护，转受控环境执行现有严格确认；本次开发保存真实部署回执/静态文件/哈希的交接，见[PROBE-RELEASE](PROBE-RELEASE.md)。先上线与实际确认，再解决每次静态构建的持续执行；未完成前不启用精选，不以本机一次成功替代自动化验收。

2026-12-11 清单确认尝试：48707510427两次在首次严格探针拒绝，已恢复确认开关0，D1仍未激活；新增诊断修补及未完成门槛见[MANIFEST-RELEASE](MANIFEST-RELEASE.md)/STATE。先定位runner实际响应，再重试清单，不进入模块/任务启用。

2026-12-11 最新：#178/#179按序合并，仅Web修补已发布；真实产物绑定的两轮三语探针及另15项HTTP通过，见[BUILD-PROOF-RELEASE](BUILD-PROOF-RELEASE.md)。构建确认阻塞已解决；下一步是按授权激活详情清单、首次推荐发布及真实验收，不重复修补开发或提前开启模块/任务。

2026-12-11 构建证明修补：关闭态生产发现首次/新构建确认死锁，独立分支保留有效空隐藏容器，串联原生HTMLRewriter与实际探针回归，见[BUILD-PROOF](BUILD-PROOF.md)/STATE。修补未上线；清单/任务/模块放行在修补线上证明之后，开发CI继续用户反馈。

2026-12-11：已授权并完成关闭态生产迁移/依赖合并/Web+Admin部署，证据见[RELEASE-DISABLED](RELEASE-DISABLED.md)。线上发现降级删除构建标识阻塞严格清单确认，先独立PR修复并验证，再申请放行清单/任务/模块。节点8生产实测及真实认证/手机仍未完成；下文初始开发授权是历史边界。

核验日期：2026-12-10。任务依据：用户附件《TGSearch 首页精选资源模块开发任务》，其中第 6 节以当前聊天明确指定的 HTMLRewriter 方案替换。附件其他不冲突要求仍适用。

## 授权与交付

当前授权：拆分任务并开始开发。每节点独立草稿 PR，依赖节点堆叠并按序合并；不把开发授权视作生产迁移、资源修改、合并或部署授权。首节点交付后继续按节点推进开发，生产操作须另有明确授权。

| 节点 | 范围 | 验收与交付边界 |
| --- | --- | --- |
| 1 架构与边界 | 现状核对、架构决策、任务及验收矩阵 | 本文、ARCHITECTURE、STATE、MEMORY、索引；只交付文档，不声称功能已实现 |
| 2 契约与数据层 | 复用 Zod；配置、人工/禁止规则、发布控制、详情页发布清单；向后兼容迁移 | 配置边界、旧库兼容、CAS 冲突、唯一性及迁移本地测试；没有生产迁移 |
| 3a 推荐选择器 | 质量/语言筛选、整数配额、确定性排序与补位 | 独立纯函数/workerd 测试；不接入访客或生产数据，见 SELECTION.md |
| 3b D1 与 KV 发布 | 权威候选适配、周期持久化、短期安全凭据、Admin Cron 与手动共用发布器 | 旧任务、并发/失败、禁用/撤销、超时、三语发布；没有访客计算 |
| 4 Web 服务端注入 | 自定义入口、ASSETS、三个首页 HTMLRewriter、隐藏降级、安全渲染 | 检查真实构建配置、workerd 集成；KV 最多一次/D1 零次；路由/重定向/安全/SEO 回归 |
| 5 前端交互 | 复用设计系统、三语双行反向循环、暂停、触摸、无障碍 | 七个宽度、主题、键盘、循环边界、pointercancel、清理、reduced-motion、后台及离屏暂停；真实移动端未验不得冒称 |
| 6a 后台数据与权限 | 认证接口、配置/规则 CAS、有界搜索、状态 DTO | 先验证写入边界与状态口径；无页面/预览/发布按钮，见 ADMIN.md |
| 6b 后台页面与操作 | 标签页、草稿预览、规则 UI、候选/来源、发布操作 | 本地实现/验证完成见 ADMIN-UI；真实 Access/Telegram 成功登录单列未验；独立依赖草稿 PR |
| 7 集成与发布准备 | 成功部署清单回执、端到端、性能与操作单 | 本地实现/对照见INTEGRATION/REPORT；后续生产前核验转节点8，真实上线验收仍有门槛 |
| 8 生产发布与真实验收 | 生产前核验/完整备份恢复→关闭态迁移部署→清单/模块放行→真实指标 | 已完成关闭态生产迁移/部署与14项HTTP检查；先修复构建确认标识丢失，清单/模块放行及真实指标仍按授权与门槛执行 |

节点 2–6 的开发中只使用本地隔离数据、KV 与现有测试工具；不绑定生产写入。依赖顺序以此表为准；每个代码节点更新 STATE/MEMORY 和实际测试证据。后续独立工作树放在 `C:/Users/123/.codex/worktrees/<name>/tgbox` 并关联聊天。

## 验收矩阵

2026-12-10 生产前核验：主库0034、共享绑定/旧媒体/每日Cron已只读核实，完整FTS备份及两次恢复、真实备份上0035–0037的正常和事务故障恢复均通过，见[PREFLIGHT](PREFLIGHT.md)。verify_only已触发但未宣称通过，#176结果由用户反馈。接下来先关闭态迁移/依赖合并/部署，后续清单确认和启用需各自门槛；禁止将本次演练当生产写入/灾难恢复或整体验收授权。

2026-12-10 节点7：真实构建清单与严格部署回执确认已接入源代码，默认关闭；D1清单完整读回与CAS、旧构建保留/回滚、本地原生D1与实际Astro文件验证见[INTEGRATION](INTEGRATION.md)。60次同产物本地性能对照已完成，指标/限制见STATE/REPORT；不新增Cache API。模块整体生产验收仍须按操作单补备份恢复、实际成功回执、认证/手机、Workers CPU与账单及真实用户指标，不因本地通过自动开启或部署。

2026-12-10 节点 6b：完整后台沿用原有组件与风格交付，见 [ADMIN-UI](ADMIN-UI.md) / [STATE](STATE.md)。预览只读、手动发布 generation CAS/原子请求审计、私有来源固化与 0037 兼容迁移；真实构建 workerd 验证页面、RPC、Origin、401 及关闭开关，不把 dev auth 当作生产登录证明。Admin SSR 循环 chunk 初始化问题通过严格模块执行顺序修复并复验构建产物。下一步节点 7 先准备真实详情构建清单/成功部署回执与 0035–0037 迁移演练，保持生产关闭；性能、真实手机及上线另按门槛验收。

2026-12-10 节点 5：前端连续双行及交互完成开发，见 [INTERACTIONS](INTERACTIONS.md)。本地使用真实 Web Worker/KV 构建链与系统 Edge；七宽/明暗/三语及触摸模拟单独验证，真实手机和实际性能仍为节点 7 门槛。768px 现有页头溢出有隐藏精选后的独立基线证据，不作为精选新增问题或冒称已修复。

2026-12-10 节点 4：原生 HTMLRewriter 消费链及静态容器完成，说明见 [RENDERING](RENDERING.md)。本节点核验真实 Adapter 构建入口/路由、三语与故障降级；只含基础双行静态列表，节点 5 继续无限循环、触摸与打开页面有效期处理。真实构建清单与成功部署回执仍属节点 7；没有性能实测或生产开启结论。

2026-12-10 节点 3b：发布链与独立调度完成开发与本地验证，见 [PUBLICATION](PUBLICATION.md)。公开契约增加 deploymentId；节点 4 必须校验其与静态容器构建 ID 一致，节点 7 必须接入同 ID 的真实构建清单、成功部署回执及回滚。门槛未完成前不得开启生产执行开关。

2026-12-10 节点 3 拆为 3a→3b 两个依赖草稿 PR，保留原节点总范围和验收要求。原因是选择策略可先独立验收，D1 适配/运行时繁体数据及发布竞态须另做集成，不能用纯函数通过代替发布链通过。繁体发布数据必须构建预计算，禁止 Worker 导入构建专用 OpenCC。

2026-12-10 节点 2 进度：基础数据实现及本地验收完成，见 [DATA](DATA.md) / [STATE](STATE.md)。发布租约仅完成获取原语；结果提交/旧写恢复留节点 3，部署清单激活/回执留节点 7，不提前声称完成对应端到端门槛。

- 推荐：基础安全不受普通配置关闭；默认 30 个，频道/机器人/群组 40/40/20，分类最多 3 个，24 小时稳定；人工不能越过安全/语言/已部署详情页检查。缺额只能放宽配额，不能放宽安全。
- 发布：过期、禁用、撤销、配置变化、旧任务、KV 部分失败、重试及并发都须故障注入；禁止以 KV 传播通常耗时充当最大撤销延迟。
- 路由：`/`、`/zh-hant/`、`/en/` 执行注入；无斜杠语言首页及 index.html 别名按 Static Assets 规范跳转；查询参数、HEAD、非 GET、304、重定向、404 不错误转换；`/api/*`、`/r/*`、其他静态路径回归。
- 安全：所有动态字段运行时验证；文本/属性分别转义，详情路径从验证后的 username 和 locale 生成，头像限制既有媒体来源；不接受任意 HTML、脚本、URL 或 CSS。
- 性能硬约束：新第三方依赖/Worker/KV Namespace/访客 D1/推荐客户端 API/动画推荐请求/轮换触发构建均为 0；首页至多 1 个 KV key；第一版不用 Cache API。
- 实测：同条件基线与改动 TTFB、LCP、CLS、INP、Worker CPU、KV 读写及包体；320/375/390/768/1024/1440/1920px 截图与交互。支持环境按实际验证列出，真实 iOS/Android 触摸不能由桌面模拟代替。
- 最终报告按附件 16 项逐项提供证据；局部通过不等于整体生产验收通过。

2026-12-19 三语完整HTTP/canonical/新构建标记/精选隐藏验证通过，补记见RELEASE-DELTA；移除该项网络阻塞，后台真实认证及现有Admin执行位置的探针仍待验证。未改生产开关。
