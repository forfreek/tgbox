# Adsterra 横幅广告接入计划

核验日期：2026-12-01。

1. 按用户提供的官方标签，在首页搜索区域（含快捷分类标签）与「赞助商推广 / 广告位招租」之间接入 Adsterra 横幅。桌面 728×90（key `84f7ed9b2c8e21c839f4b197e911b17e`），移动端 320×50（key `e2ecf0a441f8438e8587961af523ffa1`），脚本地址保持 `https://bauval.org/22/{key}`，保留 `data-cfasync="false"`。该节点已随 [PR #102](https://github.com/forfreek/tgbox/pull/102) 合入 `main`。
2. 同一页只加载一套 Adsterra 官方脚本。`atOptions` 是全局变量；两套官方标签若都执行，后写入的会覆盖先写入的。首页按 `matchMedia("(min-width: 800px)")` 只注入对应一套横幅，不采用「两套都加载再用 CSS 隐藏」。
3. 新增详情页右侧「推广」栏 300×250 区位（key `451f53c9cf87dcba1e4126dd49f3b455`），官方脚本同样为 `https://bauval.org/22/{key}`，保留 `data-cfasync="false"`。位置在「广告位招租」/ `DetailPromos` 之后、既有 TinyAdz `detail-sidebar` 与 AADS 之前。侧栏桌面约 20–22rem（320–352px），小屏通栏；预留并居中 300×250，不使用 728×90 盒子。详情页不加载首页 728×90 / 320×50 标签。
4. 仅覆盖 `HomePage.astro` 驱动的三语言首页，以及 `DetailPage.astro` 驱动的三语言详情页。不扩散到 Mini App（`AppLayout` / `/app/`）或其他公共页。不修改既有首页 Adsterra 横幅加载器、赞助卡、搜索框、Adcash In-Page Push、AADS、TinyAdz、AdSense、GTM。
5. 本节点做 Biome、相关构建测试与 `git diff --check`。独立 PR 交付，合并、部署及广告填充/后台验证未授权，按后续授权执行。
