# Google 核心收录状态

核验日期：2026-12-01。

- 工作树 `/workspace/tgbox-google-seo`；当前分支 `codex/google-core-index`；基线 `main` `dfcde8c`（#100 已合并）。不基于其他未合并分支。
- 最新确认：目录页、指南、首页、关于页、帮助正文、赞助页和隐私政策给 Google 收录；各条详情页先不对 Google 收录。其他搜索引擎不受这条新限制。
- 已从 `DonatePage.astro` 和 `PrivacyPage.astro` 去掉 `googleNoindex`，三语页面不再输出 googlebot 或通用 robots noindex。这两类 URL 已写入 `sitemap-core-pages.xml`。
- 详情页仍打开 `googleNoindex` 且不在核心 sitemap。报名、广告、友链、随机工具页同样使用该开关。薄列表、`/latest/`、Mini App、跳转页和 404 仍使用通用 `robots` noindex。
- 草稿 PR #101 https://github.com/forfreek/tgbox/pull/101 ，本次范围变更代码 `b982490`。不自动合并或部署。本次不向 Search Console 提交 sitemap，也不改任何 GSC 设置。
- 实际验证：改动文件 Biome 检查通过；`apps/web/test/build.test.ts` 87 passed；`pnpm check` 通过（仅既有告警）。合并部署后再只向 GSC 提交 `https://tgsearch.app/sitemap-core.xml`。
