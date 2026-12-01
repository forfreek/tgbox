# Adcash In-Page Push 接入状态

核验日期：2026-12-01。

- 工作树 `/workspace/tgbox-adcash`；当前分支 `codex/adcash-in-page-push`；基线 `main` `1e00ec7`（#99 已合并）。
- 最新用户要求：按提供的 In-Page Push 代码接入网站，并按 Codex 专题要求写入记录；不允许做其他操作。
- 已在 `apps/web/src/layouts/BaseLayout.astro` 的 `<head>` 中接入 `aclib.js` 与 `aclib.runInPagePush({ zoneId: '12512254', maxAds: 2 })`。
- 本节点草稿 PR #100 https://github.com/forfreek/tgbox/pull/100 ，代码 `58b3a65`；不自动合并或部署，当前生产是否包含该脚本未核验。
- 实际验证：源码核对插入位置与给定代码一致；`git diff --check` 通过。按用户要求本次不跑完整构建、类型检查或浏览器流程。
- 线上脚本加载、广告填充和 Adcash 后台验证待上线后确认。
