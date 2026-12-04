# 当前状态

核验2026-12-04。工作树C:/Users/123/tgbox-search-relevance，分支codex/search-relevance，基于main a6baef4；独立于未合并的推荐卡片视觉PR #148。

实现英文完整词交集校验，保留中文分词、英文非相邻组合、命中内推广排序。Web单测13项、Web361文件类型通过（既有keyCode提示），三语真实Pagefind回归3项通过（每项4类查询），推广排序回归进行中。

尚未合并部署。后续等待独立PR审阅；只需Web，不需Admin或迁移。源码入口lib/search-promotion.ts，真实索引测试e2e/search-relevance.spec.ts。方案见PLAN，决策及线上复现见MEMORY。


最终验收：真实Pagefind相关性三语3项+既有推广4项共7项Edge通过；Web13项单测、361文件类型、Biome及diff检查通过。未生产部署、未合并。

交付：源码8f0d64e，草稿PR #149 https://github.com/forfreek/tgbox/pull/149 直接面向main；未合并部署，下一步审阅CI与用户授权。

2026-12-04冲突修复：main已合入视觉#148（9daef5d），仅docs/INDEX.md末尾双方新增入口产生冲突，源码无冲突。合并main保留#148与#149两条入口，推荐名称/目录动效与相关性校验并存；未合并PR或部署。

冲突修复后：搜索/排序/推荐20项单测通过，git差异检查通过；手动修改仅索引文档。GitHub CI以最新head检查为准。

2026-12-04 CI47342494784失败：新增e2e/search-relevance.spec.ts URL split数组索引可能undefined（TS2532），此前本地类型检查早于新测试文件创建，旧361文件结果不能代表最终362文件。现补空值回退，与既有E2E路由方式一致，最终类型检查待重新核验。非搜索运行时失败。

修复验证：最终362文件Web类型检查0错误/0警告（1既有提示）；Biome与diff检查通过。新head提交后等待Linux全仓CI。
