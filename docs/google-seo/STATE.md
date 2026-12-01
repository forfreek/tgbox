# Google 核心收录状态

核验日期：2026-12-01。

- 工作树 `/workspace/tgbox-google-seo`；当前分支 `codex/google-core-index`；基线 `main` `dfcde8c`（#100 已合并）。不基于 Adcash 或其他未合并分支。
- 已确认方案：只让 Google 收录核心页；其他搜索引擎不受这条新限制。范围不再扩大或缩小。
- 已在 `Seo.astro` 增加独立 `googleNoindex` 开关，并在报名、广告、赞助、友链、随机工具页和隐私政策打开。关于页不加。薄列表、`/latest/`、Mini App、跳转页和 404 仍使用通用 `robots` noindex。
- 已新增 `/sitemap-core.xml` 与 `/sitemap-core-pages.xml`；未写入 `robots.txt`。已从 `robots.txt` 去掉 `Sitemap: …/sitemap-index.xml`。既有完整 sitemap-index 仍生成。
- 本节点草稿 PR #101 https://github.com/forfreek/tgbox/pull/101 ，代码 `a2e752e`。不自动合并或部署。本次不向 Search Console 提交 sitemap，也不改任何 GSC 设置。
- 实际验证：针对改动文件的 Biome 检查通过（仅有既有 BaseLayout `arguments` 告警）；`apps/web/test/build.test.ts` 87 passed；`pnpm check` 通过。合并部署后再只向 GSC 提交 `https://tgsearch.app/sitemap-core.xml`，并停用已提交的完整 sitemap-index。
