# 内容失效反馈状态

核验日期2026-12-03（Asia/Shanghai）。

- 当前工作树C:/Users/123/tgbox-entry-report-verification，分支codex/entry-report-verification，基线6965f66，依赖#111→#112→#113→#114→#115。节点5独立草稿[PR #118](https://github.com/forfreek/tgbox/pull/118)，base=codex/entry-report-admin，实现885134c。origin/main已刷新至7504dda，未把其变更混入堆叠分支。
- 用户授权节点5，开发已完成清理调度、事务汇总、隔离性能测试与发布操作单。新增0032/0033；实现/口径见[PERFORMANCE](PERFORMANCE.md)，放行门槛及回滚见[RELEASE](RELEASE.md)。前置0—4历史见原工作树，未更改它们的STATE。
- 本地core26、Web API31、Bot21通过；最终全仓串行类型11/11与Admin本地生产构建通过，lint通过（3条既有警告）。首轮开发类型检查发现测试代理结果类型及无D1环境的隐式any，已修复后通过。代码审查检查原子计数/审计、删除/通知屏障、SQL白名单和cron预留，不自动改条目状态或配额。
- 隔离100/1000/10000旧报告，每档20成功及幂等/重复受限样本；优化后通知读取4、汇总2行（仅两个subject样本），core写入16读/15写等具体值及一次wall-time分位见PERFORMANCE。CPU、互联网端到端和供应商耗时未测，不承诺最大访问量。
- 清理每tick4语句/每表最多1000；events随报告删除、totals同步，保留数据的通知屏障不删除。忙碌tick可推迟清理；生产配额须验证清理可持续，不使用schema最大值直接上线。
- 修补6135b44的Linux全仓CI46931322084已通过（北京时间2026-12-03 01:09），包含check、全仓测试、脚本类型及测试；前置#115的结果不作为本节点证据。本地Admin构建和已有页面契约不等于真实WebView/CSP验收。
- 仍未合并、生产迁移、配置任何资源/Secret、部署、调高额度或发送真实消息；未新增Containers/Queue/Worker。静态分发/API路由边界未改。

## 下一步

独立草稿PR #118、代码审查、发布操作单和本地验证已交付；实现及CI修补6135b44已通过Linux全仓CI46931322084；随后仅补文档，最新文档头另核验。生产尚未放行：真实CPU/网络/持续峰值清理、widget/CSP、Telegram三端、实际备份与迁移窗口未验证。节点6须按RELEASE另获明确授权，不能自动开启。

恢复先读本文件；[PLAN](PLAN.md)、[MEMORY](MEMORY.md)、[PERFORMANCE](PERFORMANCE.md)、[RELEASE](RELEASE.md)。


2026-12-03复核：PR #118 OPEN/DRAFT且可干净合并至#115分支；工作流active，但PR初次创建及同步后尚无Actions记录，不称CI通过。文档相对链接23项通过，main迁移目前最高0028，0032/0033在本依赖链内无编号冲突。

2026-12-03外部门禁：PR重开后仍无Actions run。GitHub官方 https://www.githubstatus.com/api/v2/summary.json 于UTC2026-12-02 16:34（北京时间12-03 00:34）报告Webhooks延迟、Actions partial_outage，事件121bhnw0ptrb；可能相关，未证明本PR具体根因。不修改工作流绕过检查，不将未运行视为成功。代码/操作单已交付，Linux全仓验收待服务恢复补齐。


2026-12-03最终本地回归：core187（含反馈26）、db115、shared205、Admin142、Bot专项21、反馈API31通过；全仓类型11/11、Admin生产构建及修改文件Biome/lint通过（3条既有警告）。最终Actions查询仍为空，不改写为Linux通过。

2026-12-03应用户要求排查CI：#118仍无run，与真正失败区分；main最新CI已通过。日志核验三次不同用例的5秒超时及一次Cloudflare API503，详见CI.md。追加CI按包串行、Bot/snapshot在CI内按文件串行；不增加超时、不跳过断言、不重发部署，Linux效果待平台恢复验证。

2026-12-03本次修补本地验收：CI=true下snapshot全量56/56、Bot刷新36/36通过，Bot/snapshot类型检查及修改文件Biome/diff检查通过；原超时保持。GitHub Linux执行仍待恢复，不能称已验证CI稳定。


## 2026-12-03 最新Linux验收（覆盖此前无run门禁）

修补SHA6135b44的Linux全仓CI46931322084已成功：https://github.com/forfreek/tgbox/actions/runs/46931322084 。北京时间01:05:09—01:09:00，job约3分51秒，测试步骤2分35秒；check、全仓测试与脚本类型/测试均通过，无修改超时、断言或自动重试。仅说明此SHA本次通过，不能据一次成功保证长期无波动。先前无run记录保留为历史，不再是当前阻塞；随后只同步文档，最新头CI另核验。节点5开发与Linux验收完成，真实CPU/持续清理/客户端/生产备份与迁移仍按RELEASE门槛执行，未合并、部署或调整额度。
