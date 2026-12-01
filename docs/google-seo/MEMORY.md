# Google 核心收录项目记忆

核验日期：2026-12-01。

- 决策：先只优化 Google。用谷歌专用指令限制不希望 Google 收录的页面，不用 `robots.txt` Disallow 或通用 `robots` noindex 做这条新限制。其他引擎仍可抓取这些公开页面。
- 核心范围按页面类型划定，三种语言一起留，沿用现有 hreflang。目录页保留给 Google：类型总览、条目数不少于 3 的分类默认排序及分页、排行榜、条目数不少于 3 的标签及分页；首页、关于页、指南/博客、简体与繁体帮助正文、赞助页和隐私政策也留在核心。英文 `/en/help/telegram-chinese-language-pack/` 是 302 软跳转到简体帮助，不作为核心 loc。既有指南 sitemap 仍可能在简体/繁体帮助条目上带英文 hreflang 交替链接，未单独剥离。
- 2026-12-01 范围变更：先不让 Google 收录各条详情页。原因是先收紧条目页，目录页和指南等仍希望被 Google 发现。详情页打开 `googleNoindex`，不加通用 `robots` noindex。完整 `sitemap-{kind}-{locale}.xml` 仍含详情（完整 sitemap-index 也不再写入 robots.txt）；核心索引改为指向不含详情的 `sitemap-core-{kind}-{locale}.xml`。
- 2026-12-01 范围变更：用户确认赞助页 `/{locale}donate/` 和隐私政策 `/{locale}privacy-policy/` 也给 Google 收录。已从 `DonatePage`、`PrivacyPage` 去掉 `googleNoindex`，并把这两种页面的全部语言版本写入 `sitemap-core-pages.xml`。
- 薄列表与 `/latest/` 本来就对所有引擎 noindex，且已排除在既有分类/标签 sitemap 之外；维持通用 noindex，不要改成只挡 Google。Mini App、`/go/`、`/r/`、`/api/`、`/data/`、404 与已下架详情同样保持全引擎限制。
- 站内搜索 `/?q=` 已 canonical 回首页，不要给首页模板加 noindex。
- 源码入口：`apps/web/src/components/layout/Seo.astro` 增加独立的 `googleNoindex` 开关；`BaseLayout.astro` 与 `PageLayout.astro` 透传。功能页视图 `EnrollPage`、`AdvertisePage`、`LinksPage`、`RandomPage` 以及详情页 `DetailPage.astro` 打开该开关。`AboutPage`、`DonatePage`、`PrivacyPage` 和目录页不加。
- 阈值 `MIN_INDEXED_LISTING_ENTRIES = 3` 继续用于薄列表的通用 noindex 和核心/完整 sitemap 过滤。
- 核心 sitemap 路径：`/sitemap-core.xml` 为索引，指向 `sitemap-core-pages.xml`、既有 `sitemap-guides.xml` 以及各 `sitemap-core-{kind}-{locale}.xml`。核心分类分片只含类型总览和可索引分类/分页，不含详情、薄列表和 `/latest/`。核心 pages 分片只含 `/`、`/rank/`、`/tags/`、`/about/`、`/donate/`、`/privacy-policy/` 和可索引标签及分页。完整 `sitemap-pages.xml` 与完整 kind 分片仍含非核心或详情 URL，但不再通过 robots.txt 声明。
- 合并部署后，只向 Google Search Console 提交 `https://tgsearch.app/sitemap-core.xml`；不要把该地址写入 robots.txt。已提交的 `sitemap-index.xml` 应在 GSC 中停用或删除。本次 PR 不提交、不改任何 GSC 设置，因为提交会指向尚未上线的文件。
- 回滚时：移除 `googleNoindex` 及相关 meta，恢复 robots.txt 的 Sitemap 声明，并去掉核心 sitemap 路由即可。

- 本节点独立草稿 PR #101 https://github.com/forfreek/tgbox/pull/101 ，首次代码 `a2e752e`，2026-12-01 交付。详情页移出核心收录的后续提交为 `cd15216`。赞助页和隐私政策改回核心收录的后续提交为 `b982490`。
