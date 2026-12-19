# 收录与内容质量项目记忆

## 2026-12-19 · 决策与边界

- 用户明确不要求保留手动调整的 Google 地图，按专业判断重设计。原 [Google 收录方案](../google-seo/STATE.md) 记录 12 月 1 日的历史范围。本轮选新路径单文件以隔离旧提交，切换成功后退役专属旧分片。继续提供通用完整地图。数据量小，单文件便于逐条对照和回退，分片本身没有被证实为故障原因。
- 收录范围与提交机制分两次调整。旧模板对详情统一设置 googlebot noindex，移出地图本身不保证排除。广告资格另行管理。先用实际信息增量和风险证据验证少量页面，保护其他搜索引擎的完整入口。
- [内容工作](../content-review/PLAN.md) 和[广告接入](../adsense/DELIVERY.md) 是历史资料。当前以本次低价值反馈为复核出发点，不把任一现象称为 Google 披露的具体拒审原因。
- 来源为基线 ca28dab 的 apps/web/src/lib/sitemap.ts、lib/guides.ts、components/layout/Seo.astro、views/DetailPage.astro、layouts/BaseLayout.astro、pages/en/help/telegram-chinese-language-pack.astro 和 apps/web/test/build.test.ts。补充核验[线上核心地图](https://tgsearch.app/sitemap-core.xml)及[完整地图](https://tgsearch.app/sitemap-index.xml)。英文帮助路由声明 302，线上实测 HTTP 200 返回带 noindex 且 canonical 指向简中的跳转 HTML，不能只查状态码。
- 本地用当日 XML 快照重放。两个索引各 11 个分片，核心 431 个唯一地址全部包含在完整 6,593 个地址中。详情 6,150 个，核心中为零。两处教程语言替代指向核心清单外的同一英文跳转页。模拟平铺只保留指南与帮助日期，解析后地址集合相同，反转输入并替换其余页面日期后输出字节相同。仅为设计验证，未测试新生产路由或 Google 读取结果。
- 公开仓库不存放 GSC、GA4 和 Bing 私有报表，检查记录按日期和口径私下留存。Google 的历史抓取与当前源码分开比较。复盘按首次抓到新版建立观察窗口。

2026-12-19 [草稿 PR #204](https://github.com/forfreek/tgbox/pull/204) 仅含计划、项目记忆、状态和索引。16 个编号、文档相对链接和索引检查通过。预览 XML 为本地模拟，不作为待发布站点文件。

## 官方依据

[地图生成与提交](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [语言替代](https://developers.google.com/search/docs/specialty/international/localized-versions) · [noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing) · [AdSense 内容体验](https://support.google.com/adsense/answer/10015918) · [整站审核](https://support.google.com/adsense/answer/7584263) · [无内容或导航页](https://support.google.com/publisherpolicies/answer/11112688) · [重复内容](https://support.google.com/publisherpolicies/answer/11190248)
