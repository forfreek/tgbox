# Bitmedia 广告项目记忆

核验日期：2026-12-02。

- 用户要求删除站点上所有 `https://bitmedia.io/` 广告代码。官方发布商标签通常不会把脚本直接写在 `bitmedia.io` 根域，常见注入形态是：`ins` 容器 + 内联加载器，脚本从 `https://cdn.bmcdn6.com/js/{adUnitID}.js?v={timestamp}` 拉取；Header Bidding / Prebid 则可见 `https://cdn.bmcdn7.com/prebid/{adUnitID}`；转化回传可见 `api.bitmediacdn.com`。检索时必须同时覆盖 `bitmedia.io`、`cdn.bitmedia.io`、`ad.bitmedia.io`、`bmcdn6` / `bmcdn7`、`bitmediacdn.com`。
- 2026-12-02 仓库检索：最新 `origin/main`（`165746c`）与全部本地/远程分支、历史提交中，均无 Bitmedia 组件、文档专题或上述域名。`apps/web` 公共页与 Mini App 模板里现有广告仍是 Adsterra 首页 `/22/` 横幅、公共页 `/14/` Social Bar、TinyAdz、AADS、AdSense 与 GTM；未合并的 [PR #104](https://github.com/forfreek/tgbox/pull/104) 也只有 Adsterra 详情 300×250，不含 Bitmedia。
- 线上首屏 HTML（同日拉取，含 `/`、`/en/`、`/zh-hant/`、`/rank/`、`/detail/durov/`、`/advertise/`、`/donate/`、`/about/`、`/app/` 等）未见 `bitmedia.io` 或 `bmcdn` / `bitmediacdn` 标签。已发布 GTM-5VXM285L、Cloudflare Zaraz（`tools` 为空）、Zone Snippets（0）、`tgbox-web` 工人脚本同样没有这些域名。`ads.txt` 仅有 Google AdSense。
- 因此本次无法在 git 可改路径中删除一条实际注入的 Bitmedia 标签，也不把空操作写成「站点已移除该广告」。本专题新建文档记录移除请求与检索范围；构建测试断言公共页与 Mini App 产物不含上述 Bitmedia 域名，避免日后误植。
- 若线上仍能看到 Bitmedia 广告，剩余可疑路径需用浏览器跟进：首屏之后的客户端注入、未出现在已发布 `gtm.js` 中的 GTM 工作区/预览、或 Bitmedia 后台投放。本次不改这些控制台，不合并、不部署。
- 同一独立 PR 还处理 Adsterra Native Banner 的移除请求，互不改动 Social Bar、首页横幅、#104、TinyAdz、AADS、AdSense、GTM、Mini App、HTTP→HTTPS 重定向。
- 正式 PR #107 https://github.com/forfreek/tgbox/pull/107。

2026-12-03：已获 #107 合并授权，保留原检索边界并与最新 main 整合；只增加防回归断言，不修改外部广告控制台。


## 2026-12-03 合并核验

用户授权 #104 及之后开放 PR 合并，之前开放 PR 保持不动。#104 已合入 main affd249，更新后全仓 CI 47037032194 成功；本地构建 91/91、Web 类型 0 错误/0 警告、变更源码 Biome 通过。#107 已合入 b8e02c8，整合 #104 后 CI 47037275670 成功；#110 已合入 4b1cfbd，冲突整合 CI 47037078035 成功。保留后续 TinyAdz / Social Bar 删除，未操作生产配额、迁移或外部广告设置。#104 触发现有 Web 自动发布，结果以 Actions 为准，真实广告填充未点验。本节取代旧等待授权及未合并快照。
