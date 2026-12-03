# Adsterra 横幅广告接入计划

核验日期：2026-12-01。

1. 按用户提供的官方标签，在首页搜索区域（含快捷分类标签）与「赞助商推广 / 广告位招租」之间接入 Adsterra 横幅。桌面 728×90（key `84f7ed9b2c8e21c839f4b197e911b17e`），移动端 320×50（key `e2ecf0a441f8438e8587961af523ffa1`），脚本地址保持 `https://bauval.org/22/{key}`，保留 `data-cfasync="false"`。
2. 同一页只加载与当前视口匹配的一套脚本。`atOptions` 是全局变量；两套官方标签若都执行，后写入的会覆盖先写入的。不采用「两套都加载再用 CSS 隐藏」——官方博客虽有这种写法，但仍会双跑脚本并可能重复请求。
3. 仅覆盖 `HomePage.astro` 驱动的三语言首页（`/`、`/en/`、`/zh-hant/`）。搜索+赞助结构只出现在首页，不扩散到 Mini App（`AppLayout`）或其他公共页。不修改既有赞助卡、搜索框、Adcash In-Page Push、AADS、AdSense、GTM。
4. 广告位用 CSS 按同样的 800px 断点预留 320×50 或 728×90 高度，居中且不撑破现有布局。
5. 本节点做 Biome、相关构建测试与 `git diff --check`。独立 PR 交付，合并、部署及广告填充/后台验证按后续授权执行。

## 2026-12-02 补记已上线 Native Banner

核验日期：2026-12-02。

1. 按用户确认，把已在线上的 Adsterra Native Banner 写入本专题记录：key `bc093558556970a201ae5249c1d40a5d`，官方脚本 `https://bauval.org/21/{key}`，配套 `div#container-{key}`。记录用户反馈：该单元影响手机端布局。不把该标签再写入仓库模板，以免与现有线上注入重复。
2. 同步记录用户提供的 Social Bar 官方标签（key `9b067bd76d3b274abf91bc951fc26e85`，`https://bauval.org/14/{key}`，须放在 `</body>` 前）及官方效果/限制，供后续授权时使用。本次不接入 Social Bar、不改广告代码。
3. 只更新 `docs/adsterra/` 与 `docs/INDEX.md`。独立文档 PR 交付；不合并、不部署；不改动已上线的首页横幅、未合并的 #104、TinyAdz、AADS、AdSense、GTM。

## 2026-12-02 将 Social Bar 并入 #106 并部署

核验日期：2026-12-02。

1. 在公共页 `BaseLayout` 的 `</body>` 前接入用户提供的 Social Bar 官方标签（key `9b067bd76d3b274abf91bc951fc26e85`），放在页面级 `before-body-end` 插槽之后，保证紧挨 `</body>`。
2. 不接入 Mini App，不改动首页横幅、#104、TinyAdz、AADS、AdSense、GTM。补充构建契约测试。
3. 同步本专题文档与 `docs/INDEX.md`，提交到已有 PR #106，随后按授权合并并触发自动部署；不等待部署跑完。

## 2026-12-02 移除 Social Bar

核验日期：2026-12-02。

1. 按用户要求移除已合并于 #106 的 Adsterra Social Bar：删除组件 `apps/web/src/components/AdsterraSocialBar.astro`，并从公共页 `BaseLayout.astro` 去掉其 import 与 `</body>` 前的渲染。
2. 将构建测试改为断言公共页与 Mini App 均不含 Social Bar 脚本（`https://bauval.org/14/9b067bd76d3b274abf91bc951fc26e85` / `bauval.org/14/`）。不改首页 `/22/` 横幅断言，不以未合并的 #104、#107 为基线，也不改 AADS、AdSense、GTM、Mini App、HTTP→HTTPS 重定向。
3. 本节点与 TinyAdz 移除放在同一独立 PR（用户同一条指令要求同时移除）。从当前 `origin/main` 拉出，不合并、不部署。


## 2026-12-03 PR #104 冲突整合

用户已授权合并 #104 及之后开放 PR；之前开放 PR 保持不动。最新 main 合入，保留 #116 对 TinyAdz / Social Bar 的删除，仅在 DetailPromos 后、AADS 前加入 300×250 广告。三语构建测试保留移除保护并核验位置、首页及 Mini App 隔离。此前等待授权状态为历史；当前分支 codex/adsterra-detail-sidebar，PR #104。验证结果随后按实际更新，真实广告填充未点验。


## 历史记录：2026-12-02 #107 检索交付

# Adsterra 横幅广告接入计划

核验日期：2026-12-01。

1. 按用户提供的官方标签，在首页搜索区域（含快捷分类标签）与「赞助商推广 / 广告位招租」之间接入 Adsterra 横幅。桌面 728×90（key `84f7ed9b2c8e21c839f4b197e911b17e`），移动端 320×50（key `e2ecf0a441f8438e8587961af523ffa1`），脚本地址保持 `https://bauval.org/22/{key}`，保留 `data-cfasync="false"`。
2. 同一页只加载与当前视口匹配的一套脚本。`atOptions` 是全局变量；两套官方标签若都执行，后写入的会覆盖先写入的。不采用「两套都加载再用 CSS 隐藏」——官方博客虽有这种写法，但仍会双跑脚本并可能重复请求。
3. 仅覆盖 `HomePage.astro` 驱动的三语言首页（`/`、`/en/`、`/zh-hant/`）。搜索+赞助结构只出现在首页，不扩散到 Mini App（`AppLayout`）或其他公共页。不修改既有赞助卡、搜索框、Adcash In-Page Push、AADS、AdSense、GTM。
4. 广告位用 CSS 按同样的 800px 断点预留 320×50 或 728×90 高度，居中且不撑破现有布局。
5. 本节点做 Biome、相关构建测试与 `git diff --check`。独立 PR 交付，合并、部署及广告填充/后台验证按后续授权执行。

## 2026-12-02 补记已上线 Native Banner

核验日期：2026-12-02。

1. 按用户确认，把已在线上的 Adsterra Native Banner 写入本专题记录：key `bc093558556970a201ae5249c1d40a5d`，官方脚本 `https://bauval.org/21/{key}`，配套 `div#container-{key}`。记录用户反馈：该单元影响手机端布局。不把该标签再写入仓库模板，以免与现有线上注入重复。
2. 同步记录用户提供的 Social Bar 官方标签（key `9b067bd76d3b274abf91bc951fc26e85`，`https://bauval.org/14/{key}`，须放在 `</body>` 前）及官方效果/限制，供后续授权时使用。本次不接入 Social Bar、不改广告代码。
3. 只更新 `docs/adsterra/` 与 `docs/INDEX.md`。独立文档 PR 交付；不合并、不部署；不改动已上线的首页横幅、未合并的 #104、TinyAdz、AADS、AdSense、GTM。

## 2026-12-02 将 Social Bar 并入 #106 并部署

核验日期：2026-12-02。

1. 在公共页 `BaseLayout` 的 `</body>` 前接入用户提供的 Social Bar 官方标签（key `9b067bd76d3b274abf91bc951fc26e85`），放在页面级 `before-body-end` 插槽之后，保证紧挨 `</body>`。
2. 不接入 Mini App，不改动首页横幅、#104、TinyAdz、AADS、AdSense、GTM。补充构建契约测试。
3. 同步本专题文档与 `docs/INDEX.md`，提交到已有 PR #106，随后按授权合并并触发自动部署；不等待部署跑完。


## 2026-12-02 按授权移除线上 Native Banner

核验日期：2026-12-02。

1. 按用户要求移除已在线上的 Adsterra Native Banner（key `bc093558556970a201ae5249c1d40a5d`，`https://bauval.org/21/{key}` + `div#container-{key}`），原因是该单元影响手机端布局。只移除这一条，不改 Social Bar、首页 `/22/` 横幅、未合并的 #104、TinyAdz、AADS、AdSense、GTM、Mini App。
2. 从最新 `origin/main` 拉独立分支，完整检索仓库、线上首屏 HTML，以及可只读检查的 GTM / Cloudflare（Zaraz、Snippets、Workers、转换规则）。若找到 git 可改的注入路径，只删除该标签并补测试与文档。
3. 本次检索未在仓库模板或可经 git 变更的注入路径中定位到该标签（仅专题文档有记录）。因此本节点不虚构「已从站点删掉代码」；文档记录移除请求与检索范围，构建测试锁定产物不含该 `/21/` 单元。线上若仍可见，需在浏览器或广告/标签管理后台继续定位，不在未授权时改控制台。
4. 本节点做 Biome、相关构建测试与 `git diff --check`。独立 PR 交付；不合并、不部署，也不等待 CI。


## 2026-12-03 #107 整合

用户已授权合并。本次保留 main 已删除的 Social Bar/TinyAdz 与 #104 详情广告；增加 Native Banner/Bitmedia 缺席断言，不宣称已定位或删除外部注入。旧等待授权与线上状态仅为当时快照。原头 CI 通过，更新后 CI 待核验。
