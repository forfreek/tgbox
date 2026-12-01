# Adsterra 横幅广告项目记忆

核验日期：2026-12-01。

- 用户提供的官方标签必须原样使用 key、尺寸和脚本域名，不改写成其他 Adsterra 域名或 `invoke.js` 路径。首页桌面 key `84f7ed9b2c8e21c839f4b197e911b17e`（728×90），首页移动 key `e2ecf0a441f8438e8587961af523ffa1`（320×50），详情页 300×250 key `451f53c9cf87dcba1e4126dd49f3b455`。脚本均为 `https://bauval.org/22/{key}`，保留 `data-cfasync="false"`。
- 首页位置：三语言首页搜索框及下方快捷分类与「赞助商推广」之间。源码入口 `apps/web/src/components/AdsterraBanner.astro`，由 `apps/web/src/views/HomePage.astro` 在 `HomeHero` 之后、`HomePromos` 之前引入。该节点已随 [PR #102](https://github.com/forfreek/tgbox/pull/102) 合入 `main`。
- 详情页位置：三语言详情页右侧「推广」栏，紧挨「广告位招租」/ `DetailPromos` 之后，既有 TinyAdz `detail-sidebar` 与 AADS 之前。源码入口 `apps/web/src/components/AdsterraRectangle.astro`，由 `apps/web/src/views/DetailPage.astro` 引入。侧栏栅格为 `lg` 20rem / `xl` 22rem（约 320–352px），小屏变为通栏；预留并居中 300×250，不使用 728×90 盒子。同一标签在移动端按容器居中，不另放一套尺寸。
- `atOptions` 冲突：官方同步标签会先赋值 `atOptions`，再加载区位脚本。2026-12-01 拉取的 `https://bauval.org/22/84f7ed9b2c8e21c839f4b197e911b17e` 会读取 `window.atOptions`，复制后删除该全局变量，并用 DOM（`createElement` / `appendChild` / `insertBefore`）插入 iframe，不使用 `document.write`。即便如此，同一页顺序执行两套标签仍会发起两次广告请求；被 CSS 隐藏的区位仍可能被计费或抢占填充。因此同一页只允许执行一套 Adsterra 区位。首页用 `matchMedia("(min-width: 800px)")` 只加载 728×90 或 320×50 之一；详情页只加载 300×250，不注入首页横幅。不采用官方博客「两套都放、CSS 显隐」的做法（见 [How Do Banner Ads Make You Money?](https://adsterra.com/blog/how-banner-ads-make-money/)）。
- 首页断点取 800px：首页在 `sm` 及以上水平内边距为 1.5rem，728px 广告在 768px 视口会比内容区略宽。800px 可避免桌面横幅溢出，更窄视口使用 320×50。加载后不随窗口缩放切换，以免重复请求。
- 预留尺寸用 CSS 写死对应盒子，减少 CLS。容器居中，`overflow: hidden` 防止撑破布局。`data-cfasync="false"` 在动态创建的脚本上保留。Astro 使用 `is:inline`，与既有广告脚本一致。
- 不挂钩原有赞助商占位开关，也不改 Adcash、AADS、TinyAdz、AdSense、GTM。不改 Mini App（`AppLayout` / `/app/`）。本次不移除详情页 TinyAdz 槽。构建契约见 `apps/web/test/build.test.ts`。
- 本节点独立 PR 交付，不合并、不部署。真实填充只有生产部署后才能确认。
- 正式 PR #104：https://github.com/forfreek/tgbox/pull/104 ，功能提交 `04b7f4a`。2026-12-01 交付，不合并、不部署。
