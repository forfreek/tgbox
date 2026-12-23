# 首页精选状态

2026-12-23 用户明确授权推送发布#238，已同步main8ad81f1；仅资料索引并行冲突，双方记录保留。准备普通合并与现有Web/Admin工作流发布，不迁移、不改开关，实际结果待读回。


2026-12-23 草稿 [PR #238](https://github.com/forfreek/tgbox/pull/238)，实现b89d1ae，base=main529c7f2；发布切换详情校验与Cron先后修复，87项/类型/格式通过，无生产部署。恢复HANDOFF.md；正常Web构建及Admin runtime发布后再验真实切换。


2026-12-23 发布切换修复：现有Cron先确认再发布；构建后把已验证语言详情路径写入静态容器，Web一次KV读取后按当前静态详情筛选跨构建包，移除仅编号不同造成的隐藏；过期/禁用/非法包仍隐藏。87项定向测试、四处类型检查、Biome/diff通过；无新增依赖/访客请求/调度或生产操作，CPU解析增量未线上量化。独立工作树home-featured-handoff/tgbox，codex/home-featured-handoff，base main529c7f2。恢复 [HANDOFF](HANDOFF.md)。Web需正常构建发布、Admin需现有runtime部署，尚未执行。


2026-12-20 用户授权推送合并#218；同步main82e05ec，冲突仅docs/INDEX.md顶部并行记录，双方内容均保留，功能代码无冲突；已完成三语定向脚本/Biome验证，不重跑其他专题测试。新main CI/自动发布结果以GitHub为准，不沿用旧检查。


2026-12-20 草稿 [PR #218](https://github.com/forfreek/tgbox/pull/218)，base=main cd73464，实现edf553a；已打开页面保持显示修复，三语定向Edge夹具/Biome/diff通过，无新增请求或依赖；完整端到端和生产发布未执行，切换空窗另列待办。


2026-12-20 按用户确认修复已打开页面到期消失：移除浏览器端有效期隐藏及计时器，已渲染卡片保持至刷新/导航，包含后台切回及BFCache恢复；服务端过期/禁用/版本校验保持，新请求仍最多一次KV、无D1。旧页面不保证15分钟内撤销或自动更新，优先于先前浏览器到期隐藏约定。无新增依赖/轮询/Cloudflare请求及调度变更。三语系统Edge定向夹具通过（16分钟模拟、pageshow、暂停、移除、请求0/运行异常0）；Biome/diff通过，完整Astro端到端及线上发布未执行，交CI/后续授权。发布切换空窗仍待单独修复。独立工作树home-featured-retain-open/tgbox，分支codex/home-featured-retain-open，base main cd73464。


2026-12-19 用户授权合并收尾：#200（90f8b97）、#201（72fe3ae）、#202（9d70b5d）已依次普通合并main，#203已改base=main，作为最后配置及实机记录节点提交合并。10:40 UTC线上独立读回：enabled/published均1，JOBS1/CONFIRM1/诊断0；Cron已刷新generation18，新活动构建6f56cb6d，安全期限有效。iPhone12/iOS26/Chrome三语用户自测无问题已记录。继续公开测试，不自动关闭；最终合并提交及CI/发布状态以GitHub实时记录为准。本次不重复整套测试、不修改生产数据。


2026-12-19 实机反馈已收到：用户在 iPhone 12 / iOS 26 / Chrome 测试简体、繁体、英文，目前未遇到问题。记为单台真实iPhone的用户自测反馈，未单独量化五项操作或性能指标，不扩展为Android/Safari验证。与既有单资源撤销实测合并，先前请求的两项验收已有对应证据；继续按授权公开测试，不执行关停或额外部署。追加至草稿PR #203。


2026-12-19 草稿 [PR #203](https://github.com/forfreek/tgbox/pull/203)，base=codex/home-featured-final-acceptance（#202），实现22bc276；线上精选及JOBS已持续开启，三语30张冒烟通过。配置源码同步1待合并；不自动关闭，实机结果待用户反馈。


2026-12-19 用户授权持续公开测试，替代此前短期自动收尾：线上精选enabled=true/revision23、已发布generation12，三语首页均200/可见30张；JOBS1/CONFIRM1/诊断0保持，既有Cron持续刷新，不主动定时关闭。实机结果仍待用户反馈。源码同步JOBS1避免后续Admin部署覆盖线上设置，待PR合并；无额外全站构建。独立工作树home-featured-public-test/tgbox，codex/home-featured-public-test，依赖#202；恢复 [PUBLIC-TEST](PUBLIC-TEST.md)。


2026-12-19 草稿 [PR #202](https://github.com/forfreek/tgbox/pull/202)，base=codex/home-featured-revocation（#201），记录5e679a1；单资源撤销通过并已关闭试验，真实手机结果待用户反馈，不能标记全部验收完成。


2026-12-19 单资源撤销已实测通过：同构建 f6d3529b/Web4d100f93，简体 @qumao 禁止后消失，三语仍各30张，SJC首次观察上界24.864秒；已恢复原五条人工规则，关闭并发布 revision21/generation11，三语首页200/隐藏0张、JOBS0/CONFIRM1/诊断0独立读回。用户确认可配合实机，但设备及五项结果尚未收到，实机门槛保留。独立工作树 home-featured-final-acceptance/tgbox，codex/home-featured-final-acceptance，依赖#201；恢复 [FINAL-ACCEPTANCE](FINAL-ACCEPTANCE.md)。本节点无运行源码变更，无额外构建。


2026-12-19 草稿 [PR #201](https://github.com/forfreek/tgbox/pull/201)，base=codex/home-featured-confirm-live（#200），记录47295cf；同构建禁用撤销六次HTTP验证通过，单LAX观察上界最大76.539秒，已关闭精选/任务，长期确认保持。


2026-12-19 同构建禁用撤销通过：aa027ee5/Web c12e5e44全程一致，三语从各30张到隐藏0张，LAX首次观察上界最大76.539秒，早于旧包到期；仅六次GET，不代表全球传播。已恢复精选false/JOBS0，长期CONFIRM1保持。home-featured-revocation/tgbox，codex/home-featured-revocation，依赖#200，恢复 [REVOCATION](REVOCATION.md)。实机及单资源撤下仍待办。


2026-12-19 发布记录草稿 [PR #200](https://github.com/forfreek/tgbox/pull/200)，base=main11bee469，记录4e9ef98；两次正常发布自动confirmed，最后revision14/活动/同次Web一致，精选及任务关闭、持续确认开启。


2026-12-19 #199已普通合并main11bee469；持续确认下两次正常发布50468730680/50469622916真实成功暂存并由Cron confirmed/attempts1。最新active=aa027ee5、revision14、generation2、精选false，与Web c12e5e44唯一100%版本一致；确认1/诊断和推荐任务0保持，三语完整HTTP200/隐藏通过。独立记录树home-featured-confirm-live/tgbox，codex/home-featured-confirm-live，恢复 [CONTINUOUS-VERIFIED](CONTINUOUS-VERIFIED.md)。同构建撤销及真实手机仍未完成。


2026-12-19 草稿 [PR #199](https://github.com/forfreek/tgbox/pull/199)，base=main ba1dfea，实现233635d；持续确认线上已授权开启，源码配置固化待合并，必要5项/JSONC/Biome/链接/diff通过。推荐任务及展示仍关闭，下一正常发布确认尚待观察。


2026-12-19 用户授权长期确认：CI CANDIDATES=1，Admin CONFIRM=1已实际开启/独立读回；MANIFEST=0、诊断/推荐任务0、D1精选false保持。源码确认配置同步1待合并，已有Worker5项/目标JSONC/Biome通过；不额外构建，下一自然发布的自动确认尚待观察。工作树home-featured-confirm-always/tgbox，codex/home-featured-confirm-always，恢复 [CONTINUOUS-CONFIRM](CONTINUOUS-CONFIRM.md)。


2026-12-19 草稿 [PR #198](https://github.com/forfreek/tgbox/pull/198)，base=codex/home-featured-live-acceptance（#197），实现a054f7d；手机导航复核/纵向触摸模拟2项通过，最终Biome/链接/diff通过。无布局及生产变更，同构建撤销操作单待线上执行。


2026-12-19 手机导航本地复核：home-featured-mobile-review/tgbox，codex/home-featured-mobile-review，依赖#197。390×667/900复现临时叠放，正常滚动后两行均可见；新增复核与既有纵向触摸模拟2项通过，截图已查看，无需布局改动。撤销同构建观察操作单已准备、尚未线上执行，见 [MOBILE-REVIEW](MOBILE-REVIEW.md)。没有生产操作，真实手机仍待办。


2026-12-19 线上验收记录草稿 [PR #197](https://github.com/forfreek/tgbox/pull/197)，base=main，记录4332d91；真实试验已关闭、临时开关均0，12个线上样本及CPU证据已保存，剩余门槛见LIVE-ACCEPTANCE。


2026-12-19 短期线上验收已结束：#195/#196合并，实际50448668584严格确认新构建；后台启用/发布三语各30张约5分钟后关闭并发布空墓碑，Admin/CI临时开关均0。12个线上样本CLS0，首页CPU关闭1/4ms、精选12/20ms（中位/最大，各6条）；真实手机、导航覆盖与同构建撤销传播仍待办。恢复 [LIVE-ACCEPTANCE](LIVE-ACCEPTANCE.md)，工作树home-featured-live-acceptance/tgbox，codex/home-featured-live-acceptance。


2026-12-19 草稿 [PR #196](https://github.com/forfreek/tgbox/pull/196)，base=codex/home-featured-confirm-verified（#195），验收实现e712603；7项发布安全/33项原生渲染/12项Edge交互通过，12个本地性能样本已留档。没有生产操作，真实手机/现场INP/线上CPU及KV仍待办，CI由用户反馈。


2026-12-19 本地必要验收：独立工作树 `C:/Users/123/.codex/worktrees/home-featured-acceptance/tgbox`，分支 `codex/home-featured-acceptance`，依赖 #195/1baff6a；恢复 [ACCEPTANCE](ACCEPTANCE.md)。Core安全7项、原生HTMLRewriter集成33项、Edge定向交互12项通过；同构建12个本地性能样本CLS/动画请求均0。明确15分钟原始期限和离线终端边界；没有生产操作，线上CPU/KV、现场INP和真实手机仍待验收。


2026-12-19 发布记录草稿 [PR #195](https://github.com/forfreek/tgbox/pull/195)，base=main ca1e7b0，实现d01852e；真实CI→Admin严格确认首次成功，revision8/active/同次证据一致，所有演练开关0、精选false，完整三语HTML复核通过。

2026-12-19 首次真实CI→Admin严格确认成功：#194合并main ca1e7b0，Admin50444217786/CI50444511038实际发布，候选ca7be7d1的6267条投影首次Cron confirmed/attempts1，revision7→8且active与同次Web/manifest一致。确认开启约99秒后恢复0，其余绑定不变，CI/直接确认/诊断/推荐任务均0，精选false；确认后完整三语HTML/隐藏状态复核通过。独立记录树home-featured-confirm-verified/tgbox，codex/home-featured-confirm-verified，恢复 [CONFIRM-VERIFIED](CONFIRM-VERIFIED.md)。性能、三端、撤销与小变化样本等待办保留，不是正式启用。

2026-12-19 草稿 [PR #194](https://github.com/forfreek/tgbox/pull/194)，base=main e745630，实现53e12b4。合法头像v契约修补20项/Admin类型通过，修补未部署；0040/0041/Admin/CI暂存实际已完成但消费未启用，所有开关0，真实确认未验收。

2026-12-19 受控上线部分完成：#190—#193合并/main e745630，备份恢复/0040—0041/Admin发布成功，真实CI50441892815成功暂存6273条投影候选（实际变化5586/删除189），未激活。发现消费者拒绝合法头像v参数，Admin未启用；修补home-featured-avatar-proof/tgbox，codex/home-featured-avatar-proof。必要20项/Admin类型通过，修补未部署；所有相关开关0、原revision7/active保持。见 [CONFIRM-ROLLOUT](CONFIRM-ROLLOUT.md)。CI通过后沿用授权继续，不重复询问。

2026-12-19 草稿 [PR #193](https://github.com/forfreek/tgbox/pull/193)，base=codex/home-featured-candidate（#192），实现92dfa1e。Admin严格消费代码节点必要18项/类型/构建通过，独立开关默认0；0040/0041及真实端到端演练尚未执行，精选关闭。

2026-12-19 Admin消费者代码节点：home-featured-confirm-consumer/tgbox，codex/home-featured-confirm-consumer，依赖#192/595955f；独立默认0开关，单候选租约/摘要校验/两轮精确三语证明/受版本和期限守卫的batch确认。必要18项/Admin及db类型/构建通过；0040—0041未生产迁移，未部署或改开关，真实CI端到端演练待办，精选关闭。恢复 [CONFIRM-CONSUMER](CONFIRM-CONSUMER.md)。

2026-12-19 草稿 [PR #192](https://github.com/forfreek/tgbox/pull/192)，base=codex/home-featured-access-check（#191），实现49b4bc0。候选生产者必要9项/类型/格式通过，0040未生产迁移、入口默认关闭；Admin消费下一节点。

2026-12-19 CI可信候选生产者开发：home-featured-candidate/tgbox，codex/home-featured-candidate，依赖#191/a0ec59f。默认关闭--stage-only先校验实际HTML/部署回执和完整D1读回，再登记小证据pending候选，不激活；0040未生产迁移，Admin消费者下一节点。必要9项/scripts及db类型通过，未部署或改开关。恢复 [CANDIDATE](CANDIDATE.md)。

2026-12-19 草稿 [PR #191](https://github.com/forfreek/tgbox/pull/191)，base=codex/home-featured-delta-release（#190），实现b2bf00d；真实三语可达性通过，探针/任务0独立读回，自动确认闭环待开发。

2026-12-19 现有Admin云端可达性真实验证通过：三语200/无挑战/HTML和容器canonical均匹配，reachable；探针仅开启4分38秒后恢复0，任务0/其他绑定一致，独立GET及D1控制行保持。当前Admin恢复版本bc0b0f59，未激活清单。独立工作树home-featured-access-check/tgbox，codex/home-featured-access-check，依赖#190/fb6e014；见 [ACCESS-CHECK](ACCESS-CHECK.md)。下一步开发可信候选→严格确认闭环，不能以探针代替证明。

2026-12-19 发布记录草稿 [PR #190](https://github.com/forfreek/tgbox/pull/190)，base=main，实现ce9d228；实际生产迁移/部署已完成，精选保持关闭，HTTP完整正文核验因网络超时待办。

2026-12-19 已授权发布：#184/#185/#187/#188按序合并，main3dde049；主库备份本地恢复验证通过，0038/0039迁移并API读回成功。Admin50353242245及最终Web50353815873实际部署成功，API版本/真实回执一致；精选/任务/探针/仓库确认仍关闭。原活动revision7/generation0保持，无新清单导入。恢复 [RELEASE-DELTA](RELEASE-DELTA.md)，工作树home-featured-delta-release/tgbox，codex/home-featured-delta-release。只核验实际发布，不重跑上游41项；线上HTTP最终补记另列。

2026-12-19 草稿 [PR #188](https://github.com/forfreek/tgbox/pull/188)，base=codex/home-featured-reuse（#187），实现c678340。必要41项/类型/格式/76专题链接/diff通过；未迁移部署，CI由用户反馈。

2026-12-19 变化增量节点：工作树 C:/Users/123/.codex/worktrees/home-featured-delta/tgbox，分支 codex/home-featured-delta，依赖 #187/c76f0ec。新增/改卡写变化行，撤下写删除标记，不原地改旧快照；16层上限后压实。必要41项/scripts及db类型通过，规模/生产演练留待办；未迁移部署。恢复 [DELTA](DELTA.md)。

草稿 [PR #187](https://github.com/forfreek/tgbox/pull/187)，base=codex/home-featured-evidence-cost（#185），实现0ccef94。无变化清单复用节点；必要验证通过，未迁移/部署，开发CI由用户反馈。

当前节点：无变化部署复用不可变详情清单，见 [REUSE](REUSE.md)。工作树 C:/Users/123/.codex/worktrees/home-featured-reuse/tgbox，分支 codex/home-featured-reuse，依赖 #185；必要验证40项及scripts/db类型通过，未迁移/部署。来源保护与新部署证明保留；有变化时仍全量，逐条增量和扩大验证列待办。

草稿[PR #185](https://github.com/forfreek/tgbox/pull/185)，base=codex/home-featured-confirm-release（#184），实现e32910c；2026-12-11核验。尚未部署，CI由用户反馈。

## 2026-12-11 发布证明成本与证据减量

- 最新独立工作树home-featured-evidence-cost/tgbox，分支codex/home-featured-evidence-cost，依赖#184/03c4af5。必要上线证明与当前全量重写/大包搬运分开解释，详见[COST](COST.md)。当前方案确有发布期开销；访客仍有Worker/KV开销，不能说完全0成本。
- 归档改为验证manifest后NUL文件列表，仅含三首页/清单详情HTML/生成配置，原验证门槛与D1逻辑不变。同次真实6408条样本：完整输入/输出详情哈希均通过，6412条目无缺，162725468→142952655字节（本机12.15%，压缩实现/顺序与CI不同），最终CI体积/CPU待实测。
- 本地清单10+build-workflow2串行12项、scripts类型/4TS格式通过；归档/工作流2项定向复验不重复计数，70个专题文件链接/diff通过。没有生产部署/数据/开关变更；不等待#184 CI、不宣称Admin云端已可达。
- 143MB仍偏重，后续优先验证现有Admin位置、再评估CI文件校验/可信暂存→Admin严格确认，避免持续搬HTML；内容/资格指纹复用与D1减写尚未设计实施，不能以减包代替。精选仍关闭。
- 大归档新增手动布尔输入export_featured_evidence，默认false，日常发布不打/传HTML包；原始部署记录独立保留，verify_only不导出。显式导出时仍走精确文件列表和原严格确认，不修改D1策略；此改动未部署。门禁变更后的4项受影响用例及类型/格式复验通过，不重复计数。

## 2026-12-11 #183上线与现有Admin只读探针开发

- 草稿[PR #184](https://github.com/forfreek/tgbox/pull/184)，base=main，实现7d284ae；Admin只读诊断默认关闭，尚未部署。180项本地测试/类型/构建通过，云端可达性不作保证，CI由用户反馈。

- 复用独立工作树home-featured-controlled-confirm/tgbox，新分支codex/home-featured-confirm-release，main94a6347。#183按已验证head合并，Web48718335870成功，正式CLI一次完成6408条确认；详见[CONFIRM-RELEASE](CONFIRM-RELEASE.md)。
- 活动featured-8357d65d-734b-4730-8004-0b9bfcbc09b5，三语各2136，revision7/generation0，Web7f05c943；D1、真实回执和三语首页独立读回一致。Bot Fight开启，模块false/执行0、AI设置/配置/Admin/Bot保持。下载包约163MB尚未缩减。
- 用户询问常驻依赖，尚未选择/授权安装runner或本机后台程序；没有安装。本机确认是过渡验证，模块计算/展示仍属于原Cloudflare架构。下一节点优先实测现有Admin Worker公开首页fetch是否通过Bot Fight，再评估复用Cron的可信暂存/严格确认；当前不可宣称可行或无人值守完成，不默认新增服务器。
- 本次发布未重跑上游10项；实际哈希、远端确认、D1及三语HTTP已通过。另开发现有Admin五分钟Cron只读诊断、独立默认关闭门禁，不写D1/KV或推荐；源码未部署，不能把本地模拟称云端已可达。
- Admin180项通过（新增9项），受影响12项另复验不重复计数；Admin类型/构建、生成配置（探针0/推荐0、原Cron/单KV）通过，格式/链接/diff最终核对。探针不是清单证明，不替代完整证据链。精选仍关闭，CI由用户反馈。
- 最终5个变更TS/JSONC Biome、67专题链接/diff通过；生成类型由Wrangler输出，未手写，构建产生的无语义路由树行尾变化未提交。无新增第三方依赖/云资源，后台原有界面与风格未改。

## 2026-12-11 受控本机清单确认成功

- 草稿[PR #183](https://github.com/forfreek/tgbox/pull/183)，base=main，实现46d3202；本机生产确认及导入/查询分离修补一并记录。10项验证（9首次+隔离CLI1）及scripts类型/TS格式/63链接/diff通过；修补未合并，开发CI由用户反馈，不等待。

- 最新工作树home-featured-controlled-confirm/tgbox、分支codex/home-featured-controlled-confirm，基线main6d79bb3。#182合并，Web48714264672成功，真实回执/静态文件/三份SHA验证后，本机严格确认完成；详见[CONTROLLED-CONFIRM](CONTROLLED-CONFIRM.md)。
- 活动清单featured-bd6c5cd8-4f67-4f16-96a4-bb8818f40c3c，期望/实际6405（各语言2135），Web3acd472b，revision6/generation0；API独立读回、确认回执、三语隐藏首页一致。Bot Fight开启、模块false/执行0、AI设置/用户配置/Admin/Bot保持；不生成推荐或写精选KV。
- 实际确认发现远端--file输出进度及导入统计不能当SELECT JSON，暂存成功后解析失败。已本地修补为导入只检查退出、写后显式查询，保留全清单读回和严格证明；修补尚未合并。脚本全量初次9过/1个workerd fetch失败，隔离该项复验通过，共10项验证；类型/格式通过，不放宽超时或断言。
- 受控首次确认已完成，持续自动执行仍未接通，归档约163MB需缩减。真实认证/手机/撤销及生产指标等门槛仍保留，精选继续关闭；CI继续用户反馈。

## 2026-12-11 诊断上线与受控环境交接开发

- 草稿[PR #182](https://github.com/forfreek/tgbox/pull/182)，base=main，实现78ae82d；12项本地测试和类型/格式/链接检查通过，工作流交接未上线，CI由用户反馈。原始部署输出与完整文件转交不能被manifest单独替代。

- 最新工作树home-featured-probe-release/tgbox，分支codex/home-featured-probe-release，基线main f65cc2f。#180/#181按序合并，诊断已发布；48711546213明确报告首页403挑战，安全事件ruleId=bot_fight_mode/source=botFight精确对应。详见[PROBE-RELEASE](PROBE-RELEASE.md)。
- 用户选择保留Bot Fight Mode，未更改安全配置；确认变量恢复0，D1清单空、模块false/执行未开启，AI/配置/Admin/Bot保持。本次新增真实部署证据+实际静态文件归档及SHA256，供受控本机复用原CLI，不放宽证明条件；交接修改尚未上线，清单仍未激活。
- 本地原清单9项及新增实际归档传输1项通过，共10项；新增用例验证解压后文件证明及篡改拒绝，不重复计数。scripts类型、格式/专题链接/diff最终另核对。CI不等待。下一步上线交接工作流、实际本机严格确认；后续每次静态构建的受控执行自动化未解决，精选仍不能开放。
- 最终验证另含build-workflow两项通过，共12项；scripts类型、测试TS格式、60专题链接与diff均通过。工作流只交接公开文件/原始部署元数据，没有新资源/依赖或访客路径变化；不重跑上游154项。

## 2026-12-11 详情清单确认被严格探针阻塞

- 用户要求再次重试，48707510427 attempt3同样在首次严格探针拒绝（2026-12-11 12:03:29北京时间），未套用PR #181尚未上线的诊断。Web成功更新为21767581-f32a-435e-b658-460e16716132，D1再次读回revision5/generation0/enabled=false/active=null、两清单表0；确认变量已恢复0。当前累计三次尝试，未声称确认成功，无新增产品改动或测试执行。

- 草稿[PR #181](https://github.com/forfreek/tgbox/pull/181)，base=codex/home-featured-proof-release / #180，实现ab15cad。9项脚本及增强消息复验、scripts类型、两TS格式、57链接/diff均通过；诊断未上线，开发CI不等待。

- 最新工作树home-featured-manifest-release/tgbox、分支codex/home-featured-manifest-release，依赖#180/afa64d2。两次生产尝试48707510427均已部署Web但首次严格探针拒绝，清单未激活；详情见[MANIFEST-RELEASE](MANIFEST-RELEASE.md)。
- 确认变量已恢复0；模块false/执行0、revision5/generation0、活动清单null，清单表及详情表均0。AI设置/Admin/Bot部署保持。Web当前版本7f0e1e63，未伪称整条工作流成功。原CI错误缺状态码，本地200不能替代runner证明。
- 独立修补只增加路由/状态/挑战/HTML诊断消息及回归，不放宽规则、不改WAF。本地9项及增强消息单独复验通过，scripts类型/两TS格式与文档检查另核对；开发CI继续由用户反馈。下一步先上线诊断获取实际失败原因，再重试确认；精选仍不能开放。

## 2026-12-11 构建证明修补已生产验证

- 发布记录草稿[PR #180](https://github.com/forfreek/tgbox/pull/180)已建立，base=forfreek/tgbox:main，head=codex/home-featured-proof-release（建PR时49fa98e；首份记录3a182d6）。GitHub核验MERGEABLE，main是该分支祖先、behind=0，差异仅6份专题文档。开发CI不等待，由用户反馈。
- 用户手动创建的是上游[TGrpg/tgbox #11](https://github.com/TGrpg/tgbox/pull/11)，相同head误投到上游main造成冲突。已先建立正确#180，再关闭上游#11，mergedAt=null；未合并上游、重写历史或修改产品代码。此前创建返回GraphQL/REST/连接器错误，本次显式`--repo forfreek/tgbox`成功；后续固定该目标，不依赖fork的默认PR仓库推断。

- 最新工作树 `C:/Users/123/.codex/worktrees/home-featured-proof-release/tgbox`，分支 `codex/home-featured-proof-release`，基线main ebf55e8；用户确认CI通过并授权前两步，#178/#179已顺序合并，仅Web成功发布48600117947。实际版本6b75d515，构建ID featured-c9a32bce-5451-4041-ae59-d6db0775d864；证据见[BUILD-PROOF-RELEASE](BUILD-PROOF-RELEASE.md)。
- 同次manifest6399份详情记录与源提交匹配；实际部署探针两轮三语通过，另15项首页/规范跳转/HEAD/详情/静态资源通过，首页空隐藏容器保留新构建身份。首次/新构建证明阻塞已在线解决，尚未激活D1清单。
- Admin/Bot部署与AI设置保持；模块false、执行0、active_deployment=null、generation0。规则审计显示期间revision3→5来自两次home_featured.rule保存，保留当前规则，不恢复旧状态。没有迁移、推荐生成、精选KV写入或开关启用。
- 本节点只交付发布记录，154项是#179开发验证，未重复声称运行；开发CI继续由用户反馈。下一步按授权放行详情清单确认及首次推荐发布；真实登录/手机/撤销/生产CPU/KV账单/CWV仍待后续验收。下文为各节点历史快照。
- 本节点专题54个链接与diff检查通过；没有产品代码改动。

## 2026-12-11 构建确认阻塞修复

- 草稿 [PR #179](https://github.com/forfreek/tgbox/pull/179)，base=codex/home-featured-release / #178，实现提交8f09de0；[检查入口](https://github.com/forfreek/tgbox/pull/179/checks)。不等待/轮询开发CI，由用户反馈结果；本修补未合并部署。

- 最新工作树 `C:/Users/123/.codex/worktrees/home-featured-build-proof/tgbox`，分支 `codex/home-featured-build-proof`，依赖#178 / 53b4630。修复关闭降级删除构建身份造成的首次/新构建确认死锁，证据见 [BUILD-PROOF](BUILD-PROOF.md)。本修复尚未合并部署，生产实际版本见下节及RELEASE-DISABLED。
- 有效静态身份保留空隐藏容器，所有备用卡片先清空；无效身份/重复容器仍删除。抽离实际HTTP探针给原生workerd串联验证，不放宽WAF/三语/构建/canonical证明。没有新增依赖、访客请求、D1查询、KV key或资源。
- 最终本地154项通过：原生workerd33、清单脚本9、实际Astro静态构建/入口112（构建99+入口13）。Web Astro373文件0 errors/0 warnings/2个既有hints；scripts类型、4个TS Biome、专题50个链接与diff检查通过。构建回归包含真实产物/manifest哈希/生成Wrangler配置检查。本节点未重跑未变动的全仓820项，不重复计算其他节点结果。GitHub CI由用户反馈，不等待。生产清单/任务/模块继续关闭，AI配额/Bot保持。

## 2026-12-11 关闭态生产发布

- 脱敏记录草稿 [PR #178](https://github.com/forfreek/tgbox/pull/178)，base=main，记录提交17506c6；开发CI由用户反馈，不等待。该PR仅文档，生产代码和实际发布已完成，启用阻塞另行修复。

- 最新工作树 `C:/Users/123/.codex/worktrees/home-featured-release/tgbox`，分支 `codex/home-featured-release`，main基线32ddbc0。用户授权下一步，已刷新完整备份与真实副本演练，主库0035–0037成功；#168–#177按序合并。实际证据与恢复边界见 [RELEASE-DISABLED](RELEASE-DISABLED.md)。
- Web48592125842、Admin48592328665发布成功；实际执行开关0、模块false、active_deployment=null，清单确认未启用；媒体域名读回已对齐，共享原有绑定，Bot原版本保持。原99结构对象/AI设置保持，entries/FTS2354、外键0；迁移回归3项及线上14项检查通过，认证只确认302。
- 线上发现启用阻塞：关闭降级删除section中的构建标识，导致严格部署确认无法完成。接下来独立PR修复空隐藏容器/回归，修复前不得开启清单/任务/模块。真实登录、手机、生产CPU/KV账单和现场CWV仍待后续放行，整项验收未完成。
- 本节点只补关闭态发布记录，不重复运行或套用上游820项测试；开发CI仍由用户反馈。下方2026-12-10记录均为历史快照。

## 2026-12-10 生产前核验、完整备份与副本迁移

- 当前工作树 `C:/Users/123/.codex/worktrees/home-featured-preflight/tgbox`，分支 `codex/home-featured-preflight`，基线fdd2c08 / #176；本节点无产品代码修改。实际生产、完整备份、本地恢复及0035–0037演练证据见 [PREFLIGHT](PREFLIGHT.md)。整体生产验收仍未完成。
- 草稿 [PR #177](https://github.com/forfreek/tgbox/pull/177)，base=codex/home-featured-integration，记录提交26d467f；[本节点检查入口](https://github.com/forfreek/tgbox/pull/177/checks)。CI继续用户反馈，不轮询；备份/私有脚本未进入PR。
- 只读确认主库34份迁移、最新0034且尚无精选表；两Worker绑定同一主库/媒体桶/PUBLIC_CACHE。Admin目前无精选执行开关、仅每日Cron，生产媒体域名仍旧r2.dev；不能把候选源配置当生产状态。main仍5586c66，与候选merge-tree无冲突；#168–#176均未合并草稿。
- 完整SQL20,905,976字节，SHAeef48152…65087de；私有备份及恢复件位于C:/Users/123/tgbox-backups/2026-12-10-home-featured/，仅当前用户/SYSTEM访问。两次独立恢复53表摘要相同、完整性ok/外键0；99个应用结构对象与未截断生产API一致，entries/FTS均2354。
- 真实备份的clean及故障回滚重试两场景均通过0035–0037；原51业务/FTS表、99结构对象与旧台账/其他序列保持，新增迁移3条，默认关闭，FTS完整性/MATCH通过。原始备份SHA不变。仅本地SQLite演练，不冒称生产D1恢复或真实迁移已通过。
- 另外运行当前三个迁移脚本测试，3项通过；本次仅文档变更，运行时820项是上一节点记录，不重复声称执行。备份/演练辅助脚本与JSON保留私有目录，未提交业务行、SQL、SQLite或凭证；专题链接/diff另核验。
- 已触发生产输入[verify_only构建48580732542](https://github.com/forfreek/tgbox/actions/runs/48580732542)，ref=codex/home-featured-integration，候选fdd2c08；不部署、不清dirty、不确认D1清单、不发下游通知。结果由用户反馈，不等待或轮询；#176开始时仍在检查，之后未继续监测。
- 下一步待候选CI/仅构建结果后刷新书签/主库/部署快照，依据明确授权执行关闭态0035–0037及依赖合并/Web+Admin发布。执行/模块/manifest确认仍未开启；真实登录、手机、生产WorkersCPU/KV账单和现场CWV待后续放行验收。没有生产SQL迁移、资源/配额修改、KV写入、PR合并、部署或Time Travel恢复。

## 2026-12-10 节点 7：集成与发布准备

- 当前工作树 `C:/Users/123/.codex/worktrees/home-featured-integration/tgbox`，分支 `codex/home-featured-integration`，基线 `187ca76` / #175；用户确认上游测试通过。本节点不轮询 CI，原用户工作区修改保留。
- 草稿 [PR #176](https://github.com/forfreek/tgbox/pull/176)，base=`codex/home-featured-admin-ui`，实现提交 `991a333`；[本节点检查入口](https://github.com/forfreek/tgbox/pull/176/checks)。CI由用户反馈，不将#175结果套用于本节点。节点7本地开发/发布准备已交付，整项生产验收未完成。
- 已接入真实快照/实际语言文件 manifest、独立构建 ID/文件哈希、成功 Wrangler deploy 回执、严格三语在线证明、D1 暂存/完整读回/活动指针 CAS 与有界保留。工作流仅成功部署后、非verify_only且显式开关1时确认；默认0。完整过程、迁移/回滚与性能证据见 [INTEGRATION](INTEGRATION.md)，16项交付对照见 [REPORT](REPORT.md)。
- 对齐 Admin 源媒体域名至既有 Web/2026-12-10 只读核对的构建变量 `media.tgsearch.app`；未修改生产变量。Admin types重新生成无语义变化，构建实际输出执行开关0、现有单KV。没有新迁移或第三方依赖/云资源。
- 本地60次 Edge/原生Web Worker对照：390/1440 × 三语 × 两模式 ×5；精选TTFB中位23.8/22.1ms（静态18.4/18.1），LCP212/224ms（静态188/200），CLS最大0，稳定动画新增请求0。脚本交互延迟及浏览器CPU另列，不冒称现场INP或WorkersCPU；没有新增Cache API。
- 最终本地验证：Web常规519项串行通过，另11项既有AI摘要构建在隔离复验通过，共530项；分析原生workerd39通过/1个原有容量跳过，精选原生workerd26通过；Admin171、脚本全量33（含清单9）、Edge浏览器专项21通过。共820项通过/1项跳过，另60次性能采样。构建专项99已包含在Web常规数中，不重复相加。全仓11项类型与scripts类型通过，Web373文件0 errors/0 warnings/2个既有hints；Admin构建/生成配置、8个变更TS/JSONC Biome（build.test既有非空断言warning）、差异/专题链接通过。
- 首次并行Web/脚本运行有构建超时/本地运行时fetch失败，Web串行后仍有原有AI摘要180秒hook超时；这些均不计通过。最终将该11项与原生运行时/脚本逐项隔离复验；Node脚本全量使用 `--test-concurrency=1`，没有放宽超时或断言。当前容器校验器另对实际Astro108份详情文件/三语容器/哈希核对通过。真实手机/Access/Telegram成功登录、生产备份恢复/回执、实际WorkersCPU/KV账单与生产CWV未验。
- 复现命令：Web `vitest run --maxWorkers=1` 加上述11项独立文件复验，分别运行 `vitest.analytics.config.ts` / `vitest.home-featured.config.ts`；`node --test --test-concurrency=1 'scripts/**/*.test.ts'`；Admin test/types/build（构建设置TGBOX_LOCAL_ONLY=1）；`pnpm exec turbo run typecheck --concurrency=2` / `pnpm exec tsc -p scripts`；Edge `playwright test --config playwright.home-featured.config.ts`。浏览器截图目录 `C:/Users/123/AppData/Local/Temp/tgbox-featured-integration-qa/`，性能原始数据 `tgbox-featured-performance/samples.json`，临时日志前缀 `featured-*`。代码量/文件范围见REPORT。
- 无生产迁移、资源/配额修改、远端KV写入、开关启用、合并或部署。本节点完成后下一步为按操作单逐项补齐生产授权与验收证据，不能将本地准备冒称生产可用验收完成。

## 2026-12-10 节点 6b

- 当前工作树 `C:/Users/123/.codex/worktrees/home-featured-admin-ui/tgbox`，分支 `codex/home-featured-admin-ui`，基线 `596feaf` / PR #174；用户确认上游 CI 通过，本节点不轮询 CI。
- 草稿 [PR #175](https://github.com/forfreek/tgbox/pull/175)，base=`codex/home-featured-admin`，实现提交 `d06168a`；[本节点检查入口](https://github.com/forfreek/tgbox/pull/175/checks)。CI由用户反馈，不以#174结果代替本节点结果。
- 完成后台三标签页、完整配置与草稿校验/默认、三语人工/禁止规则、候选数与来源、三语/设备/主题静态布局预览、发布确认与状态。沿用原管理页组件/导航/风格；预览不写 D1/KV 或轮换，保存不发布。实现与 QA 见 [ADMIN-UI](ADMIN-UI.md)。
- 手动发布复用现有发布器，服务端 revision+generation CAS 与原子请求审计；新增 0037 nullable 私有来源列，不改公开包/KV 格式，旧数据来源未知。修正资源搜索 category_id JOIN；真实构建 SSR chunk 循环初始化错误已通过 Admin SSR strictExecutionOrder 修复，原生 workerd 启动与实际浏览器/RPC 复验通过。
- 最终本地验证：Admin22文件/171项、core22文件/237项、db21文件/126项、迁移3项全部通过，共537项；全仓11项类型及scripts类型、Admin构建与原生workerd启动通过。变更18个TS/TSX的Biome、差异与专题链接检查通过；Web类型372文件0 errors/0 warnings/2个既有hints。core/db按maxWorkers=1依次执行；未重跑未变更的Web整套测试，不套用上游计数。
- 命令：`pnpm --filter @tgbox/admin test`；core/db分别 `pnpm --filter @tgbox/core exec vitest run --maxWorkers=1` / `pnpm --filter @tgbox/db exec vitest run --maxWorkers=1`；`node --test scripts/home-featured-migration.test.ts scripts/home-featured-publication-migration.test.ts`；`pnpm exec turbo run typecheck --concurrency=2`；`pnpm exec tsc -p scripts`；`pnpm --filter @tgbox/admin build`。构建不等于可启动，原生运行验证见ADMIN-UI。
- 实际构建 workerd + Edge158 的12组页面检查通过，包括七宽/明暗/三语、规则、只读预览、保存冲突、实际本地 KV 发布、重复提交/Origin403/no-store；另运行开关0与关闭dev auth后的GET/POST401两组通过。正向认证仅使用原有localhost旁路；真实Access/Telegram成功登录与真实手机未验。
- 新增迁移只应用本地隔离库；生产开关保持0，无生产资源/配额修改、远端KV写入、迁移、合并或部署。下一步节点7：真实构建清单/成功部署回执、0035–0037迁移演练和回滚/性能验证；生产操作另按明确授权。

## 2026-12-10 节点 6a

- 当前工作树 `C:/Users/123/.codex/worktrees/home-featured-admin/tgbox`，分支 `codex/home-featured-admin`，基线 `34a584e` / PR #173，用户确认上游 CI 通过。本节点不轮询 CI。
- 后台节点拆为 6a 数据/权限接口 → 6b 页面/预览/发布操作，边界见 [ADMIN](ADMIN.md) / PLAN。已实现认证 server-function 定义、strict 配置/规则 CAS 保存、有界字面搜索与分页、最后确认状态 DTO，不返回租约或 pending 数据；没有 KV 写入或实际推荐计算。
- 最终本地验证：Admin 20文件/163项（新增专项13）、db 21文件/124项、core 22文件/230项通过，共517项；Admin/scripts类型、Admin构建、3个变更TS文件Biome、差异与专题链接检查通过。db首次并行受workerd bad port阻塞不算通过，最终db/core串行重跑通过；构建既有弃用/包体提示未全仓清洗。
- 草稿 [PR #174](https://github.com/forfreek/tgbox/pull/174)，base=codex/home-featured-motion，实现提交7d30909；[检查入口](https://github.com/forfreek/tgbox/pull/174/checks)，CI由用户反馈，不轮询。真实受认证 HTTP/页面、预览、发布按钮未实现或验收，不将 helper 测试当作权限端到端证明。
- 未生产迁移、修改资源/配额、写 KV、开启调度、合并或部署。下一步 6b；真实清单/成功部署回执和生产性能门槛仍在节点 7。

## 2026-12-10 节点 5

- 当前工作树：`C:/Users/123/.codex/worktrees/home-featured-motion/tgbox`，分支 `codex/home-featured-motion`，基线节点 4 `3fd57ed`，依赖草稿 PR #172；Git 核验本地/远端一致，原用户工作区修改保留。
- 实现原生双行反向循环、实测宽度副本、三语手动暂停、每行悬停/键盘暂停、横向拖动/纵向页面滚动、延迟恢复及中断、减少动态效果、离屏/后台暂停、有效期隐藏、生命周期与销毁清理。源码/证据/边界见 [INTERACTIONS](INTERACTIONS.md)。
- 本地最终验证：Web 常规 38 文件/529 项、分析 workerd 39 项（原有容量 1 项按开关跳过）、精选原生 workerd 26 项全部通过；Edge 158.0.4370.61 的 21 项浏览器专项全部通过。合计 615 项通过/1 项跳过；默认静态 e2e 只核对列表仍为 80 项，没有冒称本次执行这 80 项。
- Web 类型 372 文件/0 errors/0 warnings/2 hints（既有 keyCode 与异步函数建议），scripts 类型、9 个变更文件 Biome、差异及专题链接检查通过。精选编译 JS 5633 bytes、本地 gzip 2252 bytes，不等于生产性能结论。
- 本节点草稿 [PR #173](https://github.com/forfreek/tgbox/pull/173)，base=`codex/home-featured-render`，实现提交 `0e4bf87`；[本节点检查入口](https://github.com/forfreek/tgbox/pull/173/checks)。GitHub CI 由用户反馈，不等待或轮询，不将上游结果套用于本节点。
- 768px 现有页头约 2px 溢出在隐藏精选后仍存在，精选模块没有增加页面溢出，未修改其他首页内容。Edge/Chromium 触摸/后台/生命周期模拟不等于真实 iOS/Android 或实际 BFCache 验收；生产性能与费用未测。
- 未生产迁移、写 KV、开启调度、合并或部署，新增依赖/云资源均为 0。下一步节点 6 后台管理；真实部署清单/成功回执、端到端性能及发布门槛留节点 7。

## 2026-12-10 节点 4

- 当前工作树：`C:/Users/123/.codex/worktrees/home-featured-render/tgbox`，分支 `codex/home-featured-render`，基线节点 3b `53378ed`，依赖草稿 PR #171；用户已确认依赖 CI 通过。
- 完成 Web 原生入口、三语隐藏静态容器、单 KV 流消费、HTMLRewriter 安全注入及异常隐藏；实现与证据入口见 [RENDERING](RENDERING.md)。只新增三个首页的 Worker 优先路径，原 `/api/*` 与 `/r/*` 保留。
- 本地最终验证：Web 常规 38 文件/529 项全部通过（包含 98 项实际构建回归及 13 项入口路由测试）；现有分析 workerd 39 项通过、1 项容量测试按原有开关跳过；首页精选原生 workerd 26 项全部通过。Web 类型 0 errors/0 warnings/1 个既有 keyCode hint；scripts 类型通过；16 个变更文件 Biome 无问题，既有 build.test.ts 另有非空断言 warning，差异及专题链接检查通过。
- 本节点草稿 [PR #172](https://github.com/forfreek/tgbox/pull/172)，base=`codex/home-featured-publish`，实现提交 `8cec9a7`；[本节点检查入口](https://github.com/forfreek/tgbox/pull/172/checks)。不等待或轮询 GitHub CI，结果由用户反馈。上游通过不代表本节点 CI 通过。
- 未生产迁移、写 KV、合并或部署；未修改 Admin 执行开关、配额或云资源。真实构建清单/成功部署回执门槛未完成，缺少构建 ID 时模块保持隐藏。
- 下一步节点 5：双行反向无限循环、暂停/触摸/无障碍、已打开页面过期隐藏及宽度/主题验证；后台操作留节点 6，真实部署集成/性能与费用验收留节点 7。当前不声称交互或实际性能通过。

## 2026-12-10 节点 3b

- 工作树：`C:/Users/123/.codex/worktrees/home-featured-publish/tgbox`，分支 `codex/home-featured-publish`，基线节点 3a 7fe6bf9，依赖 PR #170（其 CI 48477818504 全部成功）。
- 实现：0036 加法迁移、D1 权威输入与发布 fencing、周期持久化、固定有效期三语 KV 发布、失败及旧写修复、Admin 独立 Cron/默认关闭开关；报告见 [PUBLICATION](PUBLICATION.md)。本节点草稿 [PR #171](https://github.com/forfreek/tgbox/pull/171)，base=codex/home-featured-publication；[最新 CI](https://github.com/forfreek/tgbox/pull/171/checks) 为当前提交的检查入口，不套用上游结果。
- 协议补充：deploymentId 与消费端静态构建 ID 强制匹配；节点 4 必须实际接入，节点 7 补清单生成/成功部署回执与激活。
- 实际验证：最终 core230（含发布专项17）、shared229、db124、Admin150、0035/0036 迁移2项通过；全仓11项类型任务和 scripts 类型通过；变更16个TS/JSONC文件Biome、专题链接及差异检查通过。Admin最终构建、db/core/Admin增量类型与scripts类型再次通过，生成配置核对通过；CI按PR最新提交核验。
- 未进行生产操作；新增调度仅为源配置，执行开关 0；没有网页/后台按钮接入或真实性能结论。
- 下一步节点 4：首页原生 HTMLRewriter；后台认证操作/预览留节点 6，真实清单与发布集成留节点 7。

## 2026-12-10 节点 3a

- 当前工作树：`C:/Users/123/.codex/worktrees/home-featured-publication/tgbox`，分支 `codex/home-featured-publication`，基线节点 2 修复提交 78bf22e，依赖草稿 PR #169。
- #169 的完整 Linux CI 48476317607 已成功；修复 SQLite 查询字段的类型收窄，本地 scripts 类型与迁移测试也通过。
- 本次实现纯推荐选择器及 21 项专项测试，说明见 [SELECTION](SELECTION.md)；本节点草稿 [PR #170](https://github.com/forfreek/tgbox/pull/170)，base=codex/home-featured-data，未合并；[最新 CI](https://github.com/forfreek/tgbox/pull/170/checks) 持续核验。完整 core 21 文件/213 项通过；全仓 11 项类型任务与 scripts 类型检查通过；变更 3 个 TS 文件 Biome 及文档链接通过。
- 本地全仓格式受既有 CRLF 差异阻塞，未批量改写其他文件；新 PR 的 Linux CI 单独跟踪。
- 下一步 3b：D1 权威输入、持久化周期、结果提交、KV 和 Cron。尚未实现实际发布、首页注入、后台页面及性能验收。
- 本节点不增加依赖或云资源，不操作生产，不合并部署，不变更 AI 配额。

## 2026-12-10 节点 2

- 当前工作树：`C:/Users/123/.codex/worktrees/home-featured-data/tgbox`，分支 `codex/home-featured-data`，依赖节点 1 `codex/home-featured` / PR #168（基线 d7e5d5e）。
- 当前交付：数据契约、0035 加法迁移、配置/规则 CAS 与原子审计、生成租约获取原语、详情页清单结构；报告见 [DATA](DATA.md)。本节点草稿 [PR #169](https://github.com/forfreek/tgbox/pull/169)，base=codex/home-featured，未合并。
- 实际验证：shared 228、db 124、旧库迁移 1 项通过；shared/db 类型及变更 TS 文件 Biome 通过。没有完整站点构建或性能测试；CI 状态另记。
- 下一步：节点 3 推荐与 KV 发布；当前没有生成/写 KV/注入首页/后台页面，也没有声称撤销时限已端到端验证。
- 生产未操作；模块默认关闭，原有设置/配额和业务路由保持。
- CI 补验：ac3eb18 的运行 48475328927 在 scripts 类型检查失败，原因是迁移测试将可能 undefined 的 SQLite 结果作为 SQL 参数。本地此前只跑两包类型，遗漏 `tsc -p scripts`；本次补上运行时断言及脚本检查，后续以修复提交 CI 为准。

## 节点 1 历史边界

核验日期：2026-12-10。

- 工作树：`C:/Users/123/.codex/worktrees/home-featured/tgbox`。
- 分支：`codex/home-featured`，基线 origin/main `5586c6636b2b438971a1aaf9c31d88650c9cda25`。
- 当前节点：1，架构与任务拆分；草稿 [PR #168](https://github.com/forfreek/tgbox/pull/168)，base=main，尚未合并。
- 已完成：核对独立工作树干净基线、项目约束、Web 静态入口、Admin Cron、现有 KV、资源语言/健康字段、构建及部署流程；建立 PLAN/ARCHITECTURE/MEMORY 及索引。
- 实际验证：文档引用路径及本次 diff 检查；没有运行代码测试或构建，因为本节点不改代码/配置。没有性能、截图或移动端验收结果。
- 后续：节点 2 契约/迁移/本地数据测试，再按 PLAN 顺序；代码节点必须各建独立草稿 PR，不能往本节点塞后续实现。
- 待证明门槛：Adapter 实际生成入口及路由、D1 一致快照和旧写过期边界、部署回执与回滚同步、真实触摸、实际性能及费用。
- 生产：未迁移、写 KV、修改配置、合并或部署；AI 配额与现有业务开关均未变更。

2026-12-19 最终HTTP限制：Node直连超时；curl正常及压缩下载均未完整收齐正文（根首页收到200，Admin现有保护302）。不能声称三语完整HTML/隐藏标记/真实认证验收通过；发布步骤与版本/schema核验已完成，精选继续关闭，完整HTTP核验保留下一节点。

2026-12-19 补充HTTP完整复核通过：curl使用IPv4/HTTP1.1/压缩后三语GET均完整结束且退出0，HTTP200、HTML、无cf-mitigated，canonical均正确；唯一精选section隐藏，build均为featured-0cde355e-0c3c-48d8-821a-522018adedbc，与最终同次manifest一致。Admin302为现有登录保护，未绕过且不代表登录后验收。先前超时记录保留为历史，本项完整三语正文限制现已解除。HOME_FEATURED_CONFIRM_PROBE_ENABLED/JOBS均读回0；短时探针授权已询问，未收到前不修改生产。
