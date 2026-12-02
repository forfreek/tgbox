# 与main的隔离集成验证

2026-12-03，工作树C:/Users/123/tgbox-entry-report-integration，分支codex/entry-report-integration。基线#119文档头b746447，在此独立分支本地合入origin/main=7504dda，合并提交69a9ef8。没有更新main或前置分支，没有合并GitHub PR，没有生产操作。

## 组合范围与审查

- main已有Adsterra Social Bar/TinyAdz移除及对应页面/构建断言被保留；反馈分支已有ReportEntry按交互加载、SearchDialog以及首屏模块约束被保留，不恢复已删除广告。
- 自动合并涉及DetailPage.astro、build.test.ts和INDEX，无手工丢弃任一边内容。合并提交的两个父节点是b746447和7504dda；origin/main后续若变化，结论需重新核验。
- 本PR基于#119，所以差异会包含main已经发布的广告删除及其文档；这些来自main，非新增广告业务范围。依赖顺序仍保留#111—#119边界，不通过覆盖旧工作树完成集成。
- 迁移0029—0033、反馈默认关闭/身份/配额/原子审计/通知屏障不变；CI并行度修补保留。没有修改自动部署触发器或任何实际Secret/数据库/额度。

## 验证计划与结果口径

1. frozen-lockfile安装、全仓串行类型与测试，Linux完整CI；Windows全仓check既有换行差异按实际记录，不批量重排无关文件。
2. Web构建契约确认被移除广告不出现、反馈/搜索两岛仍按交互加载，静态分发与API边界保持。Admin本地生产构建。
3. 使用项目反馈Playwright夹具，在loopback、模拟供应商/Telegram下检查用户提交/规则开关/窄屏；Browser插件缺失，使用已安装Edge，不访问生产或安装新浏览器。
4. 每个结果绑定集成SHA；前置6135b44 CI不代替本分支验证。失败保留日志、修补再测，不通过改断言/跳过来放行。

当前具体运行结果见STATE，尚未据本文件作生产放行。真实CPU、互联网延迟、三端真机、CSP/widget、持续清理与通知积压、生产备份和迁移窗口仍留RELEASE/PREFLIGHT门槛。

首轮本地全仓类型11/11和Admin构建通过；Web458通过/1项链接遍历超时导致全仓测试中止。测试已缓存同次构建内重复目标的existsSync，原5秒超时、每页链接和缺失列表断言保持；完整回归结果后续追加。
