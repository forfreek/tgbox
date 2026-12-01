# Google 核心收录项目记忆

核验日期：2026-12-01。

- 决策：先只优化 Google。用谷歌专用指令限制非核心功能页，不用 `robots.txt` Disallow 或通用 `robots` noindex 做这条新限制。其他引擎仍可抓取这些公开页面。
- 核心范围按页面类型划定，三种语言一起留，沿用现有 hreflang。关于页留在核心；隐私政策不进核心。英文 `/en/help/telegram-chinese-language-pack/` 是 302 软跳转到简体帮助，不作为核心 loc。既有指南 sitemap 仍可能在简体/繁体帮助条目上带英文 hreflang 交替链接，未单独剥离。
- 薄列表与 `/latest/` 本来就对所有引擎 noindex，且已排除在既有分类/标签 sitemap 之外；维持通用 noindex，不要改成只挡 Google。Mini App、`/go/`、`/r/`、`/api/`、`/data/`、404 同样保持全引擎限制。
- 站内搜索 `/?q=` 已 canonical 回首页，不要给首页模板加 noindex。
- 源码入口：`apps/web/src/components/layout/Seo.astro` 增加独立的 `googleNoindex` 开关；`BaseLayout.astro` 与 `PageLayout.astro` 透传。功能页视图 `EnrollPage`、`AdvertisePage`、`DonatePage`、`LinksPage`、`RandomPage`、`PrivacyPage` 打开该开关。`AboutPage` 不加。
- 阈值 `MIN_INDEXED_LISTING_ENTRIES = 3` 继续用于薄列表的通用 noindex 和核心/完整 sitemap 过滤。
- 核心 sitemap 路径：`/sitemap-core.xml` 为索引，指向 `sitemap-core-pages.xml`、既有 `sitemap-guides.xml` 以及各 `sitemap-{kind}-{locale}.xml`。分类与指南分片本身已不含薄列表和 `/latest/`；核心 pages 分片只含 `/`、`/rank/`、`/tags/`、`/about/` 和可索引标签及分页。完整 `sitemap-pages.xml` 仍含报名/广告等页，但不再通过 robots.txt 声明。
- 合并部署后，只向 Google Search Console 提交 `https://tgsearch.app/sitemap-core.xml`；不要把该地址写入 robots.txt。已提交的 `sitemap-index.xml` 应在 GSC 中停用或删除。本次 PR 不提交、不改任何 GSC 设置，因为提交会指向尚未上线的文件。
- 回滚时：移除 `googleNoindex` 及相关 meta，恢复 robots.txt 的 Sitemap 声明，并去掉核心 sitemap 路由即可。

- 本节点独立草稿 PR #101 https://github.com/forfreek/tgbox/pull/101 ，代码 `a2e752e`，2026-12-01 交付。
