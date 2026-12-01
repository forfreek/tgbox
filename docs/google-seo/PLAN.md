# Google 核心收录计划

核验日期：2026-12-01。

1. 只让 Google 收录已确认的核心页；其他搜索引擎不受这条新限制。不改对所有引擎生效的 `robots.txt` Disallow，也不用通用 `name="robots"` noindex 去新限制这些页。
2. 核心页（三种语言，沿用现有 hreflang）写入核心 sitemap：首页，类型总览，条目数不少于 3 的分类默认排序及其分页，指南索引与文章，简体与繁体帮助正文，排行榜，条目数不少于 3 的标签索引/标签页及其分页，关于页、赞助页和隐私政策。英文帮助是软跳转，不列入核心 loc。
3. 2026-12-01 范围变更：各条详情页 `/{locale}detail/{username}/` 先不让 Google 收录。对详情页使用 `<meta name="googlebot" content="noindex, follow">`，保留 canonical 与 hreflang，不加通用 `robots` noindex，以便其他引擎仍可收录。详情 URL 必须从核心 sitemap 中全部移除，不能再把含详情的完整 `sitemap-{kind}-{locale}.xml` 纳入核心索引。
4. 报名、广告、友链和随机工具页对 Google 使用 `googlebot noindex, follow`，保留 canonical 与 hreflang。2026-12-01 范围变更：赞助页和隐私政策改回给 Google 收录，去掉 `googleNoindex`，并写入 `sitemap-core-pages.xml`。
5. 分类「最新收录」排序、条目数不足 3 的薄分类/薄标签、Mini App、跳转页、API/数据、404 与已下架详情，维持现有对所有引擎的 noindex 和既有 Disallow，不改成只挡 Google。不要给首页模板加 noindex 来处理 `/?q=`。
6. 核心 sitemap 为 `/sitemap-core.xml`（索引），分片为 `/sitemap-core-pages.xml`（静态核心页与可索引标签）以及 `/sitemap-core-{kind}-{locale}.xml`（仅类型总览和可索引分类/分页）。指南仍复用既有 `sitemap-guides.xml`。不要把核心 sitemap 或现有 `/sitemap-index.xml` 写进 `robots.txt`。从 `robots.txt` 去掉原来的 Sitemap 声明。完整 sitemap-index 仍生成且仍可包含详情，供其他用途。
7. 本节点更新既有独立 PR，不合并、不部署。站点上线前不要用 Search Console API 提交新 sitemap；合并部署后只向 GSC 提交核心 sitemap，并停用已提交的完整 sitemap-index。
