# 首页精选项目记忆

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

## 2026-12-11 确认成本与精确文件归档

- 恢复home-featured-evidence-cost工作树/分支，依赖#184/03c4af5；先读STATE/[COST](COST.md)。上线证明必要，但随机构建ID每次全量投影/完整client归档是可优化的保守实现，不等于业务必须全量重写或人工确认。
- manifestEvidenceFiles先原schema验证，生成3首页+N语言详情+生成配置的NUL相对路径列表，tar只取这些文件；不搬Pagefind/图片等，不改静态站实际部署。归档CLI实际执行/路径注入/缺文件与篡改拒绝的真实tar回归保留严格校验。
- 6408真实样本两次流式校验全部详情哈希、6412条目，原162725468→本机142952655字节（12.15%），压缩/顺序与CI不同，不能直接当CI包体/CPU或账单下降。私有测量保留仓库外；143MB仍大，长期不应依赖整HTML交接。
- D1计量含读写/索引等，不能以N返回行或逻辑插入数代替账单；本次未减D1写入。资格指纹复用须分离部署证明并验证撤下/语言/卡片/并发，不可直接跳过。12项脚本/类型/格式通过，未改生产或等#184 CI，精选关闭。
- 默认不打大包：workflow_dispatch输入export_featured_evidence=false，正常事件不归档HTML；真实小部署输出独立保存，显式导出才精确打包，verify_only不导出。门禁更新后受影响4项/类型格式复验，不混作额外16项，不能把此开关当清单确认或模块启用。

## 2026-12-11 正式修补确认与长期架构澄清

- Admin只读诊断实现7d284ae，草稿[PR #184](https://github.com/forfreek/tgbox/pull/184)，base=main；属于验证既有Cloudflare位置的开发交付，不是发布确认自动化已完成。180项本地/构建通过，未生产部署探针。

- 恢复原独立工作树home-featured-controlled-confirm/tgbox的新分支codex/home-featured-confirm-release，main94a6347；先读STATE/[CONFIRM-RELEASE](CONFIRM-RELEASE.md)。#183合并发布48718335870，正式CLI确认6408/三语各2136，revision7；D1/回执/Web/三语首页一致，模块仍关闭。
- 用户问“模块需要常驻环境？”不是同意安装组件或选择服务器。精选计算/展示仍在既有Cloudflare链路；本机承接确认只是过渡方案，不能默认用户接受常驻电脑或新服务器。当前runner0，未安装任何任务/后台程序。
- 下一步优先评估现有Admin Worker/Cron：先真实测三语公开首页fetch，不能从普通WAF同zone规则推断Bot Fight可达。可行后再设计CI非活动暂存→Admin严格证明/CAS的可信链路及成本/并发门槛；未验证前不声称自动化可行，也不关防护/增资源。
- 新增既有Admin只读网络诊断（独立变量默认0、现有五分钟Cron），不访问D1/KV绑定、不激活或发布；公共HTTP仍可能产生Web KV读取。只诊断网络正常不能当可信部署证明，云端尚未实测。Admin180项/受影响12复验、类型/构建/默认配置通过；归档仍163MB、持续确认未完成。
- 变更格式/67链接/diff通过，Wrangler生成类型并确认探针0/推荐0、原两个Cron与单KV；无语义路由树行尾不提交，不把模拟测试当Bot Fight云端豁免证据。

## 2026-12-11 受控确认真实成功

- 本机修补46d3202，草稿[PR #183](https://github.com/forfreek/tgbox/pull/183)，base=main。受控远端成功是真实生产操作，脚本修补本身仍在PR未合并，不能把两者混为部署状态。63专题链接/diff通过。

- 恢复home-featured-controlled-confirm工作树/分支，main6d79bb3；先读STATE/[CONTROLLED-CONFIRM](CONTROLLED-CONFIRM.md)。#182合并，48714264672成功产物经三份SHA/源提交/实际版本验证后本机确认，active=featured-bd6c5cd8-4f67-4f16-96a4-bb8818f40c3c，6405/三语各2135，revision6。BotFight与所有用户配置/AI设置保持，模块/执行关闭。
- Wrangler4.132远端--file --json仍可能输出进度且返回导入统计，不返回SELECT行。首次暂存已写成功再解析失败；失败后先读权威状态。修补不猜测剥除日志：导入只校验进程成功，随后command/json显式读回；暂存完整比对及CAS后活动指针均验证。本地已用修补完成远端，main尚待PR。
- Node与Wrangler/gh大文件需显式使用既有系统代理，最初直连身份刷新失败不代表令牌过期。私有证据约163MB，不能把大包说成已优化；后续应缩减，当前没有新增依赖或云资源。
- 脚本10项验证为9项首次过+失败原生CLI隔离复验过，首次Windows fetch/UV断言不计通过。类型格式通过，真实远端确认另列；持续执行自动化/真实认证手机/禁用撤销/生产指标仍未完成，精选不开放。

## 2026-12-11 Bot Fight拦截与受控环境选择

- 交接实现78ae82d，草稿[PR #182](https://github.com/forfreek/tgbox/pull/182)，base=main。代码仅工作流证据归档及测试；实际诊断已经上线，而此归档修改尚未部署，两者不能混淆。

- 恢复home-featured-probe-release工作树/分支，main f65cc2f；先读STATE/[PROBE-RELEASE](PROBE-RELEASE.md)。#180/#181已合并，诊断生产任务48711546213确认/为403挑战；安全事件精确证明botFight/bot_fight_mode，不再盲目重试旧代码。
- 用户明确保留Bot Fight Mode。普通Skip不能豁免该产品，不改WAF/DNS/Access或安全开关；仅仓库确认变量退回0。AI/精选配置/Admin/Bot保持，D1未激活，模块不开放。
- 受控环境方案需要同次真实Wrangler输出、完整公开静态文件/生成配置和SHA256；原CLI本就强制验证本地文件和成功部署记录，不能只搬manifest或合成deploy JSON。本次新增工作流归档，尚未上线；实际tar往返及篡改拒绝用例1+原9通过。
- 一次手工成功不解决后续6小时静态发布确认，自动执行未安排前不得宣称生产全天候可用/开启精选。下一步上线证据交接后受控本机确认，保留所有严格门槛。
- 本节点最终12项通过（原9+实际归档1+build-workflow2），scripts类型/TS格式/60链接/diff通过；受控本机生产确认及归档实际体积未测，不能称清单已激活。

## 2026-12-11 首次真实清单确认失败

- 用户明确再次重试后，48707510427 attempt3依旧首次probe refused，Web21767581成功但D1清单仍空、revision5/关闭状态保持，确认变量退回0。重跑旧任务仍使用main旧代码，不会自动包含未合并#181的诊断；不能将再次部署成功称作清单已激活。

- 实现ab15cad，草稿[PR #181](https://github.com/forfreek/tgbox/pull/181)，依赖#180。最终scripts类型、两TS格式、57专题链接/diff通过；9项与增强消息单独复验不重复计数，CI用户反馈，修补未部署。

- 恢复home-featured-manifest-release工作树/分支，依赖#180；先读STATE/[MANIFEST-RELEASE](MANIFEST-RELEASE.md)。48707510427两attempt均Web部署成功但首次严格探针拒绝，D1未暂存/激活；确认变量退回0，模块/执行保持关闭，AI及Admin/Bot不变。
- 本机同参数三语HTML200不能替代runner实际证明；错误没有状态码不能直接称WAF。修补记录路由/HTTP状态/挑战头存在性/HTML布尔值，不输出正文或敏感头，精确403消息断言保持所有拒绝条件。
- 本次9项及增强用例单独复验，不重复计数。下一步需先上线诊断查明原因，不绕过严格证明、改WAF或合成部署回执；当前不能开精选。

## 2026-12-11 构建证明修补上线

- 发布记录3a182d6/49fa98e已形成正确草稿[PR #180](https://github.com/forfreek/tgbox/pull/180)，base=forfreek/tgbox:main，MERGEABLE；原接口错误后仍先按head查重。文档修正与54专题链接/diff核验不涉及生产变更。
- forfreek/tgbox是TGrpg/tgbox的fork；gh PR命令显式使用`--repo forfreek/tgbox`。用户手动#11位于上游，head虽正确但目标仓库错，不能通过合并/变基上游来“修冲突”。先建立正确PR，再关闭误投上游PR且不删分支；实际#11已关闭、未合并。本次--repo明确后创建成功，不将所有历史接口错误无证据归结为一个原因。

- 恢复home-featured-proof-release工作树/同名codex分支，main ebf55e8，先读STATE/[BUILD-PROOF-RELEASE](BUILD-PROOF-RELEASE.md)。#178/#179已合并，仅Web48600117947成功，实际6b75d515版本；Admin/Bot及AI设置前后保持。
- 必须将同次成功工作流公开manifest的源提交/构建ID与真实三语响应比较，不能只从线上读到任意ID就宣称正确部署。6399份清单记录、两轮实际探针和另15项HTTP通过，D1清单未激活/生成推荐，严格探针成功与开启确认是不同门槛。
- 本机Node直连与Windows系统代理行为不同，生产探针使用原生--use-env-proxy及已配置代理，未替换fetch规则或改WAF；不新增npm依赖。公开产物与私有读回/临时脚本均留仓库外。
- 规则revision3→5由审计两次规则保存证明，保持用户最新状态，不从旧快照回写。模块false、执行0、generation0/active=null，未激活清单或写精选KV。本节点不重跑开发154项；后续真实启用/认证/手机/费用/CWV按授权验证。

## 2026-12-11 构建证明与关闭降级修复

- 实现8f09de0，草稿[PR #179](https://github.com/forfreek/tgbox/pull/179)，堆叠于#178。当前本地154项通过与CI/生产分开记录，不等待开发CI，不把已发布的旧关闭态版本说成修补已上线。

- 恢复home-featured-build-proof工作树/同名codex分支，依赖#178 / 53b4630；先读STATE/[BUILD-PROOF](BUILD-PROOF.md)。关闭态生产发布与未部署修补严格区分。
- 有效静态身份校验后先清空/隐藏首容器；无绑定/KV、禁用/过期/旧构建均保留构建ID/语言，非法身份/重复容器仍删除。不能恢复旧卡片或通过特殊UA、放宽探针、额外查询绕过确认。
- 探针拆到不加载OpenCC的featured-probe，旧入口重导出，产品Worker不导入。workerd实际重写输出串联实际HTTP探针补足测试缺口；4场景先失败后修复，原生33项/脚本9项及类型格式通过，其他最终检查见STATE。
- 最终另完成真实Astro构建99+入口13，共154项通过；Web373文件0 errors/0 warnings/2个既有hints，scripts类型/4TS格式/50专题链接/diff通过。未重跑上游全仓820项；生产修补仍未发布，不能凭本地结果宣称线上探针已通过。
- 未生产部署、开关/KV/配额修改。下一步按序合并记录/修补并验证线上探针，再放行清单与精选；真实登录/手机/CPU/KV账单/CWV不由本地结果替代。

## 2026-12-11 关闭态生产发布

- 脱敏记录17506c6，草稿[PR #178](https://github.com/forfreek/tgbox/pull/178)，base=main；没有将私有备份纳入Git，代码修补独立交付。

- 恢复home-featured-release工作树/codex分支，基线main32ddbc0；先读STATE/[RELEASE-DISABLED](RELEASE-DISABLED.md)。#168–#177已顺序普通合并，每次校验head及精确合并树；Web48592125842/Admin48592328665成功，Bot未发布。运行配置读回证明keep-vars下显式媒体变量已对齐且HOME_FEATURED_JOBS_ENABLED为0，不凭源码推断。
- 新鲜完整备份/双恢复/故障演练后实际0035–0037成功，原99结构与AI设置不变；私有备份只在仓库外，SHA与书签见发布记录。SQLite/SQL含FTS不能冒称可直接D1导回；未生产恢复。
- 14项HTTP检查验证关闭态和静态路径，但同时揭露构建确认与降级契约冲突：HTMLRewriter无结果时删除section，probeFeaturedBuild却要求其构建ID。首次激活/构建切换必须先保留空隐藏构建容器并回归真实重写输出；禁止通过绕过确认、额外KV/D1请求或区分机器人来解决。
- 下一步修复独立PR；模块、任务及manifest确认均继续关闭，真实认证/移动端/生产CPU/KV账单/CWV仍未放行。当前3个迁移测试通过，不把旧820项计作本次运行。

## 2026-12-10 生产前核验与真实备份演练

- 记录提交26d467f，草稿[PR #177](https://github.com/forfreek/tgbox/pull/177)，base=codex/home-featured-integration/#176，仅脱敏文档；旧入口追加恢复导航，CI由用户反馈。正式生产写入前再刷新核验，不能把本次备份/本地演练称作已完成上线。
- 最新恢复入口home-featured-preflight工作树/codex分支，base=fdd2c08/#176；先读STATE/PREFLIGHT。生产主库仍0034，feature表不存在；现有Web/Admin确实共用D1/KV/媒体桶，但Admin实际媒体来源仍旧r2.dev且仅每日Cron，需发布后读回，不能以源码证明运行状态。新增5分钟调度即使精选关闭也有288次/日调用，精选分支不读写/推理；SEARCH_CRON仍每日，用户AI配额未改。
- 完整sqlite3_cli_only导出保留FTS，私有SQL SHAeef48152ef4826cc4276664a2706c637fb3a03d69d4753e9245e2ad4c65087de，23:20:55下载完成。目录仅当前用户/SYSTEM；53表独立恢复摘要一致、99结构与生产API一致、entries/FTS2354。源恢复件SHA在迁移后再次保持，原件不被当演练目标。
- clean及0036事务故障回滚重试均通过原始0035–0037，51旧业务/FTS表及99旧对象不变，台账追加3、其他序列不变，默认关闭、完整性/外键/FTS通过。时间仅本地单样本，不能外推生产。sqlite3_cli_only不能直接导回D1，生产灾难恢复未演练；正式写入前刷新书签与备份。
- 结构比较必须使用未截断API结果并规范化SQLite返回对象原型，避免将连接器显示截断当真实DDL差异。私有辅助脚本/完整数据不提交，只记录聚合证据。该节点三个迁移脚本测试3项通过，无产品代码/配置变更。
- 已触发verify_only运行48580732542（fdd2c08），不监测/等待，由用户反馈；#176尚未收到最新通过确认。当前未生产写入/合并/部署/启用。下一步按PREFLIGHT/INTEGRATION关闭态门槛推进，后续真实手机/登录/CPU账单/CWV不能被本地演练替代。

## 2026-12-10 节点7

- 实现991a333，草稿[PR #176](https://github.com/forfreek/tgbox/pull/176)，base=codex/home-featured-admin-ui；当前节点只交付本地集成/发布准备，整体尚未完成生产验收。CI用户反馈，不轮询；后续恢复先读本工作树STATE/INTEGRATION/REPORT，旧入口仅追加导航。
- 当前恢复入口home-featured-integration工作树/同名codex分支，依赖#175 / 187ca76，上游测试用户确认。真实manifest由build-site的同一快照与实际静态文件生成，详情身份用既有公开reportEntryId；缺语言文件或旧快照缺ID不作发布证明。独立构建ID贯穿首页/manifest/KV，OpenCC只用于构建卡片。
- Wrangler 4.132结构化输出只接受成功deploy记录，不接受version-upload；三语在线构建ID/canonical必须两次核验，WAF挑战不能套用原smoke跳过逻辑。D1先暂存再完整读回比对，活动指针revision/active CAS清旧租约，重复确认不推进；清单记录本身confirmed不代表活动。保留活动与两份其他已确认版本，暂存阶段串行最多4份；旧版回滚需新成功回执和在线证明，不续期旧KV。
- 活动清单切换要推进revision以fence旧发布任务，但对仍匹配原配置的cycle_revision同步推进，保留种子/已选身份/下次轮换；否则普通6小时站点构建会提前轮换24小时精选。已因配置或规则变更不匹配的周期保持失效。成功应答丢失可能已有D1提交，重放以同一manifest幂等检查，不伪称失败必然未生效。
- 工作流确认默认0且verify_only不写；Admin媒体源在源码对齐既有Web/仓库构建变量media.tgsearch.app，生产未修改。配置types再生无语义变化，生成纯行尾不提交。无新迁移，先备份恢复并验证0035–0037后再按授权放行。
- 新脚本真实Wrangler D1测试曾因逐条历史迁移/多次CLI启动超时，改同一SQL一次导入、按阶段合并SQL，保留原超时。并行Web回归受本地资源竞争，按既有串行策略复验，不改快照/放宽断言。最终数量/PR按STATE，过程失败不伪称通过。
- 本地同产物60样本：两宽三语、静态对照与原生注入交替；精选TTFB中位23.8/22.1ms，LCP212/224ms，CLS0，稳定动画无新增请求。短期EventTiming不是现场INP，浏览器ScriptDuration不是WorkersCPU，生产费用未测；无证据支持Cache API。复现脚本、日志/临时原始数据、发布回滚单及剩余门槛见INTEGRATION/REPORT。
- 最终本地820项通过/1项原有容量跳过：Web530（519+隔离摘要11）、分析39/精选26、Admin171、脚本33、Edge21；另60性能采样。全仓11项/scripts类型、Admin构建及生成配置、变更格式/链接通过；最新校验器再对实际Astro108份详情与三语容器/哈希通过。首次并行/串行摘要hook/本地fetch失败不冒称通过，最终隔离执行且不放宽断言/超时。当前节点代码9文件+1244/-4，专题共68文件+7198/-18（含测试/配置，不含文档）；PR与恢复路径以STATE为准，整体生产验收仍未完成。

## 2026-12-10 节点 6b

- 实现提交d06168a，草稿[PR #175](https://github.com/forfreek/tgbox/pull/175)，base=codex/home-featured-admin；上游#174用户确认通过。新工作树home-featured-admin-ui为当前恢复入口，旧工作树保留历史边界；CI由用户反馈，不轮询。
- 后台必须遵循原管理页风格；复用现有Coss/Base UI与导航、React Query、settings SwitchRow/entries OptionSelect，不依components.json过时radix元数据重新安装组件。草稿与保存/发布分离，校验提交后展示并可聚焦，冲突保留草稿。
- 预览直接复用core候选解码/推荐/安全校验，仅D1读取，独立预览种子；静态双行预览明确标注，不复制首页动画。candidateCount/人工溢出与来源分别展示，禁止用预览证明生产清单已接入。
- 手动发布expectedRevision+expectedGeneration在D1租约CAS，获取和请求审计同batch；记录接受请求，不代表KV成功。Cron沿原调用方式；运行开关0在前后端均阻止发布。来源按ID/username/kind/locale绑定，0037 nullable私有列与确认包一起提交；不改公开JSON，旧数据或代数/构建/卡片键不匹配一律未知，不能用当前规则倒推历史来源。缺0037发布写KV前失败。
- 6a mock未发现entries.category不存在；6b实际D1搜索修正category_id JOINcategories，真实集成测试覆盖字面搜索。Vite dev/build命令成功均不能替代产物启动：Admin SSR chunk循环曾令ZodLiteral未初始化；仅SSR开启strictExecutionOrder，重建后原生workerd与RPC通过。证据/复现边界见ADMIN-UI。
- 最终Admin171/core237/db126/迁移3，共537项通过；全仓11项及scripts类型、Admin构建、变更18个TS/TSX Biome/diff/专题链接通过。实际Edge/构建workerd页面12组、开关0/未认证401两组及原有settings/entries加载已验；真实Access/Telegram成功登录、真实手机与生产性能未验。Browser插件未提供，使用已有Playwright/系统Edge，无新增项目依赖。生产变量/开关保持，节点7须先准备清单回执与0035–0037迁移演练；PR以STATE为准。

## 2026-12-10 节点 6a

- 后台分为 6a 数据/权限→6b 页面/预览/发布，避免以一批 UI 改动掩盖 CAS/审计/状态接口边界。6a 不提供发布操作，保存不能触发 KV 或构建。
- 所有 server-function 复用 adminMiddleware，写操作另做严格同源 Origin，响应 no-store；actor 只能取认证 context。规则 boolean false 用 not_applied，不把未改变/重复/身份变化一律伪称版本冲突。
- 状态只投影明确 DTO，最后确认公开包不等于全球实时 KV，校验失败/到期返回 null；禁止返回 lease/pending 等内部字段。搜索 instr + bind 为字面匹配，有界页/offset；分页并非跨请求一致快照，保存依然 CAS。
- server-function 接线按源码检查，既有认证随 Admin 回归；没有真实受认证页面/HTTP 验收，6b 必须补齐，不把 helper 单测当作端到端。证据与限制见 ADMIN / STATE。
- 最终Admin163（新增13）、db124/core230共517项通过；Admin/scripts类型、Admin构建、3个TS文件Biome/链接/diff通过。db并行遇本地workerd bad port，不算通过；最终db/core串行通过。构建自动routeTree仅行尾变动已恢复，未提交无关生成文件。
- 交付实现7d30909，草稿 [PR #174](https://github.com/forfreek/tgbox/pull/174)，base=codex/home-featured-motion，依赖#173。6b与完整后台尚未完成，恢复本工作树STATE/ADMIN；CI用户反馈，无生产操作。

## 2026-12-10 节点 5

- 一个 WAAPI transform 实例管理一行，周期包含尾部 gap，按 viewport 宽度补副本并保持 resize 相位；不另开 rAF 或逐帧布局。原始列表负责辅助技术/键盘，副本 aria-hidden/tabindex=-1/去 ID，但保留可点击链接；无 JS 或减少动态效果恢复原生横向浏览。
- 手动暂停独立持久在容器状态，其他事件不能恢复；变化的按钮动作文案不混用 aria-pressed。键盘焦点阻止运动，指针输入清除键盘原因，避免拖动后链接焦点导致永不恢复。
- 触摸隐式 capture 先在链接，转给 viewport 会产生从子元素冒泡的 lostpointercapture；只有 event.target===viewport 才结束轨道手势，否则横向拖动仅移动一帧。此缺陷由 CDP 原生触摸事件验证发现并修复，不能只用鼠标或 dispatchEvent 证明触摸正确。
- 生命周期、过期/可见性、销毁都清理动画、capture、事件/计时器/观察器及副本；有效期来自服务端原始 validUntil，不联网续期。页面冻结/离线仍不能承诺立即运行脚本。
- 真实本地测试链由 Astro 构建→已有 Web Worker→本地 KV/Static Assets→原生 HTMLRewriter→浏览器构成。专用 Playwright 配置与静态 e2e 配置隔离，后者排除首页精选用例，避免 KV 隐藏模块导致误失败。截图在系统临时目录，不提交生成产物。
- 现有 Chromium 对应缓存缺失，使用已安装 Edge；没有 Browser 插件及 skill，按前端测试技能使用 Playwright。三语/七宽/主题、原生触摸模拟、无 JS、稀疏列表及清理见 INTERACTIONS；未声称真实移动设备/Firefox/Safari/性能通过。
- 768px 页头控件约 2px 溢出是隐藏精选后仍存在的既有问题；保持本节点边界，不用全局 overflow-x:hidden 掩盖，也不改页头。精选测试比较隐藏前后基线和自身边界，不能将其写成全页面没有溢出。
- 最终本地结果：Web529/分析workerd39（容量1跳过）/精选原生workerd26、Edge21全部通过；Web与scripts类型、9个变更文件Biome、文档链接与差异检查通过。默认静态e2e仅核对80项列表，未声称实际跑过；新增脚本5633 bytes/gzip2252 bytes不是Core Web Vitals或Workers CPU。PR与恢复入口见STATE，CI按用户反馈。
- 交付：实现提交 0e4bf87，草稿 [PR #173](https://github.com/forfreek/tgbox/pull/173)，base=codex/home-featured-render，依赖 #172；状态/计划/交互说明及原入口同步，不向旧节点分支混入后续实现，无生产操作。

## 2026-12-10 节点 4

- 当前 Adapter 支持 Wrangler 自定义 main 包装原生默认 server.fetch；不使用旧 workerEntryPoint 设置。静态 canonical 跳转须对 ASSETS 显式使用 redirect: manual，否则内部 fetch 会跟随并掩盖重定向。
- 消费端 build ID 来自 Astro 构建时的 TGBOX_FEATURED_BUILD_ID，缺失则不读 KV 且隐藏；节点 7 必须用同一 ID 接入部署清单/成功回执，不能提前开启生产。
- 只在三个 canonical 首页 200 HTML GET 上重写指定 section；HEAD 不读 KV，其他路径保留原 handler/Static Assets。动态页不保留静态 ETag/长度/范围并设置 no-store，避免 304 或整页缓存越过有效期。
- 单聚合 KV 流读取 cacheTtl 60，严格 UTF-8/256 KiB/1500ms 总期限，错误不恢复旧内容。验证 shared 契约与静态构建 ID 后才生成转义模板；无 D1/客户端 API/Cache API。繁体运行时标签显式本地化，不能依赖构建转换动态 HTML。
- 源码与验证入口见 RENDERING.md。构建测试须包含 .mjs 扩展，不能仅扫描 .js 而误判 Adapter 入口丢失。基础静态双行已输出，动画/触摸/已打开页面到期处理留节点 5，真实性能及部署集成留节点 7。
- 用户负责反馈 GitHub CI；本地测试完成后提交，不等待或轮询 CI，也不将上游通过当作本节点通过。最终本地结果及本节点 PR 见 STATE。
- 最终本地验证：Web 常规 529、分析 workerd 39（原有容量 1 项跳过）、精选原生 workerd 26 全部通过；Web/scripts 类型、16 个变更文件 Biome、专题链接及差异检查通过。实际构建覆盖 98 项（含 4 项新增精选/入口断言）；build.test.ts 保留原有非空断言 warning，没有全仓格式清洗或真实性能结论。
- 交付：实现提交 8cec9a7，草稿 [PR #172](https://github.com/forfreek/tgbox/pull/172)，base=codex/home-featured-publish，依赖 #171；同步状态与恢复入口，CI 留用户反馈。初次 push 的 schannel 断线后核实远端已存在同一 SHA，再正常完成 tracking；没有重复提交或禁用 TLS 校验。

## 2026-12-10 节点 3b

- 权威输入用普通 D1 binding 的 batch；候选需匹配已确认且完整的 active_deployment 及当前资源身份。新增 card_json 只接受构建预计算数据，旧空值排除，生产导入/激活尚未实现。
- seed/周期起点/上周期集合持久化；安全续发锁定仍合格的本周期成员，避免源统计变化造成 5 分钟随机换人。最近生成与最近已确认 KV 写入分别记录，不把 selection_json 当作当前线上版本。
- 15 分钟原始有效期同时绑定 D1 租约和 KV 绝对 expiration，写前余量至少 65 秒；KV 无 CAS，后置检查和一次原期限修复只能补救，不能宣称严格一致。失败时保留旧 key 原期限，不恢复禁用/撤销旧内容。
- 公开包强制 deploymentId，消费校验必须传静态首页自己的构建 ID，避免部署切换期间旧 KV 卡片指向未发布页面；节点 4/7 为上线门槛。无 ID 的早期包拒绝，不做不安全兼容回退。
- Admin 复用现有 Worker/KV，新增 5 分钟 Cron 源配置与默认 0 执行开关，独立于搜索开关；未生产变更。实际 Admin 构建配置保留两个 Cron、原 KV、默认门禁，辅助 Worker 0。测试用全零 KV ID 仅本地 Miniflare。
- 证据及限制见 PUBLICATION.md，最终测试和 PR/CI 见 STATE。实际 CPU、D1 规模成本、KV 全球传播及浏览器指标仍未测，不以本地通过代替生产验收。

## 2026-12-10 节点 3a

- #169 修复提交 78bf22e 的全仓 Linux CI 48476317607 成功，包含 scripts 类型及测试；后续脚本修改须本地执行 tsc -p scripts。
- 节点 3 分 3a 选择器→3b 发布器独立 PR，不改变原范围。种子、周期开始、上周期集合由发布器持久化，不能在安全续发时用当前列表作上周期，避免每 5 分钟主动换人。
- 公开卡片必须来自已确认部署的本地化数据；@tgbox/hant 源码明确 build-only，因此撤回 Admin 直接导入 OpenCC 的早期设计，改为构建预计算、成功部署后落 D1 清单。接入留 3b/7，不能捏造现有字段已存在。
- 实际选择策略、人工溢出规则、20 字完整性门槛、语言证据与验证限制见 SELECTION.md；不能把选择器测试当作真实 KV/生产验收。

## 2026-12-10 节点 2

- CI 48475328927 的 TS2769 暴露迁移脚本 SQLite 返回行键可能 undefined；绑定参数前用 assert 收窄。后续变更 scripts 必须执行 `pnpm exec tsc -p scripts`，不能只跑所属包类型及 node 测试。

- 契约放 shared，数据操作放 db；不新增第三方依赖、Worker、Namespace。加法迁移 0035 默认关闭，不复用通用 settings 无版本写入，以独立 control.revision 同时保护配置与规则。
- mutation_token 只在同一 D1 batch 内确认成功写入并写审计，避免冲突也记录成功；审计失败回滚测试通过。generation/lease 获取不是完整发布锁实现，节点 3 仍须补齐提交与 KV 竞态防护。
- 公开包 UTF-8 上限 256 KiB，有效期最长 15 分钟；单聚合 key 三语同步验证。strict schema 不接受私人字段或任意详情 URL；头像绑定消费者媒体 origin，渲染转义由节点 4 实现。
- 清单 pages 不外键关联可删除的 entries，保留部署身份历史；同部署/语言 username 大小写唯一。尚无部署成功回执与激活逻辑，禁止把建表当作已完成上线证明。
- 证据：DATA.md、shared/home-featured.test.ts、db/home-featured.test.ts 与 scripts/home-featured-migration.test.ts。shared 228、db 124、迁移 1、两包类型及 Biome 通过；真实 KV、前端与生产均未验证。

## 节点 1 历史决策

2026-12-10，节点 1。

- 最新用户第 6 节明确采用 HTMLRewriter，覆盖附件中客户端 API 增强方案；保留 Astro 静态架构，禁止全站 SSR 和轮换触发构建。
- 独立工作树、每节点独立草稿 PR，依赖堆叠；生产操作不包含在开发授权内。项目规则见根 AGENTS.md 与 `.cursor/rules/require-consent.mdc`。
- D1 是唯一权威源；PUBLIC_CACHE 复用。拟用单聚合 key 保持三语同包，避免多 key 指针多读及部分发布；访客最多一次 KV get，不查 D1。
- KV 传播无硬上限；拟用 15 分钟有效凭据与 5 分钟权威复核续发限制旧推荐的新响应时间，不把 cacheTtl 当撤销保证。旧任务覆盖无法由 KV CAS 消除；有效期不能在重试时延长。实现须通过故障测试才能确认设计成立。
- 首版静态只放隐藏容器，异常隐藏，避免禁用/撤销时无依据恢复静态旧推荐。
- approved 不是已发布详情页证明；需成功 Web 部署后的按身份清单和回滚机制，尚未实现。entries.lang 也不是完整的多语能力证据，未知必须保守处理。
- 已核对的源码证据与具体参数见 ARCHITECTURE.md；实际进度见 STATE.md，节点顺序及验收见 PLAN.md。不把设计当作已经实现或线上生效。

- 节点 1 已提交草稿 PR #168：https://github.com/forfreek/tgbox/pull/168，base=main。专题相对 Markdown 链接与暂存差异检查通过；仅文档，提交钩子确认没有匹配代码检查任务，不代表代码测试通过。

- 2026-12-10 节点 2 草稿 PR #169：https://github.com/forfreek/tgbox/pull/169，base=codex/home-featured，依赖 #168。代码提交 fedd5bf；本地验证见 DATA.md，CI 按最新提交单独核验。

- 节点 3a 实测：core 完整 213 项（含新增 21 项）、全仓 11 项类型任务、scripts 类型及变更文件 Biome/文档链接通过。Windows 全仓格式因基线 CRLF 未通过，以 Linux CI 另行核验；没有声称全部本地检查通过。

- 2026-12-10 选择器代码 8c0971d，草稿 PR #170 https://github.com/forfreek/tgbox/pull/170 ，base=codex/home-featured-data，依赖 #169；CI 按 PR 最新头核验，不把上游通过结果当作本节点 CI。

- 本地最终回归：core230（发布专项17）、shared229、db124、Admin150及两项迁移通过；全仓11项类型任务/scripts类型、16个变更TS/JSONC文件Biome及专题链接通过。此前迁移调整期间旧测试进程结果已废弃，最终重跑229全部通过。

- 2026-12-10 节点3b源码a62563a，草稿PR #171 https://github.com/forfreek/tgbox/pull/171 ，base=codex/home-featured-publication，依赖#170；PR最新CI单独核验，不能套用上游通过结果。

- 交付补验：候选JSON在SQL按BLOB长度限制UTF-8字节；本地KV测试在beforeEach取当前epoch，避免固定日期到期。修正后core230（发布专项17）与core/scripts类型通过，最终Admin构建确认打包UTF-8限制。06447c5的完整CI48482589815已通过；补验提交再按新头核验。

- 最终交付状态：本地验收完成；CI以PR #171/checks最新提交为准，不将创建时的排队状态或旧头通过结果固化为当前状态。最终Admin包已确认包含UTF-8字节限制，执行开关仍为0。

2026-12-19 最终HTTP限制：Node直连超时；curl正常及压缩下载均未完整收齐正文（根首页收到200，Admin现有保护302）。不能声称三语完整HTML/隐藏标记/真实认证验收通过；发布步骤与版本/schema核验已完成，精选继续关闭，完整HTTP核验保留下一节点。

2026-12-19 补充HTTP完整复核通过：curl使用IPv4/HTTP1.1/压缩后三语GET均完整结束且退出0，HTTP200、HTML、无cf-mitigated，canonical均正确；唯一精选section隐藏，build均为featured-0cde355e-0c3c-48d8-821a-522018adedbc，与最终同次manifest一致。Admin302为现有登录保护，未绕过且不代表登录后验收。先前超时记录保留为历史，本项完整三语正文限制现已解除。HOME_FEATURED_CONFIRM_PROBE_ENABLED/JOBS均读回0；短时探针授权已询问，未收到前不修改生产。
