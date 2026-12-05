# 来源抓取诊断日志

2026-12-05，Asia/Shanghai。工作树 C:/Users/123/.codex/worktrees/health-source-logs/tgbox，分支 codex/health-source-logs，基线 main 8e3fe7e。本节点仅补 Workers 日志，不新增表、迁移、清理 Cron 或资源，不改变来源退避、配额、发布状态或通知发送策略。

## 问题与证据边界

本次只读核对生产 D1 与 Workers Logs：2026-12-03 13:06:31/13:11:41 和 2026-12-05 16:16:10/16:21:43 的来源失败时间都位于 Bot webhook 执行期间；12-05 16:15:40 的定时巡检仍成功识别三个主页。可确认用户获取路径和巡检共享来源退避，但没有当时的抓取目标、状态码、异常类型等诊断，不能认定限流、超时或解析错误就是两次事故的根因，也不能仅凭时间关联认定具体提交动作。历史失败无法由本补丁补回。

## 实现

- packages/telegram/src/snapshot.ts：每个真实主页、预览或首帖请求分配独立 checkId，保留 target、requestKind、httpStatus、durationMs、phase、errorName、errorCode；与原有 outcome、retryAfterMs 一起返回。phase 区分 fetch/body，正文读取失败仍保留已收到的 HTTP 状态。错误名与顶层/直接 cause 的网络错误码采用固定允许列表，不记录原始异常消息/栈、响应正文或请求头。
- sourceResult 在每次请求分类后回调，避免批次只保留最严重来源结果而丢失其他失败；callback 在来源状态写库前执行，后续 D1/R2 失败也不会抹掉已输出的失败原因。
- packages/core/src/health.ts：统一结构化对象日志；交互获取入口明确 trigger。packages/core/src/refresh.ts 为普通/头像巡检接入同一回调；Bot app 标注 bot_submit。Admin 预览/添加/刷新、审核预览及提交/批准路径各有独立标签。
- 不改变现有判定：parsed 的含义是来源可解析，不等于条目有效；例如原有 HTTP 404 来源分类不在本节点调整。未传业务回调的离线采集只返回诊断，不主动向控制台写入。

## 日志与关联

| event | 时机 | 字段 |
| --- | --- | --- |
| health_source_failure | 每次真实来源请求失败，写库前 | subject/source/trigger/observedAt/outcome/retryAfterMs/parserVersion，以及该请求诊断 |
| health_source_backoff | 来源失败结果写入尝试完成后 | checkId/accepted/proposedFailures/proposedNotBefore；accepted=false 不能解释成退避已生效 |
| health_source_recovered | 旧 failures>0 且 parsed 结果 CAS 成功 | subject/trigger/observedAt/previousFailures/previousFailureAt/notBefore=0，以及恢复请求诊断 |

普通成功、冷却期跳过不增加自定义日志；并发拒绝的恢复不输出 recovered。日志自带 Workers 请求关联元数据，不重复传请求对象或 webhook 内容。

告警中的 health_source_v1:tme_profile 是 subject：先按 subject 与告警首次/最近观察时间查询 failure，再用 checkId 找到 backoff；恢复日志 eventId 按现有 accessible 通知事件键格式构造，可与已生成的恢复通知匹配。该键不保证通知事件已生成或已投递；尚未满足通知条件的短暂失败仍会有恢复日志。来源控制状态不含异常开始时间，故不虚构连续失败的 episodeId，也不为取得该字段新增 D1 查询。

Workers 控制台 Query Builder 可按 event、subject、trigger、outcome、httpStatus、errorName、errorCode、target、checkId 过滤。示例：subject=health_source_v1:tme_profile + event=health_source_failure，再限定告警时间范围。checkId 跨 failure/backoff 关联单次请求，Workers 元数据关联对应调用。

## 留存与上线边界

复用现有 observability.enabled，配置、采样和资源保持。日志留存与过期删除由 Cloudflare 管理，官方文档当前最长 7 天；采样/账户额度仍可能造成日志缺失，不承诺永不丢失或 30/90 天历史。无应用侧清理任务或逐次成功日志。

参考：https://developers.cloudflare.com/workers/observability/logs/workers-logs/ （2026-12-05 核验，结构化对象可提取索引字段、自动调用元数据、采样和留存限制）。

上线需要发布所有使用变更 core/telegram 的运行入口，包括 Bot/Admin/Web；仅合入代码不等于这些服务已全部部署。本节点不部署、不制造生产故障。上线后以自然失败和首次恢复日志验证采集；此前两次故障具体原因仍未确认。


2026-12-05 本地验证：Telegram 全量8文件108项通过；core 全量20文件192项通过，最终诊断专项2项再次通过；Bot 全量17文件196项通过，新增普通/头像巡检用例后刷新专项38项通过。12个变更源码/测试文件 Biome 与 git diff --check 通过。源码复核确认每请求回调在批次合并前执行、原状态写入/预算/退避保持、未新增 D1 调用、错误名及顶层/直接 cause 错误码固定允许列表。全仓类型检查正在收尾；远端 Linux CI 待 PR 触发，未生产部署或发送消息。


2026-12-05 最终本地检查：全仓 turbo typecheck 11/11任务通过，Web 362文件0错误/0警告（既有 keyCode 弃用提示1项）；最终 Telegram 108项、core诊断专项2项、Bot刷新专项38项通过。前述“类型检查正在收尾”由本段完成结果取代。


2026-12-05 已授权发布，#153/#154已合并；Web原先无持久日志，已补启用。前述未部署和全部配置保持仅为实施快照，最终部署、配置保护和真实日志读回见 [SOURCE-DIAGNOSTICS-RELEASE](SOURCE-DIAGNOSTICS-RELEASE.md)。
