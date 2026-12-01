# Adcash In-Page Push 接入计划

核验日期：2026-12-01。

1. 按用户提供的 In-Page Push 代码，在公共网站 `BaseLayout.astro` 的 `<head>` 中、charset/viewport 之后尽早接入 Adcash 库脚本，并在其后立即放入广告位脚本。
2. 广告位 `zoneId` 为 `12512254`，`maxAds` 为 2。使用 Astro `is:inline` 原样输出，不参与打包；库脚本保持用户给定的协议相对地址，不加 async/defer，以便标签脚本执行时 `aclib` 已可用。
3. 仅覆盖共用该布局的三语言公共页面；不修改 Mini App 布局、既有 AADS/AdSense/Google 标签，以及既有 Adcash Zaraz 配置。
4. 本节点做源码核对与 `git diff --check`；独立 PR 交付，合并、部署及广告填充/后台验证按后续授权执行。
