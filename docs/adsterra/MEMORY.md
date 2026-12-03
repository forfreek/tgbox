# Adsterra 横幅广告项目记忆

核验日期：2026-12-01。

- 用户提供的官方标签必须原样使用 key、尺寸和脚本域名，不改写成其他 Adsterra 域名或 `invoke.js` 路径。桌面 key `84f7ed9b2c8e21c839f4b197e911b17e`（728×90），移动 key `e2ecf0a441f8438e8587961af523ffa1`（320×50），脚本 `https://bauval.org/22/{key}`。
- 位置：三语言首页搜索框及下方快捷分类与「赞助商推广」之间。源码入口 `apps/web/src/components/AdsterraBanner.astro`，由 `apps/web/src/views/HomePage.astro` 在 `HomeHero` 之后、`HomePromos` 之前引入。`HomeHero` / `HomePromos` 只出现在首页，因此未改其他页面或 `AppLayout`。
- `atOptions` 冲突：官方同步标签会先赋值 `atOptions`，再加载区位脚本。2026-12-01 拉取的 `https://bauval.org/22/84f7ed9b2c8e21c839f4b197e911b17e` 会读取 `window.atOptions`，复制后删除该全局变量，并用 DOM（`createElement` / `appendChild` / `insertBefore`）插入 iframe，不使用 `document.write`。即便如此，同一页顺序执行两套标签仍会发起两次广告请求；被 CSS 隐藏的区位仍可能被计费或抢占填充。因此不采用官方博客「两套都放、CSS 显隐」的做法（见 [How Do Banner Ads Make You Money?](https://adsterra.com/blog/how-banner-ads-make-money/)），改为按 `matchMedia("(min-width: 800px)")` 只加载一套。
- 断点取 800px：首页在 `sm` 及以上水平内边距为 1.5rem，728px 广告在 768px 视口会比内容区略宽。800px 可避免桌面横幅溢出，更窄视口使用 320×50。加载后不随窗口缩放切换，以免重复请求。
- 预留尺寸用同一媒体查询写在 CSS 里，减少 CLS。容器居中，`overflow: hidden` 防止撑破布局。`data-cfasync="false"` 在动态创建的脚本上保留。Astro 使用 `is:inline`，与既有广告脚本一致。
- 不挂钩原有赞助商占位开关，也不改 Adcash、AADS、AdSense、GTM。构建契约见 `apps/web/test/build.test.ts`。
- 独立 PR 交付，不合并、不部署。真实填充只有生产部署后才能确认。
- 正式 PR #102：https://github.com/forfreek/tgbox/pull/102 ，提交 `762d484`。2026-12-01 交付，不合并、不部署。

## 2026-12-02 Native Banner 线上记录与 Social Bar 评估

核验日期：2026-12-02。

- 用户确认已有一条 Adsterra Native Banner 在线上，并反馈该单元影响手机端布局。官方标签须原样保留：脚本 `https://bauval.org/21/bc093558556970a201ae5249c1d40a5d`（`async`、`fetchpriority="high"`、`data-cfasync="false"`），以及配套容器 `<div id="container-bc093558556970a201ae5249c1d40a5d"></div>`。`/21/` + `container-{key}` 是 Native Banner 的官方形态，与首页横幅的 `/22/` + `atOptions` 不是同一类单元。
- Native Banner 是嵌在页面流里的自适应内容块（官方说明常见为 3–4 条、图片比例约 300×250），会占用所在栏的纵向空间，窄屏上更容易挤压原有内容。用户反馈的手机端影响与此相符。
- 同日用户提供 Social Bar 官方标签：`<script data-cfasync="false" src="https://bauval.org/14/9b067bd76d3b274abf91bc951fc26e85"></script>`。官方要求插在 `</body>` 之前，不要靠改代码位置来控制出现位置或频率（需联系客户经理）。Social Bar 以通知、图标、组件或插屏（插屏带关闭按钮）浮在页面上，不占用栏目固定高度；官方指南写明适合移动优先站点，也可与 Native Banner 组合。同一页不要重复放置多条 Social Bar 脚本。参考 [Social Bar Monetization Guide](https://adsterra.com/blog/publishers-guide-to-social-bar/) 与 [Ad Units and Code Snippets](https://help-publishers.adsterra.com/en/collections/2274770-ad-units-and-code-snippets)。
- 本次只补记录与评估，不把 Native Banner 再写入仓库模板，也不接入 Social Bar。未授权前不合并、不部署。
- 2026-12-02 源码核验：`main` `58f81c0` 的公共页模板、以及 GTM-5VXM285L 容器脚本中未见 key `bc093558556970a201ae5249c1d40a5d`。线上是否已展示以用户确认的生产状态为准。后续若要把该单元写入仓库，须先确认现有注入路径，避免重复植入。
- 首页 728×90 / 320×50 横幅已随 [PR #102](https://github.com/forfreek/tgbox/pull/102) 合并并部署。详情页 300×250 仍在未合并的 [PR #104](https://github.com/forfreek/tgbox/pull/104)，本次不改动。
- 正式文档 PR #106：https://github.com/forfreek/tgbox/pull/106 ，记录提交 `4055666`。2026-12-02 交付，不合并、不部署。
- 2026-12-02 用户授权把 Social Bar 加进同一份 [PR #106](https://github.com/forfreek/tgbox/pull/106)，并合并、触发部署，不等待部署结束。接入位置：公共页 `BaseLayout.astro` 在 `before-body-end` 插槽之后、`</body>` 之前；组件 `apps/web/src/components/AdsterraSocialBar.astro`，官方标签原样保留 `data-cfasync="false"` 与 `https://bauval.org/14/9b067bd76d3b274abf91bc951fc26e85`。不进入 Mini App（`AppLayout`）。不改首页横幅、未合并的 #104、TinyAdz、AADS、AdSense、GTM。

## 2026-12-02 移除 Social Bar

核验日期：2026-12-02。

- 用户要求移除 Adsterra Social Bar 与 TinyAdz 相关广告代码。Social Bar 由已合并的 [PR #106](https://github.com/forfreek/tgbox/pull/106) 接入：组件 `apps/web/src/components/AdsterraSocialBar.astro`，官方标签 `<script data-cfasync="false" src="https://bauval.org/14/9b067bd76d3b274abf91bc951fc26e85"></script>`，放在公共页 `BaseLayout` 的 `</body>` 前，不进入 Mini App。
- 本次删除该组件，并从 `BaseLayout.astro` 去掉 import 与渲染。构建测试改为断言公共页与 Mini App 均不含该脚本、`bauval.org/14/` 及 key `9b067bd76d3b274abf91bc951fc26e85`。首页横幅 `/22/`（keys `84f7ed9b2c8e21c839f4b197e911b17e`、`e2ecf0a441f8438e8587961af523ffa1`）保持不变。
- 不以未合并的 #104、#107 为基线，也不把 Native Banner / Bitmedia 的文档或测试改动带进本分支。不改 AADS、AdSense、GTM、Mini App（`AppLayout` 本就未接入 Social Bar）、HTTP→HTTPS 重定向。
- 与 TinyAdz 移除同一独立 PR 交付，不合并、不部署。线上标签需在合并并部署后才会从 https://tgsearch.app/ 消失。
- 正式 PR #116：https://github.com/forfreek/tgbox/pull/116 ，代码提交 `d959f0c`。2026-12-02 交付，不合并、不部署。


## 2026-12-03 PR #104 冲突整合

用户已授权合并 #104 及之后开放 PR；之前开放 PR 保持不动。最新 main 合入，保留 #116 对 TinyAdz / Social Bar 的删除，仅在 DetailPromos 后、AADS 前加入 300×250 广告。三语构建测试保留移除保护并核验位置、首页及 Mini App 隔离。此前等待授权状态为历史；当前分支 codex/adsterra-detail-sidebar，PR #104。验证结果随后按实际更新，真实广告填充未点验。

2026-12-03 验证：静态构建测试 91/91 通过，3 个变更源码文件 Biome 通过；相对 main 的 diff 检查通过。Web 类型检查及更新后 Linux CI 仍待完成。


## 历史记录：2026-12-02 #107 检索交付

# Adsterra 横幅广告项目记忆

核验日期：2026-12-01。

- 用户提供的官方标签必须原样使用 key、尺寸和脚本域名，不改写成其他 Adsterra 域名或 `invoke.js` 路径。桌面 key `84f7ed9b2c8e21c839f4b197e911b17e`（728×90），移动 key `e2ecf0a441f8438e8587961af523ffa1`（320×50），脚本 `https://bauval.org/22/{key}`。
- 位置：三语言首页搜索框及下方快捷分类与「赞助商推广」之间。源码入口 `apps/web/src/components/AdsterraBanner.astro`，由 `apps/web/src/views/HomePage.astro` 在 `HomeHero` 之后、`HomePromos` 之前引入。`HomeHero` / `HomePromos` 只出现在首页，因此未改其他页面或 `AppLayout`。
- `atOptions` 冲突：官方同步标签会先赋值 `atOptions`，再加载区位脚本。2026-12-01 拉取的 `https://bauval.org/22/84f7ed9b2c8e21c839f4b197e911b17e` 会读取 `window.atOptions`，复制后删除该全局变量，并用 DOM（`createElement` / `appendChild` / `insertBefore`）插入 iframe，不使用 `document.write`。即便如此，同一页顺序执行两套标签仍会发起两次广告请求；被 CSS 隐藏的区位仍可能被计费或抢占填充。因此不采用官方博客「两套都放、CSS 显隐」的做法（见 [How Do Banner Ads Make You Money?](https://adsterra.com/blog/how-banner-ads-make-money/)），改为按 `matchMedia("(min-width: 800px)")` 只加载一套。
- 断点取 800px：首页在 `sm` 及以上水平内边距为 1.5rem，728px 广告在 768px 视口会比内容区略宽。800px 可避免桌面横幅溢出，更窄视口使用 320×50。加载后不随窗口缩放切换，以免重复请求。
- 预留尺寸用同一媒体查询写在 CSS 里，减少 CLS。容器居中，`overflow: hidden` 防止撑破布局。`data-cfasync="false"` 在动态创建的脚本上保留。Astro 使用 `is:inline`，与既有广告脚本一致。
- 不挂钩原有赞助商占位开关，也不改 Adcash、AADS、AdSense、GTM。构建契约见 `apps/web/test/build.test.ts`。
- 独立 PR 交付，不合并、不部署。真实填充只有生产部署后才能确认。
- 正式 PR #102：https://github.com/forfreek/tgbox/pull/102 ，提交 `762d484`。2026-12-01 交付，不合并、不部署。

## 2026-12-02 Native Banner 线上记录与 Social Bar 评估

核验日期：2026-12-02。

- 用户确认已有一条 Adsterra Native Banner 在线上，并反馈该单元影响手机端布局。官方标签须原样保留：脚本 `https://bauval.org/21/bc093558556970a201ae5249c1d40a5d`（`async`、`fetchpriority="high"`、`data-cfasync="false"`），以及配套容器 `<div id="container-bc093558556970a201ae5249c1d40a5d"></div>`。`/21/` + `container-{key}` 是 Native Banner 的官方形态，与首页横幅的 `/22/` + `atOptions` 不是同一类单元。
- Native Banner 是嵌在页面流里的自适应内容块（官方说明常见为 3–4 条、图片比例约 300×250），会占用所在栏的纵向空间，窄屏上更容易挤压原有内容。用户反馈的手机端影响与此相符。
- 同日用户提供 Social Bar 官方标签：`<script data-cfasync="false" src="https://bauval.org/14/9b067bd76d3b274abf91bc951fc26e85"></script>`。官方要求插在 `</body>` 之前，不要靠改代码位置来控制出现位置或频率（需联系客户经理）。Social Bar 以通知、图标、组件或插屏（插屏带关闭按钮）浮在页面上，不占用栏目固定高度；官方指南写明适合移动优先站点，也可与 Native Banner 组合。同一页不要重复放置多条 Social Bar 脚本。参考 [Social Bar Monetization Guide](https://adsterra.com/blog/publishers-guide-to-social-bar/) 与 [Ad Units and Code Snippets](https://help-publishers.adsterra.com/en/collections/2274770-ad-units-and-code-snippets)。
- 本次只补记录与评估，不把 Native Banner 再写入仓库模板，也不接入 Social Bar。未授权前不合并、不部署。
- 2026-12-02 源码核验：`main` `58f81c0` 的公共页模板、以及 GTM-5VXM285L 容器脚本中未见 key `bc093558556970a201ae5249c1d40a5d`。线上是否已展示以用户确认的生产状态为准。后续若要把该单元写入仓库，须先确认现有注入路径，避免重复植入。
- 首页 728×90 / 320×50 横幅已随 [PR #102](https://github.com/forfreek/tgbox/pull/102) 合并并部署。详情页 300×250 仍在未合并的 [PR #104](https://github.com/forfreek/tgbox/pull/104)，本次不改动。
- 正式文档 PR #106：https://github.com/forfreek/tgbox/pull/106 ，记录提交 `4055666`。2026-12-02 交付，不合并、不部署。
- 2026-12-02 用户授权把 Social Bar 加进同一份 [PR #106](https://github.com/forfreek/tgbox/pull/106)，并合并、触发部署，不等待部署结束。接入位置：公共页 `BaseLayout.astro` 在 `before-body-end` 插槽之后、`</body>` 之前；组件 `apps/web/src/components/AdsterraSocialBar.astro`，官方标签原样保留 `data-cfasync="false"` 与 `https://bauval.org/14/9b067bd76d3b274abf91bc951fc26e85`。不进入 Mini App（`AppLayout`）。不改首页横幅、未合并的 #104、TinyAdz、AADS、AdSense、GTM。

## 2026-12-02 用户要求移除线上 Native Banner

核验日期：2026-12-02。

- 用户要求把已在线上的 Adsterra Native Banner 广告代码移除掉，原因仍是该单元影响手机端布局。目标单元不变：key `bc093558556970a201ae5249c1d40a5d`，官方 JSAsync 脚本 `https://bauval.org/21/bc093558556970a201ae5249c1d40a5d`，配套 `<div id="container-bc093558556970a201ae5249c1d40a5d"></div>`。`/21/` 自适应内容块与首页 `/22/` 横幅、公共页 `/14/` Social Bar 不是同一类单元。按用户确认，将该单元视为仍在线上；本次任务是定位真实注入路径并移除，而不是再写入一份标签。
- 仓库检索：最新 `origin/main`（`165746c`，已含已合并的 #106 Social Bar）以及全部本地/远程分支中，该 key、`bauval.org/21/`、`container-bc093558556970a201ae5249c1d40a5d` 只出现在本专题文档，从未进入公共页或 Mini App 模板。历史里也没有 `AdsterraNative` 一类组件；已有组件仍是 `AdsterraBanner.astro`（首页 `/22/` 横幅）、`AdsterraSocialBar.astro`（公共页 `</body>` 前 `/14/` Social Bar），以及未合并 [PR #104](https://github.com/forfreek/tgbox/pull/104) 的 `AdsterraRectangle.astro`（详情 300×250，key `451f53c9cf87dcba1e4126dd49f3b455`）。本次不改这些文件，也不改 #104。
- 线上首屏 HTML（2026-12-02，#106 部署已成功结束后拉取，含缓存 HIT 与 MISS）：`/`、`/en/`、`/zh-hant/`、`/rank/`、`/detail/durov/`、`/detail/telegram/`、`/donate/`、`/advertise/`、`/about/`、`/guides/`、`/channel/`、`/group/`、`/bot/`，以及 `www.tgsearch.app`（301 到 apex）均未见该 key、`/21/` 脚本或 `container-{key}`。首屏可见的 Adsterra 标签仍是首页 `/22/` 横幅与公共页 Social Bar；同时可见 TinyAdz、AADS、AdSense（`ca-pub-1797920702200847`）、GTM-5VXM285L。站点 JS 资源与 Social Bar 脚本本身也不包含该 Native Banner key。官方 `https://bauval.org/21/{key}` 脚本可以单独取到（单元在广告侧存在），但当前页面 HTML 未引用它。
- 只读检查 GTM-5VXM285L 已发布容器（约 553KB）未见 `bauval.org`、adsterra 或该 key。Cloudflare（账号只读）：`tgsearch.app` 的 Zaraz `tools` 为空；Zone Snippets 数量为 0；无 HTML 改写/响应转换规则；动态重定向仅 `www.tgsearch.app` → `https://tgsearch.app`；`tgbox-web` 工人脚本与设置中无该 key、无 `bauval.org`、无 `HTMLRewriter`；Workers 路由由自定义域绑定到 `tgbox-web`，页面资源不经 `run_worker_first`（仅 `/api/*`、`/r/*`）；无相关 Pages 项目。公共页无 Service Worker / `noscript` GTM 注入该单元。
- 因此本次无法在 git 可改路径中删除一条实际注入的标签，也不把「仓库文档里删掉记录」或空操作写成「站点已移除该广告」。构建测试补充断言公共页与 Mini App 产物不含该 key / `bauval.org/21/` / `container-{key}`，避免日后误植第二份；不改 Social Bar 与 `/22/` 横幅既有断言。
- 若线上仍能看到该 Native Banner，剩余可疑路径需用浏览器跟进：首屏之后的客户端注入、未出现在已发布 `gtm.js` 中的 GTM 工作区/预览、Adsterra 后台对该单元的投放或其它仓库外控制台。本次不改 Cloudflare 控制台，不暂停广告后台单元，不合并、不部署。
- 正式 PR #107：https://github.com/forfreek/tgbox/pull/107 ，提交 `99327a1`。2026-12-02 交付，不合并、不部署。不改首页横幅、Social Bar、未合并的 #104、TinyAdz、AADS、AdSense、GTM、Mini App、HTTP→HTTPS 重定向。


## 2026-12-03 #107 整合

用户已授权合并。本次保留 main 已删除的 Social Bar/TinyAdz 与 #104 详情广告；增加 Native Banner/Bitmedia 缺席断言，不宣称已定位或删除外部注入。旧等待授权与线上状态仅为当时快照。原头 CI 通过，更新后 CI 待核验。


## 2026-12-03 合并核验

用户授权 #104 及之后开放 PR 合并，之前开放 PR 保持不动。#104 已合入 main affd249，更新后全仓 CI 47037032194 成功；本地构建 91/91、Web 类型 0 错误/0 警告、变更源码 Biome 通过。#107 已合入 b8e02c8，整合 #104 后 CI 47037275670 成功；#110 已合入 4b1cfbd，冲突整合 CI 47037078035 成功。保留后续 TinyAdz / Social Bar 删除，未操作生产配额、迁移或外部广告设置。#104 触发现有 Web 自动发布，结果以 Actions 为准，真实广告填充未点验。本节取代旧等待授权及未合并快照。
