# 关闭降级保留部署构建证明

2026-12-11 后续上线验证：#179已合并并发布，仅Web；真实三语严格探针通过，见[BUILD-PROOF-RELEASE](BUILD-PROOF-RELEASE.md)/STATE。下文保留开发交付时尚未部署的历史边界。

核验日期：2026-12-11。工作树 `C:/Users/123/.codex/worktrees/home-featured-build-proof/tgbox`，分支 `codex/home-featured-build-proof`，依赖关闭态记录 #178 / 53b4630。生产证据见 [RELEASE-DISABLED](RELEASE-DISABLED.md)；本修复尚未合并部署，不开启清单确认、精选任务或模块。

## 问题与修复

关闭态三语首页均200，但HTMLRewriter在无KV、禁用、过期或旧构建数据时删除整个section；严格部署确认却依赖其中的构建ID与语言。首次部署没有推荐包，新构建不能接受旧推荐包，二者均无法完成确认。上游分别测试了重写器与静态HTTP证明，漏掉二者串联；四个原生workerd回归场景已先复现失败。

修复在有效静态构建ID/语言校验后，先将首个指定容器设hidden并清空备用内容。缺绑定、无数据、禁用、错误/超时、过期、构建不匹配或空语言均保留这个空隐藏容器；完整包验证成功后才注入卡片并去掉hidden。非法身份/重复容器仍删除，每首页仍至多一次KV读取、零D1。不恢复旧推荐或保留卡片；既有CSS隐藏规则和客户端 `:not([hidden])` 选择器继续生效。

部署HTTP探针/身份匹配移到 `scripts/lib/featured-probe.ts`，原manifest模块重导出原入口；新模块不加载构建专用OpenCC/文件系统，产品Worker不导入该脚本。探针的状态码、WAF、三语、canonical和2MB上限保持，不按UA分流或放宽证明。未增加客户端渲染/请求、依赖、Worker、KV Namespace或Cache API，后台风格与SEO标签未改。

## 验证

- 原生workerd精选集成33项通过；新增四个串联用例将真实HTMLRewriter响应交给实际部署探针，覆盖无KV、禁用、过期、旧构建的三语证明。四项修复前均失败。保留每首页一次KV、D1不可访问及旧备用内容清空断言；新增空语言/缺绑定覆盖。
- `node --test scripts/home-featured-manifest.test.ts`：9项通过，包含实际本地Wrangler D1、HTTP服务、确认CLI与幂等重放；错误证明、并发栅栏及回滚仍验证。
- Web Astro类型373文件：0 errors/0 warnings/2个既有hints；scripts TypeScript及4个变更TS文件Biome通过。按既有锁文件离线安装，无新增依赖。
- 静态构建/入口回归112项通过（真实Astro构建99+入口13），包含产物/manifest哈希和生成Wrangler配置。合计154项；专题50个链接及diff检查通过，不套用上游820项。命令：Web `pnpm exec vitest run --config vitest.home-featured.config.ts`、`pnpm exec vitest run test/build.test.ts src/worker.test.ts --maxWorkers=1`、`pnpm exec astro check`；根目录 `node --test scripts/home-featured-manifest.test.ts`、`pnpm exec tsc -p scripts --noEmit` 及变更TS的Biome检查。

依据 [HTMLRewriter API](https://developers.cloudflare.com/workers/runtime-apis/html-rewriter/) 核对属性/清空内容行为，并参考Modern Web Guidance的HTML指南。构建证明只保留非可见身份，不引入隐藏交互。

## 下一步与限制

本节点仅提交修复供CI验证，未生产迁移/部署、修改开关/KV/AI配额。下一步按序合并记录/修补，验证线上隐藏构建身份及实际严格探针，再按明确授权放行清单/任务/模块。真实认证、手机、生产Workers CPU/KV账单和现场CWV仍未完成。
