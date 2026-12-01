# Adcash In-Page Push 移除计划

核验日期：2026-12-01。

1. 按用户要求移除已拒绝的 Adcash 接入：删除公共网站 `BaseLayout.astro` `<head>` 中的 `aclib.js` 库脚本，以及紧随其后的 `aclib.runInPagePush({ zoneId: '12512254', maxAds: 2 })` 标签脚本。
2. 仅移除上述 Adcash In-Page Push 运行时代码。不修改 Mini App 布局（`AppLayout` 本就未接入），也不改动既有 AdSense、Google Tag / GTM、AADS、Adsterra、TinyAdz。仓库内无单独的 Adcash 组件或配置文件；构建测试原本未断言 Adcash 脚本存在，无需改测试契约。
3. 保留 `docs/adcash/` 专题目录，更新本计划、状态与记忆，记录接入历史与此次移除原因；不删除历史，不假装从未接入。同步更新 `docs/INDEX.md` 入口。
4. 本节点跑 `pnpm check`、相关构建测试与 `git diff --check`。从当前 `origin/main` 拉出独立正式 PR，不合并、不部署。
