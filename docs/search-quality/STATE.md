# TGsearch 收录与内容质量状态

2026-12-20（Asia/Shanghai，发布动作 UTC 12 月 19 日）· 工作树 C:/Users/123/.codex/worktrees/tgsearch-sitemap-release/tgbox · 分支 codex/tgsearch-sitemap-cleanup，基于记录分支 ae0bc6f。S3 记录[已合并 PR #207](https://github.com/forfreek/tgbox/pull/207)，目标 main。

## 实际状态

#204、#205、#206 已依次正常合并 main，PR CI 与 main CI 均通过。S3 Web 发布 50506928422 成功，Worker 版本 8a5b9a7b-2372-4e2d-8497-c3a13bc14725。详见[发布记录](RELEASE.md)。

新 sitemap-google.xml 已上线并向 Google 提交成功。GSC 刷新后成功、431，两个旧核心提交已移除。线上旧专属文件仍保留，代码清理已在独立分支实施，见 [清理说明](CLEANUP.md)，[草稿 PR #208](https://github.com/forfreek/tgbox/pull/208)，目标 main。完整地图包含 6,563 个网址，新旧核心集合均 431，集合检查通过。

## 验证与限制

- S2 定向 64 项、构建 102 项和 pnpm check 已通过，S3 复核 GitHub CI 成功。
- 新 XML 200/application/xml，核心和完整集合关系正确。主要页面及教程语言验证通过。部分匿名连接超时后地图重试恢复，详情样本重试后 200，googlebot noindex 与规范地址正确。
- 首页已是新构建，但仍有 4 张站内赞助卡片，无招租占位，未操作广告设置。
- 仅新地图提交记录保留不等于全部已收录。未变更防护、AI 配额、Admin/Bot、Secret 或新增云资源。发布流程依照已有逻辑维护构建及确认状态。
- 文档记录和私有线上证据分开保存，原工作树修改保留。

清理分支删除三个路由源及对应导出，更新构建断言。类型检查 11 项任务通过，构建回归 102 项通过（129.37 秒），固定样本与 S2 的 Google/完整网址集合精确相等且检查零冲突。清理尚未合并或部署。后续继续 Google 读取与索引观察，A1 按具体广告功能核对。

清理节点为 [PR #208](https://github.com/forfreek/tgbox/pull/208)，待 CI 完成后发布，记录 PR #207 已合并。
