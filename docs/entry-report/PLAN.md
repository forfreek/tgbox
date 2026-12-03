# 内容失效反馈实施计划

日期：2026-12-02（Asia/Shanghai）。本节点仅计划；功能、参数和资源均未上线。恢复先读 [STATE](STATE.md)，决策见 [MEMORY](MEMORY.md)。

## 目标与边界

- 网站三语言详情页、移动布局及 Telegram Mini App 增加“报告失效”入口，沿用现有组件、字体、图标、间距、圆角和交互；入口用柔和警示色并保留文字/可访问名称。
- 提交包含条目、固定原因（无法打开、不存在、指向其他内容、其他）、可选短说明；自动带入条目，不要求用户重复粘贴链接。
- Turnstile 提供后台手动开关。关闭仅跳过人机验证，不关闭身份验证、黑名单、限流、去重和有效性校验；开启时由服务端强制验证。
- 反馈只进入核查队列，不按次数自动隐藏、删除、恢复条目，不自动触发巡检、AI 推理或全站构建。与现有健康异常通知分别记录，允许管理员关联查看。
- 当前不新增 Worker、Containers、Durable Objects 或队列。优先复用 Web/Bot/Admin、D1、共享 core 和通知接收通道。后续是否加队列由测量决定。
- 本次授权只交付计划和记录；各实施节点等待后续指示。合并、生产 migration、Turnstile widget/Secret 创建配置、部署和真实消息发送单独按明确授权执行。

## 运行职责与复用

| 层 | 职责 | 复用边界 |
| --- | --- | --- |
| tgbox-web | 网站/Mini App 配置读取、反馈 API、Siteverify | 复用 app-auth、请求校验、D1/core 上下文；网站匿名入口独立身份策略 |
| tgbox-bot | 管理员通知/处理回调、反馈引导 | 复用接收人及 Telegram 发送基础；不复用收录审批 callback 和状态变更 |
| tgbox-admin | 开关、限额、反馈列表、处理与审计 | 复用管理员认证、设置组件和存储；报告权限不授予普通用户 |
| packages/core/db/shared | 反馈契约、原子限额/去重、状态机 | 独立反馈表/设置命名空间，不占用收录次数，不直接改变资源可见性 |

源码入口：`apps/web/src/views/DetailPage.astro`、`apps/web/src/components/app/entry-card.tsx`、`apps/web/src/lib/app-auth.ts`、`apps/web/src/pages/api/app/submit.ts`、`packages/core/src/submissions.ts`、`packages/core/src/review-notify.ts`、`apps/bot/src/bot/support.ts`、`packages/shared/src/settings.ts`、`apps/admin/src/features/settings/`。实施前在最新基线重新核验。

## 节点与验收

每个节点独立 PR；依赖节点堆叠并按序合并。每次提交或追加修改同步本专题 STATE/MEMORY，范围或验收变化同步本计划。各节点先核对目标工作树差异和生产事实，不搬运原入口用户未提交修改。

### 0：计划记录（本节点）

- 建立 PLAN、STATE、MEMORY、CAPACITY 和总索引；保留只读负载评估证据及限制。
- 验收：本地文档相对链接有效、diff 无空白错误；独立草稿 PR，原入口补恢复路径；不改运行时代码和生产配置。

### 1：契约、D1 与防滥用服务

- 定义独立 report ID、稳定条目 ID、原因、受限说明、来源、身份键、提交时间及 `pending/resolved/dismissed` 状态。处理结论记录操作者、时间、原因；条目改名/删除后保留提交时快照。
- 建立独立 migration、索引、报告统计及共享服务。已发布条目才可反馈；禁止任意 URL 抓取，说明按纯文本展示并限制长度。
- 原子执行去重、配额和写入；客户端重试/并发只产生一次有效报告。报告数不等于独立人数，同条目活跃报告合并呈现。
- Telegram 身份取服务端验证后的 initData。匿名网页采用服务端签发会话及 IP 辅助限流，不能把匿名会话数宣称为人数；IP 不作唯一身份，避免共享网络误伤。敏感标识哈希/保留周期在本节点契约中明确，原始 initData/验证码 token/Secret 不入日志。
- 候选值：Telegram 用户每日 5 条、60 秒冷却、同身份同条目 24 小时一次；匿名另设会话/IP 和总量限制。以上是建议，未确认、未写入配置；上线前明确时区/窗口、上下限和实际初始值，不修改收录限额。
- 验收： migration 新库/旧库、并发提交与配额竞态、重复/不存在/不公开条目、已封禁身份、状态转换、索引查询及基本读写预算测试；源码审查和类型检查。

### 2：Web/Mini App API 与 Turnstile 开关

- 增加最小公开配置（开关、sitekey 等公开字段）和反馈 API；设置存取复用现有机制。管理端设置开关的数据契约先完成，具体界面在节点 4 交付。
- 初始反馈功能关闭，验证码初始关闭；配置完成及上线授权后再按确认值开启。验证码开启但 Secret/sitekey 不齐时禁止保存开启配置或拒绝反馈，不自动降级放行。
- 服务端每次提交按生效设置判定；旧面板、旧缓存不能绕过开启状态。定义配置缓存失效及跨 Worker 最大传播时间，关闭后也不得被前端旧状态阻挡。
- 开启时调用 Siteverify，检查 success、预期 hostname/action；Secret 仅放 Worker Secret。token 过期可刷新，验证失败可重试。服务端配额/幂等独立于 token，不能把供应商 token 去重当业务幂等。
- 轻量请求/来源/体积检查和限流在外部验证前执行，成功验证后再原子提交；明确无效尝试计数与有效报告次数分别管理，防止并发穿透和验证接口滥用。禁止任意跨站提交；校验网站 Origin，Mini App 采用已验证身份。
- 机器人聊天没有内嵌验证码：如提供机器人入口，打开同一反馈表单；不能通过直接聊天路径绕过强制验证。
- 验收：开/关、设置切换时已打开表单、缺配置、无/伪造/过期 token、错误 action/hostname、匿名伪造 Telegram 身份、跨站/并发/重试、Siteverify 超时及供应商失败； mock 不替代生产真机验证。

### 3：网站、移动与 Mini App 入口

- 桌面详情卡片底部打开链接行右侧加图标+“报告失效”；移动不足宽时独立下一行，不影响直达、分享、复制与二维码。
- Mini App 紧凑卡片使用小旗操作；列表/详情共享反馈表单与服务接口，避免嵌套点击或意外打开 Telegram。
- 弹层自动带条目信息，原因单选、说明选填，Turnstile 放提交按钮前，面板打开后才加载。验证码本体采用供应商主题能力，不改写其内部样式。
- 复用现有弹层/按钮/设计 token，简繁英文案完整；支持键盘、焦点管理、屏幕阅读、深浅主题和窄屏。错误不丢表单，成功不诱导再次提交。
- 验证码不可用提供重试及机器人引导；引导不能无验证直通反馈写入。外部浏览器回退不能假设仍持有 Mini App initData，按网站身份策略处理。
- 验收：桌面和移动三语言、暗/亮主题、开关变化、原因/说明校验、成功/重复/限额/网络失败；浏览器交互测试及代码测试。Telegram iOS/Android/Desktop 真机 Turnstile 成功验证单独记录，无法实测的客户端注明未验证，不以自动化通过代替。

### 4：后台与管理员闭环

2026-12-02用户授权开始节点4，独立工作树C:/Users/123/tgbox-entry-report-admin，base为#114。开发契约、源码审查及验收见[ADMIN](ADMIN.md)、[STATE](STATE.md)。通知接入现有5分钟cron但独立预算/业务状态，单次最多2接收人/9子请求；配置用公开版本及SQL原值守卫，处理固定水位最多100条并原子审计。外部发送模糊结果不自动重发，不承诺跨系统exactly-once。清理、实测性能及生产操作仍留节点5/6。

- 后台“失效反馈”配置功能开关、人机验证开关、独立限额；敏感配置不回传客户端，不允许普通 Mini App 用户修改。
- 反馈分页列表展示累计报告、来源、最近时间和处理状态；管理员标记已解决/忽略并审计，默认不修改条目状态。
- 复用管理员接收通道，报告新回调命名空间，鉴权和原子状态转换；同条目通知合并、冷却，有界重试。报告保存成功后通知失败不回滚、不要求用户重复提交；避免复用健康检查业务的阈值和动作。
- 验收：后台/机器人权限、重复及过期按钮、并发处理、通知失败与重试不重复发送、分页、开关持久化和审计；基础回归及源码审查。

### 5：集成、性能与发布准备

2026-12-03用户授权进入节点5，独立工作树C:/Users/123/tgbox-entry-report-verification，base=#115。新增清理调度、0032/0033及事务汇总、隔离容量回归；结果与限制见[PERFORMANCE](PERFORMANCE.md)，发布/回滚/未放行门槛见[RELEASE](RELEASE.md)。线上CPU与真实客户端等门槛保留，不把开发验收写成生产放行。

2026-12-02节点4开发验收已完成：独立草稿[PR #115](https://github.com/forfreek/tgbox/pull/115)，实现/文档头f38427b的Linux全仓CI46887301705通过。本地core25/Bot21/Admin20/API31、类型11/11、Admin构建、Edge六组及无绕过鉴权验证通过，证据见ADMIN/STATE。节点5等待用户后续指示；节点6仍须单独授权。

- 运行相关 db/core/shared/Web/Bot/Admin 测试、类型检查、lint、构建和 Linux CI；对状态机、身份、并发限额和开关做交叉审查。
- 测量普通页面是否仍由静态层分发，新增配置请求量、每次报告 SQL/读写行数、CPU P50/P95/P99、端到端延迟、失败率及通知量；限额前置与合并通知须有证据。
- 使用隔离测试库、模拟 Siteverify/Telegram 做普通与恶意流量样本；不得未经授权压测生产、发送真实通知或大量调用真实验证码服务。与 CAPACITY 历史指标分开记录，不承诺未经压测的最大并发。
- 编写发布操作单：实际 migration 序号、备份/恢复、Secret/widget/允许域名、CSP、版本兼容、关闭态部署顺序、生产冒烟和回滚。任一缺失门槛不得写为已验收。

### 6：生产发布（单独授权节点）

- 按已审操作单确认套餐/域名/资源、应用 migration，配置 Turnstile、部署相关 Worker，全部先保持功能关闭，再进行获授权的真机/真实消息冒烟。
- 开启功能与验证码采用确认后的值；观察报告率、重复率、验证失败率、CPU、D1、通知和异常，记录时间及读回。
- 回滚优先关闭反馈功能，保留数据；必要时回退兼容 Worker。关闭验证码不是停止功能的替代品；不删除记录或自行调高限额，不用破坏性降库回滚。
- 独立发布记录 PR，更新入口/STATE/MEMORY；不把开发完成或部署成功当作真机、开关和反馈闭环验收成功。

## 官方参考

2026-12-03验证码ready修补#124已合并部署，修补及main CI、Web部署成功；线上新资产.ready调用0且配置保持，见[TURNSTILE-READY-RELEASE](TURNSTILE-READY-RELEASE.md)。真实供应商/Telegram点验仍保留；此次未修改用户开关、密钥、额度或创建资源。

2026-12-03新增验证码弹窗修补节点：独立tgbox-report-turnstile-ready，base=main cd1c108。修正async脚本与ready冲突，并用严格provider模拟和加载器回归验证；见[TURNSTILE-READY](TURNSTILE-READY.md)。验收包括修补前复现、单测、Web类型/E2E及修补SHA CI；真实供应商/三端与生产发布单独核验，不修改用户已开启的设置和限额。

2026-12-03节点6关闭态发布已获“执行”明确授权并完成：刷新备份校验、主库0029—0033、依赖PR合并、Web/Admin/Bot部署及关闭态HTTP验证，见[RELEASE-DISABLED](RELEASE-DISABLED.md)。反馈和验证码保持关闭，配额/Secret/widget未自行配置；开启及真实消息/验证码/三端/CPU负载验收不属于本轮完成项。后台当前Access302需后续核对Telegram兼容性，未擅改保护。

2026-12-03备份后的本地迁移节点完成：独立tgbox-entry-report-rehearsal，依赖#121。在真实备份两副本上演练0029—0033，旧数据/结构、0及3条反馈回填、事件/审计/汇总/删除级联、回滚和完整性均通过，见[MIGRATION-REHEARSAL](MIGRATION-REHEARSAL.md)。只验证本地兼容性，不代替生产D1/高峰验证或节点6授权；下一项为关闭态发布授权及操作核对。

2026-12-03新增独立备份节点：用户已授权补齐。主D1完整导出、恢复书签、SHA256、两次本地恢复及完整性/外键/FTS/结构核对完成，证据和限制见[BACKUP](BACKUP.md)。SQL/SQLite保留仓库外，文档单独堆叠PR依赖#120。尚无异地副本或隔离D1恢复演练；此快照为09:04时间点，真正迁移前须刷新，不代替节点6发布授权。

- [Turnstile WebView](https://developers.cloudflare.com/turnstile/get-started/mobile-implementation/)
- [Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- [Telegram initData](https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app)
- [Workers 静态资产](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)

实施前重新查当前官方规范及所用技能；本计划不等于创建任何 Cloudflare 资源的授权。

## 2026-12-02 节点 1 实施记录

最新实施入口 C:/Users/123/tgbox-entry-report-data/docs/entry-report/STATE.md；节点 0 文档仍属计划分支历史边界。节点 1 契约/实现与限制见 [DATA](DATA.md)。daily 选用滑动 24 小时；subject UUID 防止整数 ID 删除复用；保留目标 30 天、清理单次 100 条但调度留至后续集成。初始限额、Secret 及生产开关未设置。节点 2—6 仍待后续指示，未据本节点授权推进。
节点1开发验收已完成：core178/db114、最终专项17、类型11/11及Linux全仓CI46861478341通过。独立草稿PR #112依赖#111，下一步节点2等待指示。

## 2026-12-02 节点2实施记录

用户已授权继续节点2。最新工作树 C:/Users/123/tgbox-entry-report-api，契约见 [API](API.md)，状态见 [STATE](STATE.md)。独立设置与默认关闭、匿名会话/Mini App身份、API与验证码切换、原子请求预算及设置竞争守卫已开发；新增0030请求/proof台账。管理员开关界面按原计划留节点4，不将后端存取完成称为界面完成。节点3—6尚未获本轮推进授权。当前是后端模拟验证，不冒充真机或生产验证。
节点2开发验收完成：实现头9292f2b的Linux全仓CI46867558312全部通过（https://github.com/forfreek/tgbox/actions/runs/46867558312），草稿PR #113依赖#112/#111。下一步节点3等待指示，当前无前台或后台开关界面，生产保持。

## 2026-12-02 节点3实施记录

用户授权继续节点3；当前工作树 C:/Users/123/tgbox-entry-report-ui，分支codex/entry-report-ui，依赖#113。三语详情及Mini App列表/搜索入口、共用表单和按需验证码已开发，截图/行为/验收见 [UI](UI.md)。必要衔接：公开快照新增可选reportEntryId，经静态JSON及Pagefind传递；API新增可选expectedUsername并原子检查，避免ID复用导致误报，无新增migration。旧快照兼容，缺ID时提供详情/机器人帮助。发现原有英文320px顶部操作组溢出，仅增加换行。节点4—6仍等待指示，不接后台界面或生产发布。
节点3开发验收完成：Edge最终15项、客户端3/API31/core反馈17/snapshot56、全仓类型11/11及Linux全仓CI46877659792 attempt2通过。首轮岛数量约束失败已通过按交互加载修补；随后快照既有5秒超时保持配置复跑通过，详细记录见STATE/UI。下一步节点4后台/管理员闭环等待指示，未生产部署。

2026-12-03节点5代码及本地发布准备交付草稿PR #118；完整本地回归结果见STATE。Linux全仓验收受GitHub同期故障影响尚无run，CPU及真实客户端等生产门槛仍未通过；不得自动进入节点6。

2026-12-03节点5追加CI稳定性修补与历史失败分类，见[CI](CI.md)。恢复后必须验证修补SHA的Linux全仓及实际耗时，不以取消检查或扩大超时作为验收。

2026-12-03节点5实现及CI修补6135b44已通过Linux全仓CI46931322084（约3分51秒）。此前无run门禁已解除；接下来审查依赖PR及准备关闭态发布，不把Linux通过当作真实CPU/客户端/积压验收。生产操作仍需明确授权。

2026-12-03独立文档节点审查依赖与关闭态发布顺序，工作树tgbox-entry-report-preflight；见[PREFLIGHT](PREFLIGHT.md)。合并会自动部署Web，不能在无生产影响授权时执行；前置CI/merge-tree不替代合并后整体验证。

2026-12-03开始独立隔离集成验证节点，base=#119，本地整合main7504dda；见[INTEGRATION](INTEGRATION.md)。全仓、构建契约、E2E及Linux CI完成后记录，不把本地git merge等同于生产main合并。

2026-12-03集成节点#120本地验证完成，具体包数与初轮失败/修补见STATE和INTEGRATION。Linux集成CI仍无run，前置#118不替代；生产操作门槛保持。

2026-12-03#120集成0f0e982的Linux全仓CI47006467627成功，约3分55秒，覆盖check/全仓测试/脚本检查。集成验证完成，后续仅补文档；生产及真实客户端等验收仍按PREFLIGHT/RELEASE授权执行。
