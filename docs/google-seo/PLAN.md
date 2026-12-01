# Google 核心收录计划

核验日期：2026-12-01。

1. 只让 Google 收录已确认的核心页；其他搜索引擎不受这条新限制。不改对所有引擎生效的 `robots.txt` Disallow，也不用通用 `name="robots"` noindex 去新限制这些核心范围外的功能页。
2. 核心页（三种语言，沿用现有 hreflang）写入核心 sitemap：首页，类型总览，条目数不少于 3 的分类默认排序及其分页，全部在线条目详情，指南索引与文章，简体与繁体帮助正文，排行榜，条目数不少于 3 的标签索引/标签页及其分页，关于页。英文帮助是软跳转，不列入核心 loc。
3. 报名、广告、赞助、友链、随机工具页和隐私政策对 Google 使用 `<meta name="googlebot" content="noindex, follow">`，保留 canonical 与 hreflang，供其他引擎继续收录。
4. 分类「最新收录」排序、条目数不足 3 的薄分类/薄标签、Mini App、跳转页、API/数据、404 与已下架详情，维持现有对所有引擎的 noindex 和既有 Disallow，不改成只挡 Google。不要给首页模板加 noindex 来处理 `/?q=`。
5. 另做 `/sitemap-core.xml`（核心索引）和 `/sitemap-core-pages.xml`（过滤后的静态页与可索引标签）。不要把核心 sitemap 或现有 `/sitemap-index.xml` 写进 `robots.txt`。从 `robots.txt` 去掉原来的 `Sitemap: https://tgsearch.app/sitemap-index.xml` 声明。现有完整 sitemap-index 仍生成，供其他用途。
6. 本节点开独立 PR，不合并、不部署。站点上线前不要用 Search Console API 提交新 sitemap；合并部署后只向 GSC 提交核心 sitemap，并停用已提交的完整 sitemap-index。
