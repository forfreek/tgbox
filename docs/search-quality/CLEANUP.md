# S3 后续旧地图路由清理

2026-12-20（Asia/Shanghai）。工作树沿用 C:/Users/123/.codex/worktrees/tgsearch-sitemap-release/tgbox，当前分支 codex/tgsearch-sitemap-cleanup，基于记录分支 ae0bc6f。前置发布事实见[记录](RELEASE.md)，该记录分支保留历史边界。

## 已满足的前提

新地图已生产发布，GSC 成功读取并发现 431，与匿名 XML 一致。两条旧核心提交已从 GSC 移除。当前线上旧专属文件仍可访问，本 PR 只准备代码退役。

## 清理内容

删除 sitemap-core.xml.ts、sitemap-core-pages.xml.ts 和 sitemap-core-[kind]-[locale].xml.ts 三个路由源，删除对应三个导出函数。构建将不再生成旧索引、旧 pages 和九个分类语言分片。完整地图的 sitemap-index.xml、pages、guides 及 kind-locale 分片继续生成。新 sitemap-google.xml 使用原有共用选择条件，地址和索引范围不变。离线检查器仍可读取历史 core 归档。

构建回归不再依赖旧核心文件。改为将完整地图网址与实际页面 Google 索引指令求交，验证与新 Google 清单相等，并断言没有旧专属 XML。首页、目录、分页、标签、详情排除、指南语言和跨构建稳定性继续验收。实际结果见 STATE。

## 发布与回退

本节点另立草稿 PR，代码清理尚未发布。线上仍运行 6d33ef1 对应的已验证版本。合并及后续部署依照授权推进。若需要回退，恢复三个路由及对应函数和测试即可，新地图提交无需变更。

后续 Google 读取检查按[计划](PLAN.md)执行。431 是发现数量，收录和排名仍需在新版抓取后观察。

清理节点为 [PR #208](https://github.com/forfreek/tgbox/pull/208)，待 CI 完成后发布，记录 PR #207 已合并。
