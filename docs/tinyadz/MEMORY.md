# TinyAdz 广告接入项目记忆

核验日期：2026-12-01。

- 使用用户后台提供的官方标签，不改写脚本地址或 site id。页面脚本 `https://cdn.apitiny.net/scripts/v2.0/main.js`，`data-site-id="6b0ed8466d8c8bff56d2757d"`，生产必须 `data-test-mode="false"`（localhost 验证才用 `"true"` 出 Demo Ads）。手动广告位为 `<div ta-ad-container></div>`（属性选择器，不是 `class="ta-ad-container"`）。
- 官方说明（后台安装步骤与 [Publishers](https://tinyadz.com/publishers)）：脚本在要出广告的页面 `</body>` 前放一次；「The ad will use the full container width」。未要求再放一套移动端标签，也不同于 Adsterra 的 728×90 + 320×50。v2 脚本请求配置时会带上 `window.innerWidth` / `innerHeight`。按官方说明和后台文案，移动端与桌面共用同一容器，宽度自适应。
- 三个投放位置由用户截图指定，三语言共用同一模板：
  1. 首页 `HomeHero`（搜索框及快捷分类）与 `HomePromos`（赞助商推广）之间。`origin/main` 已有 Adsterra 占据该间隙；TinyAdz 放在 Adsterra 之后、HomePromos 之前，不移动 Adsterra。
  2. 详情页右侧「推广」栏、统计卡之下。保留 `DetailPromos`（付费推广或「广告位招租」）和其下的 AADS 单元，TinyAdz 插在二者之间，不替换任一既有单元。
  3. 首页热门榜/「查看涨粉与活跃排行」与「新近收录」之间。该间隙已有 AADS「Advertise In This Ad Space」横幅；TinyAdz 加在 AADS 之后、新近收录之前，不删除也不上移 AADS。
- 源码入口：`apps/web/src/components/TinyAdzSlot.astro`、`TinyAdzScript.astro`。由 `HomePage.astro` 与 `DetailPage.astro` 引入；页面脚本经 `BaseLayout.astro` 的 `before-body-end` 插槽输出在 `</body>` 前。只在含容器的公共页加载脚本，不写入 `AppLayout`。
- 容器 CSS 预留 `width: 100%` 和 `min-height: 90px`，减少填充前塌缩，但不写固定桌面宽度。详情侧栏在 `lg` 为 20rem、`xl` 为 22rem，宽度足够。
- 不挂钩原有赞助商占位开关，也不改 Adcash、Adsterra、AADS、AdSense、GTM。构建契约见 `apps/web/test/build.test.ts`。
- 独立 PR 交付，不合并、不部署。真实填充只有生产部署后才能确认。
- 正式 PR #103：https://github.com/forfreek/tgbox/pull/103 ，提交 `3b95ac7`。2026-12-01 交付，不合并、不部署。

## 2026-12-02 移除 TinyAdz

核验日期：2026-12-02。

- [PR #103](https://github.com/forfreek/tgbox/pull/103) 随后已合并（merge `fadb936`，2026-12-01）。接入范围：页面脚本 `https://cdn.apitiny.net/scripts/v2.0/main.js`，`data-site-id="6b0ed8466d8c8bff56d2757d"`，生产 `data-test-mode="false"`；三个手动容器 `home-hero-promos`（首页 Adsterra 之后、HomePromos 之前）、`home-rank-latest`（首页 AADS 之后、「新近收录」之前）、`detail-sidebar`（详情侧栏 DetailPromos 之后、AADS 之前）；脚本经 `BaseLayout` 的 `before-body-end` 插槽输出。
- 2026-12-02 用户要求移除 TinyAdz 相关广告代码（与 Adsterra Social Bar 同一条指令）。本次删除上述两个组件，并从 `HomePage.astro`、`DetailPage.astro` 去掉全部容器、包裹层与脚本引用。`before-body-end` 插槽仅为 TinyAdz 而加，移除后无其他占用方，一并从 `BaseLayout.astro` 删除，不留下 `min-height: 90px` 的空预留盒。
- 构建测试改为断言公共页与 Mini App 均不含 `cdn.apitiny.net`、site id、`ta-ad-container`、`data-tinyadz-slot`。不改首页 Adsterra `/22/` 横幅、AADS、AdSense、GTM、Mini App（`AppLayout` 本就未接入）、HTTP→HTTPS 重定向，也不以未合并的 #104、#107 为基线。
- 保留 `docs/tinyadz/` 目录与索引入口，记录接入与移除历史，不假装从未接入。与 Social Bar 移除同一独立 PR 交付，不合并、不部署。线上标签需在合并并部署后才会从 https://tgsearch.app/ 消失。
- 正式 PR #116：https://github.com/forfreek/tgbox/pull/116 ，代码提交 `d959f0c`。2026-12-02 交付，不合并、不部署。
