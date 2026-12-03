# 节点 2：反馈 API、身份和验证码

核验日期：2026-12-02（Asia/Shanghai）。独立开发节点，依赖节点 1 PR #112。未生产迁移、创建资源/Secret、部署、合并、发送通知或实际调用生产 Siteverify。前台及管理员设置界面仍待节点 3/4。

## 路由与请求

| 路由 | 方法 | 行为 |
| --- | --- | --- |
| /api/reports/config | GET | 最小公开设置：enabled、turnstileEnabled、sitekey、action |
| /api/reports/session | POST | 空 JSON，签发/复用匿名 HttpOnly Cookie |
| /api/reports/ | POST | 网站签名会话反馈 |
| /api/app/reports | POST | Mini App initData 反馈 |

统一响应 no-store/nosniff，无 CORS 放行。POST 必须 HTTPS、同源 Origin、配置中的明确允许源、application/json；流式正文最多 8192 字节，Content-Length 不能绕过限制。GET 配置不设 Cookie、不返回配额/密钥/身份。路由由 ALL 处理错误方法；本节点无机器人直接写入反馈的旁路。

提交 schema 为节点 1 的 requestId/entryId/reason/note，另可携带最多 2048 字符 turnstileToken；未知 source/身份字段拒绝。成功 `{ok:true,id,duplicate}`；失败含 error，401 身份、403 来源/黑名单/验证码、409 幂等冲突或配置变化、429 限流或条目不可反馈、503 关闭/未配置/服务不可用、400 输入错误、405 方法、415 内容类型。客户端不得将所有非 200 当成验证码失败。

## 复用与设置

- 复用已有 DB/core、Telegram verifyInitData、黑名单、D1 settings 存储和 audit；新业务独立 entry_report 设置键，不改变 bot/site/payments、收录次数、搜索分析配置/配额或健康检查。
- `EntryReportSettings` 位于 shared；loadEntryReportSettings、saveEntryReportSettings 为 server-only core 操作，后者和现有 updateSettings 一样要求调用适配器先鉴权。本节点没有公开修改设置的 API，手动开关界面留节点 4。
- 缺失或损坏设置默认关闭，limits/attempts 均为 null，没有预设生产限额。开启前管理员必须显式配置报告限额、IP/全局请求预算、允许源、身份/会话密钥；启用验证码还需 sitekey/Secret。参数范围只是校验边界，测试值不是上线配置。
- 每次操作直接读 D1 主库，不使用进程/KV/CDN 设置缓存，无人为缓存传播等待；已开始的请求可能持旧快照，提交前复读设置，最终 INSERT SELECT 再用原始设置值作原子守卫。配置变化返回 409，客户端重新取配置并保留表单。并发更新后不得创建使用旧配额/验证码规则的报告。
- 仅改前端隐藏验证码无效。关闭验证码后服务端忽略旧表单中的过期 token，身份校验、限流及报告配额仍执行；关闭功能则拒绝新的提交。

## 身份与密钥

- 网站 session ID 为 crypto.getRandomValues 的 32 随机字节，独立 HMAC 签名并验证，精确 24 小时有效；Cookie 名 __Host-tgsearch_report，Secure/HttpOnly/SameSite=Strict、Path=/、无 Domain。重复签发请求复用尚未过期 Cookie，不滑动延长寿命；跨浏览器清 Cookie 不等于独立用户，IP/全局限额继续生效。
- Mini App 复用现有 verifyInitData；限制头长度、关键字段唯一、签名及有效期，检查黑名单；身份绝不来自 JSON 或 initDataUnsafe。网页路由不会因为附带 Telegram 头而成为 Mini App 身份。
- 直接使用 Cloudflare CF-Connecting-IP，拒绝 CF-Worker 代理路径，不信任 X-Forwarded-For。IPv6 规范化；仅当主地址属于 Cloudflare Pseudo IPv4 Class E 时使用有效 CF-Connecting-IPv6，避免任意备用头覆盖真实 IP。本应用必须保持直接 Cloudflare 部署边界；代理接入或伪 IPv4模式变更须再审。
- 新增 REPORT_IDENTITY_SECRET、REPORT_SESSION_SECRET、REPORT_TURNSTILE_SECRET 示例与生成类型，未创建真实 Secret；身份/会话 Secret 至少 32 字符且不同，应使用高熵随机值，不复用搜索分析密钥。
- 首次启用 POST 在 settings:entry_report_secret_binding 固定身份与会话 Secret 组合的 HMAC 标记；后续任一密钥变化均 503，不能静默轮换重置限额/幂等。没有提供在线轮换或删除标记功能；恢复原 Secret 可恢复服务。将来轮换须独立设计旧键兼容/数据迁移并获授权，不能直接删标记解锁。

## 防滥用与 Siteverify

- 新增 migration 0030：entry_report_attempts（仅哈希 IP/时间）与 entry_report_proofs（仅 token 哈希/时间）。原报告表和收录台账保留。
- 无效请求预算为固定分钟 `[floor(now/60000)*60000, 下一分钟)`，和有效报告的滑动 24 小时限额独立。一次原子 INSERT SELECT 同时守 IP/全局预算；session 签发和 submit 共用本功能预算，合法来源的坏 JSON/伪造身份/坏验证码也占次数。来源/内容类型可在读库前直接拒绝。配置 GET 不计此尝试台账，公开只读配置访问的边缘防护留发布操作单核验。
- 顺序：边界/设置 → 稳定密钥检查 → 请求预算 → 有界解析 → 身份/黑名单 → 幂等重试 → 发布状态/报告配额预检 → token 占用/Siteverify → 设置复读 → 节点 1 原子写入。预检只节约外部请求，不能替代写入守卫。
- 启用后必须服务端 POST 官方 Siteverify，校验 success、action=entry_report、hostname=当前允许源主机名；远端调用有 5 秒 AbortSignal。网络异常/超时/非预期结果不放行，前端需刷新验证码后重试。
- 验证码 token 在调用供应商前以哈希原子占用；多个身份/实例并发重用最多一个进入 Siteverify。失败或超时也不释放 token，防止不确定请求重复使用。已成功反馈的同身份相同幂等请求可返回旧结果，不再要求已花掉的 token，也不产生新报告/通知；冲突内容返回 409。
- 验证开关的真实 Telegram iOS/Android/Desktop、生产域名/网络/CSP和供应商成功验证尚未做；mock/Miniflare 测试不能当成真实客户端验收。

## 资源与运维边界

- 使用现有 tgbox-web 和 D1，无新 Worker、Container、DO、KV 或队列。静态资产路由和 wrangler 配置保持，只有新 /api 路由执行逻辑，页面加载不主动发新请求。
- 静态 SQL 预算（非生产计费测量）：Mini App 新报告无验证码约 10 条 SQL，有验证码约 11 条及一次外部请求；网站少一次黑名单读；失败可能额外复读。首次密钥标记/subject 各可能新增一行，正常有效报告另有尝试行、报告行及可选 proof 行。配置 GET 一条读，session 四条 SQL；Secret 检查 batch 含两条。没有据此承诺 CPU 毫秒数或 D1 实际 rows_read。
- pruneEntryReportRequests 每次最多删除 100 条早于 2 分钟的尝试记录、100 条早于 10 分钟的 proof；未接调度，和节点 1 的 30 天报告清理一起留节点 5/6，不能宣称已自动按期清除。有效 token 供应商生命周期 5 分钟，清理窗口保留余量。
- 部署须先应用 0029/0030、配置资源和允许源，再关闭态部署相关 Worker；创建 Turnstile widget/Secrets、正式配额和开启仍需单独授权。回滚优先关功能，保留表/Secret 标记，回退兼容代码，不破坏性降库。

## 验证入口

`apps/web/test/entry-report.integration.ts` 为真实 D1 仿真及模拟 Siteverify，包含会话、来源、签名、坏正文、限额、验证开关/失败、并发重用和配置竞争；`packages/db/src/entry-report-requests-migration.test.ts` 验证 0030 升级。现有 Web app-api、core 和 db 回归结果及 Linux CI 以 STATE 为准。

参考：[Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)、[Cloudflare 请求头](https://developers.cloudflare.com/fundamentals/reference/http-headers/)、[D1 主库与读副本](https://developers.cloudflare.com/d1/best-practices/read-replication/)。2026-12-02 已核对；实施/发布时再查易变规则。

2026-12-02 节点3补充可选 expectedUsername：前台始终发送，预检、原子插入和幂等重试核对条目用户名，避免旧静态ID指向其他资源；未传的旧内部请求保持兼容。完整数据衔接与QA见 [UI](UI.md)。
