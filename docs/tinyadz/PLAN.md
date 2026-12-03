# TinyAdz 广告接入计划

核验日期：2026-12-01。

1. 按用户提供的官方标签，在三个指定位置手动放置 TinyAdz。页面脚本为 `https://cdn.apitiny.net/scripts/v2.0/main.js`，`data-site-id="6b0ed8466d8c8bff56d2757d"`，生产环境 `data-test-mode="false"`，放在含广告位页面的 `</body>` 前一次；每个广告位使用官方容器 `<div ta-ad-container></div>`。
2. 三个位置：首页快捷分类标签与「赞助商推广」之间（在已接入的 Adsterra 横幅之后、HomePromos 之前）；详情页右侧「推广」栏（在 DetailPromos 之后、AADS 之前）；首页热门榜/排行榜入口与「新近收录」之间（在既有 AADS 横幅之后）。三语言公共页共用同一组件，不接入 Mini App。
3. 填充按容器宽度自适应，不另放移动端标签。容器用 CSS 预留 `width: 100%` 与 `min-height: 90px`，不写会死掉窄屏的固定桌面宽度。不删除、不替换、不挪走既有 Adsterra、AADS、广告位招租/赞助卡，以及 Adcash / AdSense / GTM。
4. 仅在实际含 TinyAdz 容器的公共页加载页面脚本。本节点做 Biome、相关构建测试与 `git diff --check`。独立 PR 交付，合并、部署及广告填充/后台验证按后续授权执行。

## 2026-12-02 移除 TinyAdz 广告代码

核验日期：2026-12-02。

1. 按用户要求移除已合并于 #103 的 TinyAdz 运行时代码：删除 `TinyAdzScript.astro`、`TinyAdzSlot.astro`；从 `HomePage.astro` 去掉两处容器（`home-hero-promos`、`home-rank-latest`）及其仅为预留间距而加的包裹层；从 `DetailPage.astro` 去掉 `detail-sidebar` 容器与 `before-body-end` 脚本。
2. `before-body-end` 插槽仅为 TinyAdz 页面脚本而加，移除 Social Bar 后不再有其他占用方，一并从 `BaseLayout.astro` 删除，不留下空的预留高度盒子。
3. 构建测试改为断言公共页与 Mini App 均不含 `cdn.apitiny.net`、`ta-ad-container`、`data-tinyadz-slot` 与 site id `6b0ed8466d8c8bff56d2757d`。不改首页 Adsterra 横幅、AADS、AdSense、GTM、Mini App、未合并的 #104 / #107。
4. 保留 `docs/tinyadz/` 专题目录，记录接入与移除历史。与 Social Bar 移除放在同一独立 PR。从当前 `origin/main` 拉出，不合并、不部署。
