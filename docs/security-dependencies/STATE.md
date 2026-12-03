# 当前状态

2026-12-03。工作树`C:/Users/123/tgbox-security-baseline`，分支`codex/security-dependency-baseline`，base=main `ad1c54192f81fdb200dfc10e19b7c7cf295195d8`。

阶段1基线与回退方案已整理，独立草稿[PR #129](https://github.com/forfreek/tgbox/pull/129)，base=main；创建头aa6c64c，0ee1f9e的[Linux全仓CI 47051037928](https://github.com/forfreek/tgbox/actions/runs/47051037928)已成功（2026-12-03），此后补记录提交只改文档；不将该结果冒称为其他SHA的执行。仅新增专题文档和总索引，不升级依赖、不改运行时/工作流、未合并或部署。告警62条仍开放。

实际验证及失败见[BASELINE](BASELINE.md)：原锁安装成功；类型11/11（10缓存），lint及脚本类型/21项测试通过，Admin构建及Bot/AI dry-run通过。Windows check有原有CRLF格式失败；全仓测试首轮Web摘要构建180秒超时，458项通过；隔离补跑摘要8项通过，未改门槛。analytics补验39通过/1原有跳过。main原SHA的Linux CI成功。

阶段1已完成；下一步等待用户指示，尚未开始阶段2。后续按[PLAN](PLAN.md)先处理后台Critical；生产放行前按[ROLLBACK](ROLLBACK.md)补齐真实部署版本与资产回退核验。当前代码SHA不代表已确认生产版本。
