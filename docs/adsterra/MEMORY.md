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
