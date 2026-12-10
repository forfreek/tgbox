# 首页精选状态

核验日期：2026-12-10。

- 工作树：`C:/Users/123/.codex/worktrees/home-featured/tgbox`。
- 分支：`codex/home-featured`，基线 origin/main `5586c6636b2b438971a1aaf9c31d88650c9cda25`。
- 当前节点：1，架构与任务拆分；草稿 [PR #168](https://github.com/forfreek/tgbox/pull/168)，base=main，尚未合并。
- 已完成：核对独立工作树干净基线、项目约束、Web 静态入口、Admin Cron、现有 KV、资源语言/健康字段、构建及部署流程；建立 PLAN/ARCHITECTURE/MEMORY 及索引。
- 实际验证：文档引用路径及本次 diff 检查；没有运行代码测试或构建，因为本节点不改代码/配置。没有性能、截图或移动端验收结果。
- 后续：节点 2 契约/迁移/本地数据测试，再按 PLAN 顺序；代码节点必须各建独立草稿 PR，不能往本节点塞后续实现。
- 待证明门槛：Adapter 实际生成入口及路由、D1 一致快照和旧写过期边界、部署回执与回滚同步、真实触摸、实际性能及费用。
- 生产：未迁移、写 KV、修改配置、合并或部署；AI 配额与现有业务开关均未变更。
