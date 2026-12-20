# TGsearch 收录与内容质量状态

## 2026-12-20 · C1 文章节点

独立工作树 C:/Users/123/.codex/worktrees/tgsearch-search-bots-review/tgbox，分支 codex/tgsearch-search-bots-review，基于 main cd73464（#209 已合并），[草稿 PR #211](https://github.com/forfreek/tgbox/pull/211)，实现 137469a。新增五个搜索机器人的 60 次查询比较，数据来自用户附件并逐项重算。文章快搜优先、你搜其次、Argo 最后；机器人链接站内化，海搜直接 404 暂不链接。中文、繁中及搜索分类入口沿用现有内容架构，英文无正文不建立替代页，并修复共用语言按钮与建议的缺译链接。

pnpm check 通过，11 项任务；构建回归 107 项通过，含全站内部链接及地图关系；正文19个链接均站内，项目文档336个相对链接无缺失。没有重新发送测试词，未合并或部署；按用户指示不等待CI。下一步在正常交付发布流程核对后上线，海搜条目恢复后补站内入口，图片与地点工具仍需独立测试。详见 [C1 交付](SEARCH-BOTS.md)。

A1 广告资格仍是独立草稿 #210，不在本分支中。下面保留 S3 原交付边界。

2026-12-20（Asia/Shanghai，发布动作 UTC 12 月 19 日）· 工作树 C:/Users/123/.codex/worktrees/tgsearch-sitemap-release/tgbox · 分支 codex/tgsearch-sitemap-verified，基于 main 1cc28ce。S3 记录[已合并 PR #207](https://github.com/forfreek/tgbox/pull/207)，目标 main。

## 实际状态

#204、#205、#206 已依次正常合并 main，PR CI 与 main CI 均通过。S3 Web 发布 50506928422 成功，Worker 版本 8a5b9a7b-2372-4e2d-8497-c3a13bc14725。详见[发布记录](RELEASE.md)。

新 sitemap-google.xml 已上线并向 Google 提交成功。GSC 刷新后成功、431，两个旧核心提交已移除。旧专属文件已从生产退役，代码清理已合并发布，见 [清理说明](CLEANUP.md)，[已合并 PR #208](https://github.com/forfreek/tgbox/pull/208)，目标 main。完整地图包含 6,563 个网址，新旧核心集合均 431，集合检查通过。

## 验证与限制

- S2 定向 64 项、构建 102 项和 pnpm check 已通过，S3 复核 GitHub CI 成功。
- 新 XML 200/application/xml，核心和完整集合关系正确。主要页面及教程语言验证通过。部分匿名连接超时后地图重试恢复，详情样本重试后 200，googlebot noindex 与规范地址正确。
- 首页已是新构建，但仍有 4 张站内赞助卡片，无招租占位，未操作广告设置。
- 仅新地图提交记录保留不等于全部已收录。未变更防护、AI 配额、Admin/Bot、Secret 或新增云资源。发布流程依照已有逻辑维护构建及确认状态。
- 文档记录和私有线上证据分开保存，原工作树修改保留。

清理分支删除三个路由源及对应导出，更新构建断言。类型检查 11 项任务通过，构建回归 102 项通过（129.37 秒），固定样本与 S2 的 Google/完整网址集合精确相等且检查零冲突。清理 CI 50572324259 成功，已正常合并 main 1cc28ce，Web 发布 50572790060 成功，版本 28a73ddb-3215-4003-81c5-6a65d9cb8c22。后续继续 Google 读取与索引观察，A1 按具体广告功能核对。

清理节点 #208 和记录 #207 均已合并，最终线上核验通过。

2026-12-20 最终核验，Web 发布 50572790060 成功，旧地图样本 404，新 Google 地图 200 且 431 个唯一地址，共享地图 200。PR #208 CI 成功。后续按首次新版抓取观察收录与搜索效果。

最终核验记录见[草稿 PR #209](https://github.com/forfreek/tgbox/pull/209)，仅文档。清理版 main CI 50572790059 成功。
