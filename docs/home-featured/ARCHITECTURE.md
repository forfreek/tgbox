# 首页精选架构决策

2026-12-10，设计节点，尚未实现。关联 [计划](PLAN.md) 与 [状态](STATE.md)。

2026-12-10 节点 3b 补充：公开包增加 deploymentId，消费端必须传入静态首页自身的构建 ID 校验，禁止用包内 ID 自证。实际后端范围、一致性限制和节点 4/7 接入门槛见 [PUBLICATION](PUBLICATION.md)；以下仍保留早期设计边界。

2026-12-10 节点 3a 修正：`@tgbox/hant` 是构建专用，不能在 Admin 发布计算导入。下文原复用设想以 [SELECTION](SELECTION.md) 为准：构建预计算三语卡片，成功部署后写入 D1 发布清单展示字段，Admin 仅消费；尚未实现此数据接入。

## 已核对现状

- `apps/web/astro.config.ts` 使用 `output: static`、Cloudflare Adapter、Node prerender，保留现有三语静态页面与繁体构建转换。
- `apps/web/wrangler.jsonc` 的入口是 `@astrojs/cloudflare/entrypoints/server`；`assets.run_worker_first` 当前只有 `/api/*` 与 `/r/*`。现有 PUBLIC_CACHE 同时绑定 Web/Admin，不能创建新 Namespace。
- 锁文件目录约定版本：Adapter 14.3.1、Wrangler 4.132.0。另核对原目录已安装的 Adapter 14.3.1 源码/exports，其入口导出存在；实现节点仍需本工作树按锁文件安装并检查真实生成产物，不能借用旧产物证明路由有效。
- `apps/admin/src/worker.ts` 的 Cron 处理受 SEARCH_CRON、SEARCH_JOBS_ENABLED 等条件保护；精选调度必须独立判断，不能被热门搜索开关或提前 return 阻断。
- `packages/db/src/schema.ts` 实有 entries.lang/status/liveness/verified 与 entry_health；lang 是可空字符串，不代表完整的机器人界面语言证据，也不保证区分简繁。
- `HomePage.astro` 当前 HomeHero 紧接 HomePromos；模块插入两者之间。详情页路径为 `/detail/[username]` 及语言前缀，复用 `src/i18n/locale.ts`。
- `scripts/build-site.ts` 从 D1/R2 构建快照；`.github/workflows/build-deploy.yml` 在构建后部署 Web，再 smoke-check、清 dirty。当前检查的入口没有精选资源的成功部署详情清单机制，需要新增，不能用 approved 或 dirty 清除推断详情页已上线。

## 数据与请求边界

D1 主库是配置、规则、发布状态与已部署详情清单的唯一权威源。复用 shared/core/db 模块，不建新独立服务。KV 仅保存已经验证的公开推荐包。

第一版选用一个有界聚合 key `home:discover:v1`，包含三语完整列表及共同的 schemaVersion/configVersion/generation、enabled、authorityCheckedAt、validUntil、generatedAt、nextRotationAt 和安全范围内公开展示参数。一次写入避免三语逐 key 部分成功；每请求只读取此 key 一次并选当前语言。数据量设硬上限，非法或过大整体拒绝；不含管理员、内部规则说明、令牌或私人字段。Schema 与配置语义版本分别校验；配置修订号只证明包内一致性，不声称单次 KV 读取能知道 D1 的最新修订号。

Web 自定义 Worker 入口优先处理三个规范首页，从 ASSETS 获取静态 HTML，读取/校验 KV，使用原生 HTMLRewriter 仅替换专属容器。其余请求交还现有 Astro 处理器或 Static Assets。修改 Wrangler 源配置并检查 `dist/server/wrangler.json` 与 `.wrangler/deploy/config.json`；不编辑生成文件，不使用已在新版 Adapter 移除的 workerEntryPoint 配置。具体 import/handler 签名以安装版本类型和 workerd 测试确定。

`run_worker_first` 保留 `/api/*`、`/r/*`，只追加 `/`、`/zh-hant/`、`/en/`。无尾斜杠和 index.html 的别名先由 Static Assets 做规范跳转，不为别名扩大重写范围；若真实产物测试发现不成立，先修正/记录方案，不能加宽至所有页面。只转换 GET 的 200 HTML，不消费重定向/非 HTML。HEAD 的头部与禁用缓存策略须与 GET 保持一致。

动态首页用 `Cache-Control: no-store`，移除静态内容长度、ETag/Last-Modified 等已不再代表响应的头部，避免静态条件请求绕过更新及 CDN 旧 HTML 跨期服务。ASSETS 读取条件头处理与 HTTP/安全头保留由集成测试验证。canonical/hreflang/JSON-LD/sitemap/Pagefind 均不改。搜索引擎与访客完全同一算法与响应。

## 撤销时限与失败策略

拟定首版参数：KV cacheTtl 60 秒；安全凭据最长 15 分钟，从 D1 一致性检查开始时刻计，不能从 KV 写入或重试时刻重新计时。选中组合默认 24 小时稳定；Admin 每 5 分钟重新验证组合并续发公开包，轮换才重算随机组合。复用 Admin 的 Cron 机制，代码阶段新增调度配置，生产生效须明确授权。

D1 修改开关、禁止/失效状态后立即尝试重新筛选/发布，并显示 KV 写入与等待传播状态。若传播或发布失败，任何旧包最迟在其原始 validUntil 被 Web 拒绝。因此服务端新响应撤销目标上限为权威修改后 15 分钟，前提是 D1 一致快照/CAS、旧任务不能续期和 Worker 时钟正常；不是宣称 KV 15 分钟内全球同步。节点 3 必须证明过期 worker、D1 读副本/会话、超时与重试均不能延长此边界，否则该设计不得上线。

页面已打开后的 DOM 另设本地有效期隐藏定时器，并在恢复可见时复核有效期，不请求网络；它不承诺离线或冻结浏览器立即执行撤销。后台区分“新响应已撤销”和“用户已有页面”边界。

缺失、异常、版本不兼容、过期、enabled=false 均隐藏模块，首页其他内容正常。第一版静态只放隐藏容器，不设置资源备用列表，避免无法证明安全的旧内容复活。上一份推荐仅在原有效期内且没有显式禁用/撤销时可用；恢复旧代码也不能恢复旧 KV 包或延长有效期。

## 并发与发布

用 D1 单调 generation、配置 revision、有限时租约/CAS 保存三语完整结果与待发布状态。写 KV 前后复核所有权与最新修订；KV 本身无 CAS，租约检查后发生悬挂旧写仍可能短暂覆盖，不能宣称严格线性一致。旧任务必须携带原始、不可延长 validUntil；读取拒绝过期包，重试最新已提交包修复覆盖。此竞态需故障注入实测。

禁用包也写入明确 enabled=false；不使用删除 key 代表禁用。发布状态区分配置已保存、生成完成、KV 写入、等待传播及失败。预览不写这些线上状态。只保存固定 key 和有界 D1 历史，不能无限堆积版本 key。

## 详情页发布与语言

成功部署回执记录构建版本和各语言真实详情页集合，以实际构建目录为输入，部署成功及必要检查通过后才激活 D1 清单。未部署/失败构建不得激活。Admin 只选择与成功清单身份匹配的资源。清单记录 username/kind 等身份，防止重命名或替换复用旧证明。部署、回滚及并发构建如何保持清单与当前 Web 版本一致，是节点 7 的上线门槛；不能只在 build 阶段写“已发布”。

未知语言不认作通用工具；中文 `zh` 允许两中文站共用且不伪造简繁识别；英文必须有真实英语或明确多语证据。翻译简介不能作为源语言证据。若没有机器人界面多语字段，先保守排除未知项，后续证据扩展仍写入 D1 并可审计。人工推荐也不得绕过规则。复用既有 `@tgbox/hant` 在发布计算阶段生成繁体展示数据，保留人工原文边界；不在访客侧转换，也不依赖 Astro 构建转换动态包。

## 成本与验证

首页从纯静态转为每次规范首页请求执行 Worker；有效渲染最多一次 KV get。KV 内部边缘命中不能在成本报告中算作“没有调用 get”。按有效首页请求 H、续发次数 P 估算新增 Worker 请求约 H，KV 读至多 H，聚合 KV 写约 P 加手动/规则变更发布。5 分钟健康续发理论每天最多 288 次常规发布，允许无效配置/关闭状态跳过；实际以观测为准，不为轮换触发全站构建。

尚无本功能的 TTFB/LCP/CLS/INP/CPU/KV 实测，不提供推测值冒充结果。节点 4、5、7 分别补 workerd 路由/调用计数、交互截图及同条件性能对照；只有实测证明必要才评估 Cache API。

参考：[Static Assets](https://developers.cloudflare.com/workers/static-assets/)、[KV 一致性](https://developers.cloudflare.com/kv/concepts/how-kv-works/)、[Astro Cloudflare Adapter](https://docs.astro.build/en/guides/integrations-guide/cloudflare/)。线上文档可能领先锁定版本，使用前必须核对本地源码与类型。
