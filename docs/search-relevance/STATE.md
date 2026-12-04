# 当前状态

核验2026-12-04。工作树C:/Users/123/tgbox-search-relevance，分支codex/search-relevance，基于main a6baef4；独立于未合并的推荐卡片视觉PR #148。

实现英文完整词交集校验，保留中文分词、英文非相邻组合、命中内推广排序。Web单测13项、Web361文件类型通过（既有keyCode提示），三语真实Pagefind回归3项通过（每项4类查询），推广排序回归进行中。

尚未合并部署。后续等待独立PR审阅；只需Web，不需Admin或迁移。源码入口lib/search-promotion.ts，真实索引测试e2e/search-relevance.spec.ts。方案见PLAN，决策及线上复现见MEMORY。


最终验收：真实Pagefind相关性三语3项+既有推广4项共7项Edge通过；Web13项单测、361文件类型、Biome及diff检查通过。未生产部署、未合并。

交付：源码8f0d64e，草稿PR #149 https://github.com/forfreek/tgbox/pull/149 直接面向main；未合并部署，下一步审阅CI与用户授权。
