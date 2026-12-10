# 首页精选状态

## 2026-12-10 节点 3a

- 当前工作树：`C:/Users/123/.codex/worktrees/home-featured-publication/tgbox`，分支 `codex/home-featured-publication`，基线节点 2 修复提交 78bf22e，依赖草稿 PR #169。
- #169 的完整 Linux CI 48476317607 已成功；修复 SQLite 查询字段的类型收窄，本地 scripts 类型与迁移测试也通过。
- 本次实现纯推荐选择器及 21 项专项测试，说明见 [SELECTION](SELECTION.md)；本节点草稿 [PR #170](https://github.com/forfreek/tgbox/pull/170)，base=codex/home-featured-data，未合并；[最新 CI](https://github.com/forfreek/tgbox/pull/170/checks) 持续核验。完整 core 21 文件/213 项通过；全仓 11 项类型任务与 scripts 类型检查通过；变更 3 个 TS 文件 Biome 及文档链接通过。
- 本地全仓格式受既有 CRLF 差异阻塞，未批量改写其他文件；新 PR 的 Linux CI 单独跟踪。
- 下一步 3b：D1 权威输入、持久化周期、结果提交、KV 和 Cron。尚未实现实际发布、首页注入、后台页面及性能验收。
- 本节点不增加依赖或云资源，不操作生产，不合并部署，不变更 AI 配额。

## 2026-12-10 节点 2

- 当前工作树：`C:/Users/123/.codex/worktrees/home-featured-data/tgbox`，分支 `codex/home-featured-data`，依赖节点 1 `codex/home-featured` / PR #168（基线 d7e5d5e）。
- 当前交付：数据契约、0035 加法迁移、配置/规则 CAS 与原子审计、生成租约获取原语、详情页清单结构；报告见 [DATA](DATA.md)。本节点草稿 [PR #169](https://github.com/forfreek/tgbox/pull/169)，base=codex/home-featured，未合并。
- 实际验证：shared 228、db 124、旧库迁移 1 项通过；shared/db 类型及变更 TS 文件 Biome 通过。没有完整站点构建或性能测试；CI 状态另记。
- 下一步：节点 3 推荐与 KV 发布；当前没有生成/写 KV/注入首页/后台页面，也没有声称撤销时限已端到端验证。
- 生产未操作；模块默认关闭，原有设置/配额和业务路由保持。
- CI 补验：ac3eb18 的运行 48475328927 在 scripts 类型检查失败，原因是迁移测试将可能 undefined 的 SQLite 结果作为 SQL 参数。本地此前只跑两包类型，遗漏 `tsc -p scripts`；本次补上运行时断言及脚本检查，后续以修复提交 CI 为准。

## 节点 1 历史边界

核验日期：2026-12-10。

- 工作树：`C:/Users/123/.codex/worktrees/home-featured/tgbox`。
- 分支：`codex/home-featured`，基线 origin/main `5586c6636b2b438971a1aaf9c31d88650c9cda25`。
- 当前节点：1，架构与任务拆分；草稿 [PR #168](https://github.com/forfreek/tgbox/pull/168)，base=main，尚未合并。
- 已完成：核对独立工作树干净基线、项目约束、Web 静态入口、Admin Cron、现有 KV、资源语言/健康字段、构建及部署流程；建立 PLAN/ARCHITECTURE/MEMORY 及索引。
- 实际验证：文档引用路径及本次 diff 检查；没有运行代码测试或构建，因为本节点不改代码/配置。没有性能、截图或移动端验收结果。
- 后续：节点 2 契约/迁移/本地数据测试，再按 PLAN 顺序；代码节点必须各建独立草稿 PR，不能往本节点塞后续实现。
- 待证明门槛：Adapter 实际生成入口及路由、D1 一致快照和旧写过期边界、部署回执与回滚同步、真实触摸、实际性能及费用。
- 生产：未迁移、写 KV、修改配置、合并或部署；AI 配额与现有业务开关均未变更。
