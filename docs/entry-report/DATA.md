# 节点 1：反馈数据与防滥用契约

核验日期：2026-12-02，Asia/Shanghai。仅开发；没有生产 migration、资源配置、部署或通知。依赖计划 PR #111，后续 API/验证码、UI 和管理员鉴权均未接入。

## 数据及稳定身份

- migration `0029_entry_reports.sql` 新建 `entry_reports`、`entry_report_subjects`，不改已有设置或资源可见性。序号行动前按最新 main 再核对。
- `entry_reports.id` 为 UUID；requestId 为调用方生成的 UUID，和哈希身份组成幂等键。相同身份相同 requestId/内容重试返回原 ID，不再计数；相同键不同内容拒绝。
- `entry_id` 记录原整数 ID；报告附 username/title/kind 快照。活跃条目通过 subject UUID 关联，改名不变；删除时仅 subject 映射级联删除，报告保留。SQLite 复用整数 ID 后会得到新 UUID，不继承旧统计或同条目限制。
- 原因只接受 unreachable/gone/changed/other；说明 trim 后最多 500 UTF-16 单元，作为纯文本存储，前台不得以 HTML 渲染。没有 URL 抓取或外部网络调用。
- 状态 pending → resolved/dismissed，原子 CAS 只能首次处理；handled_by/handled_at/resolution 保留处理证据，不开放重置接口。底层仓储不负责管理员身份验证；节点 4 的适配器必须先鉴权，不得直接公开 finishEntryReport。
- `entryReportStats` 聚合当前实例的状态、报告数和最近时间。次数不等于独立人数；本节点无公开统计接口、分页后台或通知。

## 身份及隐私

- `submitEntryReport` 的 principal 是服务端内部参数，不属于客户端请求 schema。Telegram userId 须经服务端 initData 验证；匿名 sessionId 须由服务端生成、签名并校验。节点 1 仅校验结构，签发/认证由节点 2 实现，不代表已经具备网站匿名认证。
- identity key = HMAC-SHA256(secret, namespace:value)，Telegram/匿名/IP 使用不同 namespace。原始 userId 仅瞬时用于现有 user blacklist 查询，不落报告表；不存 IP 原文、sessionId 原文、initData、token 或 Secret。
- trustedIp 必须由部署适配器读取可信 Cloudflare 连接元数据并规范化，不能信任请求正文、任意转发头或未验证来源；本服务不解析代理链。anonymous session 使用至少 32 字符服务端随机值；用户可清 Cookie，故叠加 IP 和全局限额。
- identitySecret 至少 32 字符，需稳定且使用高熵随机值；存为 Secret，不能用客户端公开 sitekey。此节点不创建 Secret。若旋转会改变身份/幂等域，节点 2 必须选择兼容方案，不能静默轮换绕开 24 小时限额。
- 保留策略目标为所有报告（含 pending/处理结论及哈希）30 天。`pruneEntryReports` 单次最多删除 100 条早于 30 天记录；本节点没有调度，不能宣称数据已自动按期删除。节点 5/6 须接入有界调度及积压监测，持续积压时不可作严格 30 天承诺；本策略待发布前确认。

## 限额及原子性

- policy 为显式、独立参数，无生产默认值、不持久化；enabled=false 拒绝。候选 5/60 秒等只用作测试，不修改收录设置，也不代表已确认生产初值。
- 统一使用服务端 ctx.now() 毫秒时钟，所有 daily 定义为滑动 24 小时 `(now-86400000, now]`，不是自然日。恰好 24 小时到期允许再次报告。
- 同身份同 subject 24 小时一次；身份冷却、Telegram/匿名独立日上限、IP 日上限、全局日上限共同生效。有效报告才占这些次数；验证前的无效请求限流留在节点 2，不能只依赖此有效记录台账防攻击。
- D1 batch 在同一事务中懒创建 subject 映射并执行 INSERT SELECT；条目 approved、blacklist、幂等、去重、冷却和配额均在写入 SQL 中重新判断。并发不能依赖先查再写。
- 成功路径 1 batch / 2 SQL，无外部请求；未插入时额外 1 SQL 查幂等。首个条目映射可能增加 1 行写；重复/超限不新增报告。查询使用身份/subject/时间、IP/时间、全局时间索引；计数子查询 LIMIT 限定为配置上限，不全表读报告正文。没有以 D1 生产 rows_read 实测验证账单成本。
- 拒绝统一 unavailable_or_limited，避免通过细分接口探测条目或黑名单；API 后续根据需要增加安全的提示，不得放宽守卫。已封禁用户也不能借幂等重试拿到成功结果。
- 自动下线、巡检、通知、构建和 AI 不在此服务中调用。功能尚无任何路由入口，部署本节点代码不能自动开启反馈。

## 验证与回滚

专项测试入口：`packages/core/test/entry-reports.test.ts`；旧库升级：`packages/db/src/entry-reports-migration.test.ts`。真实 D1 仿真测试验证并发、幂等冲突、各级限额、到期边界、匿名身份、黑名单、删除/ID 复用、处理冲突、保留清理与 EXPLAIN 索引。

新库由测试 setup 顺序应用全部 migration；旧库测试移除新表模拟 0028，插入已有数据后单独应用 0029，确认既有数据保持。此结果不等于生产迁移已执行。

回滚代码可恢复前版本，因为没有路由接入且 migration 仅新增独立表；生产如已迁移也保留表，不破坏性降库。实际测试/CI结果以 STATE 为准。
