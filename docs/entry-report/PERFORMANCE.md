# 节点5隔离性能与集成记录

核验日期2026-12-03，工作树C:/Users/123/tgbox-entry-report-verification，分支codex/entry-report-verification，基线6965f66，依赖草稿#115。全部是本地workerd/D1夹具，无生产写入、压测、真实Siteverify或Telegram发送。

## 实际发现与修复

节点4通知和后台汇总每次重新GROUP BY报告。新增0033的entry_report_totals及事务内触发器：插入事件时累加、处理时移动状态计数、保留清理时减计数，无报告时删除汇总；新增状态部分索引。管理员DTO保持原字段，状态白名单后才拼接列名。0032为通知清理增加updated_at索引。原子审计、身份及条目状态保护不变。

|保留旧报告数|改前通知rows_read|改后通知rows_read|改前汇总rows_read|改后汇总rows_read|
|---:|---:|---:|---:|---:|
|100|365|4|724|2|
|1,000|3,065|4|6,124|2|
|10,000|30,065|4|60,124|2|

样本为一个旧subject加一个新subject，每档20次不同身份成功反馈，并验证同请求重试及换requestId重复报告受阻。这里只测core.submitEntryReport，不含API配置读取、请求预算、认证、proof或供应商网络。core正常写入是2条SQL（一个batch），后两档首个成功样本读取16行/写入15行，首次建立subject样本读取17行/写入17行；改前分别15/12及16/14。以额外汇总写入换取读开销下降，未称为“零成本”。通知claim写5行；以上rows_written包含索引和触发器，是本地D1口径。

优化后一次样本的本地反馈wall time（毫秒）：100档P50/P95/P99=4/5/16，1,000档5/6/10，10,000档5/7/8。每档20次，含冷启动/本机调度影响，P99只是样本高分位，不是可靠线上SLO；这些不是CPU time、互联网端到端延迟或供应商调用耗时。CPU P50/P95/P99未取得，明确留为发布门槛。

可重现：在packages/core运行`pnpm exec vitest run test/entry-report-capacity.test.ts --reporter=verbose --silent=false`，输出ENTRY_REPORT_CAPACITY。该测试同时检查成功、幂等、同条目滥用拦截、清理批次、汇总/事件一致性、通知去重屏障保留。API集成另用模拟Siteverify检查开关、签名、跨源、token重放、并发请求预算、预检拒绝不触发验证；Bot测试模拟发送，验证429最多3次/模糊结果不重发及权限回调。

## 清理调度与容量约束

现有Bot5分钟tick在45子请求预留内，新增4条清理SQL，每表最多1000条：attempts到期2分钟、proofs到期10分钟、reports保留30天（FK同步删除events及触发器维护totals）、notices仅在30天以上且subject无报告时删除。不能因为通知旧就删除，否则可能重复发送。配置密钥绑定和稳定subject映射不删除。

先预留4个清理语句，再判断可选通知9个子请求，最终一并扣减refresh额度；失败按4计费，下次重试，不改AI配额。忙碌tick可能推迟清理，单批有界不代表到期立即删除。每日理想清理上限288,000条/表，只有每个tick都获得预算才成立。attempts的globalPerMinute若取schema最高10,000，每5分钟可新增50,000条，明显超过1000条清理能力。因此禁止把schema允许上限当已验收生产配置。

发布前必须由管理员明确选定限额并验证持续流量下无积压；建议验收输入低于200 attempts/分钟理论清理上限并留余量，但本节点未代填、覆盖或提高任何配置。群接收模式每tick最多1个subject，即理想288个subject/日；私人副本总上限576份/日，多管理员需要更多副本。大量不同条目的报告可导致通知积压，不承诺实时送达，后台仍可直接处理。大量独立subject、已通知队列的候选过滤和失败通知旧批次检查仍可能随subject/历史记录增长，不能把本表4行读取外推为所有场景常数成本。需结合实际规模/积压观察，未经验证不承诺最大并发。

## 静态分发与未完成的线上证据

apps/web/wrangler.jsonc的assets.run_worker_first仍仅/api/*和/r/*，普通详情静态分发未改；前置client:report仍只在交互后加载和读取配置，无浏览即反馈配置/验证码请求。Linux构建契约继续覆盖岛数量、交互加载与首屏模块预算。每次打开表单有1次no-store配置请求，匿名提交另有会话请求，开验证码才调用供应商；关闭验证码不移除预算检查。

没有新增Containers、Queue或Worker。此实现仍适合现有静态分发+少量写API架构，但线上CPU、D1总负载、真实网络P95、验证码可达性、Telegram三端真机和长期清理积压均未独立验收，不做上线放行结论。[Workers官方指标](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/)区分CPU与wall time；发布操作见[RELEASE](RELEASE.md)。

验收状态：本地core26/API31/Bot21、类型11/11、Admin构建、修改文件Biome/lint通过。PR #118的Linux全仓CI尚未触发；GitHub官方同期报告Actions/Webhooks故障，详见STATE。不能用前置节点CI替代本次。

2026-12-03最终本地回归：core187（含反馈26）、db115、shared205、Admin142、Bot专项21、反馈API31通过；全仓类型11/11、Admin生产构建及修改文件Biome/lint通过（3条既有警告）。最终Actions查询仍为空，不改写为Linux通过。

## 2026-12-03 最新Linux验收（覆盖此前无run门禁）

修补SHA6135b44的Linux全仓CI46931322084已成功：https://github.com/forfreek/tgbox/actions/runs/46931322084 。北京时间01:05:09—01:09:00，job约3分51秒，测试步骤2分35秒；check、全仓测试与脚本类型/测试均通过，无修改超时、断言或自动重试。仅说明此SHA本次通过，不能据一次成功保证长期无波动。先前无run记录保留为历史，不再是当前阻塞；随后只同步文档，最新头CI另核验。节点5开发与Linux验收完成，真实CPU/持续清理/客户端/生产备份与迁移仍按RELEASE门槛执行，未合并、部署或调整额度。
