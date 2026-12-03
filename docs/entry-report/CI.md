# CI核验与稳定性修补

2026-12-03，工作树tgbox-entry-report-verification，追加到节点5草稿#118，不合并部署。

## 当前状态

- #118至557a786仍无Actions run，不能称为测试失败；仓库Actions启用、CI active、PR clean。此前同步和重开均未触发。
- main 7504dda的CI46904389190成功；近期多次Build & deploy成功，当前有一轮正在运行。本任务未重跑或修改生产部署。
- 本次实时读取GitHub官方summary API显示Actions major_outage、Webhooks degraded_performance；与PR无run可能相关，不能断言具体事件根因。参考[官方状态](https://www.githubstatus.com/)。

## 真正的失败记录

|运行|真正失败摘要|处置|
|---|---|---|
|[46891422670](https://github.com/forfreek/tgbox/actions/runs/46891422670)|Bot test/refresh/refresh.test.ts:133，5000ms超时|不同包/文件竞争资源是待验证解释；收紧CI并行度，保持原超时和断言|
|[46822838245](https://github.com/forfreek/tgbox/actions/runs/46822838245)|snapshot public asset URL测试，5000ms超时|同上|
|[46602968955](https://github.com/forfreek/tgbox/actions/runs/46602968955)|snapshot payment methods测试，5000ms超时|同上|
|[46875972113](https://github.com/forfreek/tgbox/actions/runs/46875972113)|旧详情岛数量契约与新增反馈岛不符|前置节点3已修补并有成功CI，不再把此历史失败当当前回归|
|[46536545176](https://github.com/forfreek/tgbox/actions/runs/46536545176)|Cloudflare workers/services/tgbox-web API 503、no healthy upstream|外部部署API失败；之后多次main部署成功，不修改业务代码或自动重发生产部署|

日志中的network down、解密失败、Telegram403有一部分来自故障注入测试，不能单凭stderr认定测试失败。以上使用FAIL/失败步骤摘要核验，不将所有红字当回归。

## 本次修补

- .github/workflows/ci.yml的Test改为`pnpm exec turbo run test --concurrency=1`，同一runner不同时启动多个包的Workerd/SQLite测试。
- Bot及snapshot的Vitest配置在CI环境下fileParallelism=false；本地默认行为保持。快照新增轻量配置，不改变测试发现范围。
- 原5秒超时、业务断言、完整测试和脚本检查保留，无自动重试/跳过。不保证已证明全部超时根因，也不把本地成功当Linux验证；预计CI耗时增加，实际时长和稳定性待恢复后观察。
- 本地以CI=true运行snapshot全量、Bot刷新专项，并检查相关包类型。最终结果追加STATE/MEMORY；GitHub恢复后对修补SHA完整运行一次，发现真实断言失败则继续修补，不靠反复重跑掩盖。

## 下一步顺序

先补齐#118修补SHA的Linux全仓结果，再审查/按依赖顺序处理草稿；之后才安排RELEASE中的关闭态迁移与真实客户端/CPU验收。没有生产操作授权时停留在准备阶段。其他分支要获得稳定性修补，须在它们的实际基线接入该配置，不能把本分支的成功套用到main。

## 2026-12-03 最新Linux验收（覆盖此前无run门禁）

修补SHA6135b44的Linux全仓CI46931322084已成功：https://github.com/forfreek/tgbox/actions/runs/46931322084 。北京时间01:05:09—01:09:00，job约3分51秒，测试步骤2分35秒；check、全仓测试与脚本类型/测试均通过，无修改超时、断言或自动重试。仅说明此SHA本次通过，不能据一次成功保证长期无波动。先前无run记录保留为历史，不再是当前阻塞；随后只同步文档，最新头CI另核验。节点5开发与Linux验收完成，真实CPU/持续清理/客户端/生产备份与迁移仍按RELEASE门槛执行，未合并、部署或调整额度。

## 2026-12-03 最新Linux集成验收

#120集成提交0f0e982的Linux全仓CI47006467627全部通过：https://github.com/forfreek/tgbox/actions/runs/47006467627 。check、全仓测试、脚本类型/测试均成功，job约3分55秒。该提交包含main7504dda与反馈全链及链接检查缓存修补b19c879，不是套用前置#118的CI。重新触发PR检查事件后获得该运行；未修改运行时代码、工作流或扩大超时。随后仅同步文档，最新文档头检查另核验；一次成功不代表长期SLO。

已重新fetch确认main仍为7504dda，#117保持关闭。此前无run与首轮本地超时保留为历史；当前本地与Linux集成门槛已通过。未合并GitHub PR、生产迁移、修改资源/Secret/额度、部署或真实发送。下一步按PREFLIGHT/RELEASE准备经明确授权的关闭态发布，真实CPU/三端客户端/供应商/CSP/持续清理积压、备份与迁移窗口仍须实测。
