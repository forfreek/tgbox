# Adcash In-Page Push 项目记忆

核验日期：2026-12-01。

- 2026-12-01 按用户提供的 In-Page Push 代码接入公共网站 `BaseLayout.astro`：广告位 `zoneId` 为 `12512254`，`maxAds` 为 2。库脚本为协议相对地址 `//acscdn.com/script/aclib.js`，放在 `<head>` 中紧随 charset/viewport，标签脚本紧接其后，使用 `is:inline`、不加 async/defer。嵌入式 Mini App 使用独立布局，当时未接入。
- 接入由草稿 PR #100 https://github.com/forfreek/tgbox/pull/100 交付，分支 `codex/adcash-in-page-push`，代码提交 `58b3a65` / 格式修正 `107a47f`。该 PR 随后已合并（merge `dfcde8c`，2026-12-01 18:07 CST / UTC+8）。
- 接入时只新增上述两个 script，不修改既有 Google 标签、AdSense、AADS，也不修改仓库外的既有 Adcash Zaraz 配置。本次移除同样不触碰这些内容，也不改后续接入的 Adsterra、TinyAdz。
- 2026-12-01 用户告知 Adcash 审核已拒绝，要求移除相关代码。本次从 `BaseLayout.astro` 删除上述两个 script；仓库内无其他 Adcash 运行时代码、组件或测试断言。
- 保留 `docs/adcash/` 目录与索引入口，记录接入与移除历史，不假装从未接入。独立正式 PR 交付，合并与部署未经授权。
- 提交使用 GitHub noreply 邮箱以满足邮箱隐私保护。
- 正式 PR #105：https://github.com/forfreek/tgbox/pull/105 ，代码提交 `259ef0d`。2026-12-01 交付，不合并、不部署。
