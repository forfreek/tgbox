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
