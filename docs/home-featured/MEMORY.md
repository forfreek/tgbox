# 首页精选项目记忆

## 2026-12-10 节点 2

- CI 48475328927 的 TS2769 暴露迁移脚本 SQLite 返回行键可能 undefined；绑定参数前用 assert 收窄。后续变更 scripts 必须执行 `pnpm exec tsc -p scripts`，不能只跑所属包类型及 node 测试。

- 契约放 shared，数据操作放 db；不新增第三方依赖、Worker、Namespace。加法迁移 0035 默认关闭，不复用通用 settings 无版本写入，以独立 control.revision 同时保护配置与规则。
- mutation_token 只在同一 D1 batch 内确认成功写入并写审计，避免冲突也记录成功；审计失败回滚测试通过。generation/lease 获取不是完整发布锁实现，节点 3 仍须补齐提交与 KV 竞态防护。
- 公开包 UTF-8 上限 256 KiB，有效期最长 15 分钟；单聚合 key 三语同步验证。strict schema 不接受私人字段或任意详情 URL；头像绑定消费者媒体 origin，渲染转义由节点 4 实现。
- 清单 pages 不外键关联可删除的 entries，保留部署身份历史；同部署/语言 username 大小写唯一。尚无部署成功回执与激活逻辑，禁止把建表当作已完成上线证明。
- 证据：DATA.md、shared/home-featured.test.ts、db/home-featured.test.ts 与 scripts/home-featured-migration.test.ts。shared 228、db 124、迁移 1、两包类型及 Biome 通过；真实 KV、前端与生产均未验证。

## 节点 1 历史决策

2026-12-10，节点 1。

- 最新用户第 6 节明确采用 HTMLRewriter，覆盖附件中客户端 API 增强方案；保留 Astro 静态架构，禁止全站 SSR 和轮换触发构建。
- 独立工作树、每节点独立草稿 PR，依赖堆叠；生产操作不包含在开发授权内。项目规则见根 AGENTS.md 与 `.cursor/rules/require-consent.mdc`。
- D1 是唯一权威源；PUBLIC_CACHE 复用。拟用单聚合 key 保持三语同包，避免多 key 指针多读及部分发布；访客最多一次 KV get，不查 D1。
- KV 传播无硬上限；拟用 15 分钟有效凭据与 5 分钟权威复核续发限制旧推荐的新响应时间，不把 cacheTtl 当撤销保证。旧任务覆盖无法由 KV CAS 消除；有效期不能在重试时延长。实现须通过故障测试才能确认设计成立。
- 首版静态只放隐藏容器，异常隐藏，避免禁用/撤销时无依据恢复静态旧推荐。
- approved 不是已发布详情页证明；需成功 Web 部署后的按身份清单和回滚机制，尚未实现。entries.lang 也不是完整的多语能力证据，未知必须保守处理。
- 已核对的源码证据与具体参数见 ARCHITECTURE.md；实际进度见 STATE.md，节点顺序及验收见 PLAN.md。不把设计当作已经实现或线上生效。

- 节点 1 已提交草稿 PR #168：https://github.com/forfreek/tgbox/pull/168，base=main。专题相对 Markdown 链接与暂存差异检查通过；仅文档，提交钩子确认没有匹配代码检查任务，不代表代码测试通过。

- 2026-12-10 节点 2 草稿 PR #169：https://github.com/forfreek/tgbox/pull/169，base=codex/home-featured，依赖 #168。代码提交 fedd5bf；本地验证见 DATA.md，CI 按最新提交单独核验。
