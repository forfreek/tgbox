# 首页精选服务端注入

核验日期：2026-12-10；节点 4，依赖节点 3b / PR #171。这里只交付 Web 消费链，不代表生产模块已开启或完整交互验收通过。

## 入口与路由

- `apps/web/src/worker.ts` 包装当前安装版本 Astro Cloudflare Adapter 的原生默认入口 `@astrojs/cloudflare/entrypoints/server`，保留原 `fetch(request, env, ctx)` 调用。
- Wrangler 源配置显式设置此入口及 `ASSETS` binding；`run_worker_first` 只有原有 `/api/*`、`/r/*` 和新增 `/`、`/zh-hant/`、`/en/`。其他分类、详情、标签、Pagefind 与图片/CSS/JS 仍为 Static Assets 优先。
- 无斜杠语言首页、`index.html` 别名交给 Static Assets canonical 重定向；内部 ASSETS 请求设置 `redirect: manual`，避免吞掉跳转。查询参数保留。其他路径直接进入原 Astro handler，不调用精选模块。
- 只对首页成功的 HTML GET 执行 HTMLRewriter。HEAD 不读 KV、不处理正文；非 GET/HEAD、重定向、304、404 及非 HTML 响应原样交回。首页 upstream 移除条件/范围请求并请求 identity，避免静态 304/206 绕过安全复核。若 upstream 仍返回编码内容，保留编码与原正文，不解析压缩字节。
- 动态首页删除静态实体校验/长度/范围头，并设置浏览器及 CDN `no-store`，避免整页缓存延长推荐有效期；其他页面缓存策略不变。不引入 Cache API。

## 数据与安全

- 三语静态首页只产出隐藏空 section，位于搜索 Hero 与推广之间。`TGBOX_FEATURED_BUILD_ID` 在构建时写入容器；缺失或非法时模块隐藏且不读 KV。
- 原生 HTMLRewriter 只匹配 `section[data-home-featured]`，懒读取一次现有 `PUBLIC_CACHE` 的聚合 key；重复容器移除，不增加读取。三语完整包一次校验，使用静态容器自己的 build ID 验证 `deploymentId`，不能用包里的 ID 自证。
- KV 使用原生 `cacheTtl: 60`，stream 读取限 256 KiB、严格 UTF-8，lookup 与正文共用 1500ms 截止时间；超限/超时取消可用流，失败只隐藏模块。最多一次 KV get，无访客 D1、实时推荐、客户端推荐请求、额外 namespace 或独立 Worker。
- 复用 shared strict schema 校验配置版本、启用状态、完整三语、时间范围、类型/分类/username、媒体来源及部署 ID。详情 href 从合法 username 和语言路由生成，所有动态文本及属性转义；认证图标是现有依赖中的可信静态 SVG，不接受输入 HTML。
- 服务端输出完整真实链接及有限的公开展示参数；传统中文标签在运行时显式本地化，不导入构建专用 OpenCC。CSS 复用现有变量，头像有固定尺寸、空 alt 与占位。当前只有双行静态横向列表；自动循环及触摸属于节点 5。
- 不改 canonical、hreflang、结构化数据或 sitemap，也不区分爬虫与访客。原首页容器外的头部、Hero、推广等不经过替换；专项测试按容器前后字节相等核对。
- KV 失败、非法、过期、禁用、部署不匹配均移除模块，无旧列表或进程缓存回退。KV 最终一致性仍存在，60 秒不是全球同步承诺；旧包不能延长原始 validUntil，正常时钟下新响应撤销目标上限沿用权威变更后 15 分钟。已打开页面到期隐藏和恢复可见复核留节点 5。

## 验证入口与限制

最终本地结果：常规 Web 38 文件/529 项通过；分析 workerd 39 项通过、原有容量测试 1 项按开关跳过；精选原生 workerd 26 项通过；Web 与 scripts 类型通过。变更文件 Biome 与文档链接/差异检查通过，既有 build.test.ts 非空断言 warning 未扩大修改。

- `apps/web/test/home-featured.integration.ts`：本地 workerd 的真实 HTMLRewriter、KV、Static Assets；三语言、转义、故障/超时/流限制、重定向/查询参数、HEAD、路由及无 D1 访问。
- `apps/web/src/worker.test.ts`：三个首页走 ASSETS；原 API、推广跳转、分类/详情/标签/搜索索引/静态路径保留原 handler 的 request/env/ctx。
- `apps/web/test/build.test.ts`：实际 Astro 快照构建的隐藏容器、构建 ID、三语、生成 Wrangler 的 ASSETS/五条优先路径/原 KV，以及编译后 `.js`/`.mjs` 的 HTMLRewriter 入口。最终结果记录在 STATE。
- 新测试继续使用已有 Vitest/Cloudflare pool/依赖；本地测试 namespace ID 全零且 `remoteBindings: false`，不连接生产资源。没有新增第三方依赖或锁文件变更。
- 节点 7 尚需接入真实静态详情清单、成功部署回执、同 ID 激活与回滚；当前缺失 build ID 时保持隐藏，不为演示放宽门槛。Admin 执行开关仍为 0。
- TTFB/LCP/CLS/INP、Workers CPU、真实 KV 费用/传播、七种宽度截图及真实移动端触摸尚未实测；本地测试耗时不作为这些指标。未执行生产迁移、写 KV、合并或部署。GitHub CI 由用户反馈，不等待或轮询。

参考：当前版本实现以实际构建产物为准；核对 [Astro Cloudflare Adapter](https://docs.astro.build/en/guides/integrations-guide/cloudflare/)、[Static Assets binding](https://developers.cloudflare.com/workers/static-assets/binding/)、[Workers fetch](https://developers.cloudflare.com/workers/runtime-apis/fetch/) 与 [Response](https://developers.cloudflare.com/workers/runtime-apis/response/)。前端安全模板与原生列表语义应用 Modern Web Guidance；未引入运行时库。
