# Google 核心收录状态

核验日期：2026-12-01。

- 工作树 `/workspace/tgbox-google-seo`；当前分支 `codex/google-core-index`；基线 `main` `dfcde8c`（#100 已合并）。不基于其他未合并分支。
- 最新确认：目录页、指南、首页、关于页和帮助正文仍给 Google 收录；各条详情页先不对 Google 收录。其他搜索引擎不受这条新限制。
- 已在 `DetailPage.astro` 打开 `googleNoindex`。报名、广告、赞助、友链、随机工具页和隐私政策同样使用该开关。关于页和目录页不加。薄列表、`/latest/`、Mini App、跳转页和 404 仍使用通用 `robots` noindex。
- 核心索引 `/sitemap-core.xml` 不再引用含详情的 `sitemap-{kind}-{locale}.xml`，改为 `sitemap-core-{kind}-{locale}.xml`（仅类型总览和可索引分类/分页）。`/sitemap-core-pages.xml` 与指南分片不变。均未写入 `robots.txt`。完整 sitemap-index 仍生成且仍含详情。
- 草稿 PR #101 https://github.com/forfreek/tgbox/pull/101 ，本次范围变更代码 `cd15216`。不自动合并或部署。本次不向 Search Console 提交 sitemap，也不改任何 GSC 设置。
- 实际验证：改动文件 Biome 检查通过；`apps/web/test/build.test.ts` 87 passed；`pnpm check` 通过（仅既有告警）。合并部署后再只向 GSC 提交 `https://tgsearch.app/sitemap-core.xml`。
