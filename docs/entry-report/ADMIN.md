# 节点4：后台与管理员闭环

核验日期：2026-12-02（Asia/Shanghai）。工作树 C:/Users/123/tgbox-entry-report-admin，分支 codex/entry-report-admin，基于节点3文档头a5b2a98；独立草稿PR依赖#114。本文是开发验收记录，生产未变更。

## 管理入口

- 后台导航新增“失效反馈” `/entry-reports`，沿用认证外壳、Button/Card/Input/Textarea/Switch、颜色和布局。待处理数字使用现有警示色，窄屏表格在命名区域内滚动，保留表头、条目列和键盘滚动。
- 待处理/已解决/已忽略按条目subject UUID合并，显示保留期内累计次数、待处理数、网页/Mini App来源、最近时间、处理数量。累计是报告次数，不代表独立人数或失效事实。各页25组；详情每页25条，原因、原文说明、处理人/时间/说明可查。React以普通文本显示用户说明。
- 游标使用单调序号；新增报告会使条目移到前页，实时队列分页不是事务快照，需要刷新查看新增内容。已经删除的条目保留反馈快照，不归到复用整数ID的新条目。
- 处理操作仅将pending原子转换为resolved/dismissed，不改entries、健康状态、AI、黑名单，不触发构建。以打开条目时的序号为上界，每次最多100条；之后到达的报告不被误关，超过100条的剩余报告刷新后继续处理。重复处理同一记录不会覆盖处理人和结论。

## 配置、权限和密钥

- “功能设置”分别管理允许反馈、Turnstile开关、公开sitekey、精确HTTPS来源、反馈滚动24小时限额/冷却、固定分钟请求限额。初始关闭且限额空白，未填完整不允许开启；不复制收录/搜索配额，不自动增加额度。
- 关闭验证码仍保留所有限流；关闭反馈不删除已有记录，后台仍能复核，已有通知队列仍可排空。
- 五个新增server function均使用adminMiddleware；普通Telegram签名、伪造管理员签名、伪造Access头、无凭据不能读写。两项写操作另要求同源Origin和JSON，认证先于业务操作。新增函数用当前validator API，不改其他模块的既有弃用接口。
- 客户端保存带SHA256版本，服务端读回比对后使用expectedRaw作SQL守卫，原始存储串不返回浏览器，异常历史JSON也不会原样泄漏；旧页面不能覆盖其他管理员的新设置。D1 batch将配置和审计一同提交。报告状态转换由0031触发器同事务写entry_report.handle审计。审计失败时业务变更回滚。
- 管理Worker的REPORT_IDENTITY_SECRET、REPORT_SESSION_SECRET、REPORT_TURNSTILE_SECRET只用于服务端就绪校验；部署时须与Web保持一致。客户端只收到公开配置及就绪布尔值，不收到密钥、身份/IP哈希或报告requestId。管理端就绪不等于Web/供应商已实测；Web仍校验自身密钥配对标记和实际Siteverify结果。

## 通知及重试边界

- 复用bot settings的reviewMode/reviewChatId/extraAdminIds与env管理员接收通道；独立entry_report_notices表和`er:r:<UUID>` / `er:d:<UUID>`命名空间，不复用收录或健康检查的状态、阈值和处理动作。
- 已保存报告本身是持久队列；Web保存过程中不发送消息，通知失败不影响已成功反馈，也不让用户重复提交。Bot现有5分钟cron在剩余预算足够时调度，每次最多2个接收人，私人副本轮换避免后续管理员饥饿。
- 单次上界9个子请求：settings 1 + 最多2份×(原子claim 1 + 汇总1 + Telegram1 + ack1)。不足9不执行；异常按全额9计入预算，refresh获得扣除后的额度，和现有健康通知共用45的预留边界。此处是调用数上界，不是CPU/SQL扫描行数或线上容量结论。
- 每条目每接收人一份合并通知，成功后1小时冷却。只有新报告才再次通知；明确429拒绝按retry_after且至少1分钟重试，最多3次。其他明确拒绝标failed；网络结果不明标uncertain，不自动重发。429后停止当前tick后续发送。
- 外部Telegram发送与D1确认不能组成事务，不承诺跨系统exactly-once。崩溃在发送前或发送后确认前留下sending，后台标“发送中或中断，请核查”；宁可人工查看，不冒重复发送风险。管理员处理完旧批次后，新报告可在冷却后形成新事件；不通过删除通知记录强行重发。
- 回调实时验证管理员身份、原始接收chat、当前token、已发送状态和7天有效期；旧/转发副本、替换token和重复按钮安全失败。数据库转换先于回答/编辑Telegram消息，回答失败不会回滚或重做已处理记录。按钮一次最多100条，剩余到后台查看。
- 通知汇总是当前保留数据，按钮作用范围固定于claim时序号；claim后新增报告仍需后续处理。调度与管理员同时操作时可能出现已处理条目的过时通知，点击只会提示已处理。

## 本地验证与证据

- 本地core25、Bot21、Admin20、API31、全仓串行类型11/11、Admin本地生产构建、修改代码21文件Biome和lint通过（3条既有警告）。实现及文档头f38427b的[Linux全仓CI46887301705](https://github.com/forfreek/tgbox/actions/runs/46887301705)全部通过，覆盖完整测试和脚本检查；后续文档提交CI另核验。源码审查覆盖权限、DTO、原子处理/审计、序号边界、通知并发/重试、cron预算、配置冲突和旧Worker兼容。
- Edge/Playwright真实Admin+D1流程6组通过：页面标题/真实渲染/无覆盖层；汇总与详情25+2分页及HTML文本化；27条处理/重复无操作/审计展示；两个开关重新加载持久化及关闭验证码限额不变；响应无密钥；390/320px页面无溢出及可键盘滚动。console/pageerror为空。
- 独立8796实例在启动时关闭开发登录绕过：6个实际server functions（会话及新增5项）×4类无权身份均401；合法管理员GET成功，两项写操作缺Origin/跨源/null均403。没有借用开发绕过冒充权限验收。
- Browser插件不在会话中，按frontend-testing-debugging使用项目Playwright及已安装Edge，无新增浏览器依赖。截图已实际查看，桌面/移动与既有后台风格一致；移动表格有意保留横向滚动，固定底栏沿用原外壳。供应商widget、Telegram真机和真实管理员消息仍未验证。
- 证据目录：`C:/Users/123/AppData/Local/Temp/tgbox-entry-report-admin-qa`，含reports-desktop.png、reports-mobile.png、settings-mobile.png、result.json、auth-result.json。requests.json是隔离fixture的请求，不含生产凭据；未加入仓库。
- 重现：`node apps/admin/test/prepare-entry-report-smoke.cjs`准备独立本地全迁移fixture；在apps/admin分别运行`pnpm exec vite --config node_modules/.cache/report-admin.vite.config.ts`（8795）及auth版本配置（8796）；设置TGBOX_E2E_BROWSER_CHANNEL=msedge后运行entry-report-smoke.cjs和entry-report-auth-smoke.cjs。所有DB ID为全零测试ID且remoteBindings=false。
- 开发期发现D1 meta.changes包含审计触发器写入，处理数量改用RETURNING行数；首轮两个计数断言失败已修复。测试fixture曾混入上一用例审计，补隔离清理。权限fixture不能靠修改node_modules内配置期待自动重启，改用关闭绕过的新实例；RPC回放须先转换客户端模块注册开发ID。保留这些失败及原因，不写成生产缺陷。
- Windows全仓check既有CRLF差异保持，不批量格式化；用修改文件Biome、lint、串行类型/专项和Linux完整CI。Vite对其他既有inputValidator及全局CSRF配置仍有提示，本节点两项新写操作已单独落实来源校验，未声称整改全后台。

## 迁移、回滚和后续

- 新增0031_entry_report_admin.sql：单调AUTOINCREMENT事件表及插入触发器、报告处理审计触发器、通知状态表。回填既有报告顺序为created_at,rowid。依赖0029/0030；旧Web仍可写报告，触发器自动补事件，旧finishEntryReport也自动留下审计。
- 本节点仅执行隔离本地迁移。生产合并、备份、应用迁移、Secret/widget/CSP、部署顺序和真机验收仍属节点5准备/节点6单独授权；默认关闭不变。
- 节点5必须测量SQL实际rows_read/rows_written与CPU、补报告/事件/通知台账的有界清理调度和保留闭环、复核总cron吞吐。LIMIT只限制返回/处理条数，不证明汇总或候选扫描有界。当前不提供线上P95或最大访问量承诺，也不新增Containers/Queue/Worker。
- 回滚优先关闭反馈入口并暂停新增通知接入/回退Bot兼容版本，保留报告与审计；不做破坏性降库，不重置身份绑定或配额。未处理通知在回退Bot期间保留在报告数据中。

参考：[D1 batch事务](https://developers.cloudflare.com/d1/worker-api/d1-database/#batch)、[Telegram ResponseParameters](https://core.telegram.org/bots/api#responseparameters)。两项官方页面于本节点核验；模糊发送不重试是本项目选择，不是Telegram提供了幂等sendMessage保证。
