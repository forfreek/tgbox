# 首页精选后台：6a 数据与权限边界

2026-12-10。工作树 `C:/Users/123/.codex/worktrees/home-featured-admin/tgbox`，依赖节点 5 / PR #173（用户确认 CI 通过）；无生产操作。

节点 6 拆为两个依赖交付：6a 认证 server-function 定义、配置/规则保存、有界资源搜索和状态 DTO；6b 单页面标签页、客户端验证、人工/禁止管理、三语预览、候选数/来源、重算和发布操作。先验证管理端写入和数据口径，再开放 UI。当前没有声称后台页面、预览、发布按钮或真实受认证 HTTP 端到端验收已完成。

- `apps/admin/src/functions/home-featured.ts` 的 GET/POST 统一接入现有 adminMiddleware，沿用 Access/Telegram/localhost dev 规则；POST 另校验 Origin 等于请求 origin，缺失/不同来源均拒绝。响应 no-store，不新增公开 API 路由或认证绕过。
- server 层使用 strict Zod 契约复用 shared 配置/规则范围：完整配置写入，数值/配额前后端共同契约准备；拒绝多余 actor 等字段，actor 只从认证 context 取。配置保存保留 saved/unchanged/conflict；规则未应用报告 not_applied，不把重复操作伪称冲突。使用既有 D1 CAS/审计，不调用 KV、推荐计算或构建。
- 状态明确投影 revision/config、生成/最后确认写入版本、确认时间、安全检查时间、下次轮换和部署 ID；不返回 lease/mutation token、pending 或异常文本。最后确认公开包使用原有 schema/媒体/部署/有效期校验，非法/过期返回 null；confirmedMatchesSaved 表示其与保存版本是否匹配，不能充当全球 KV 同步证明。
- 规则/搜索每页最多 50 项，以第 51 项表示 hasMore，offset 限 60000；查询字符串 2–80 字，SQL bind + instr 实现字面子串，百分号/引号不扩展为 SQL 或 LIKE 通配。搜索 DTO 不泄露整行私有字段。列表分页不是跨请求一致快照；写入仍必须以配置 revision 进行 CAS。
- 缺少迁移/control 时明确失败，不恢复默认启用状态。server-function handler 将内部错误归一化，不返回数据库细节。
- server-function 需要 6b 页面导入后才形成完整后台用户入口；本节点没有临时公开测试端点。认证接线作源码检查，既有认证测试随 Admin 全量回归；真实带认证浏览器/HTTP 流程留 6b，不把 helper 单测冒称权限端到端测试。

测试：`src/server/home-featured.test.ts` 覆盖非法命令写前拒绝、伪造 actor、CAS 状态、规则未应用、字面绑定/分页/私有字段投影、缺失 control 及查询范围。数据库真实 CAS/审计回归复用 db 专项。最终计数/构建和 PR 见 STATE。

6b 仍须完成：恢复默认值只改草稿；预览无任何发布副作用；相同选择策略与人工溢出提示；候选/来源统计；POST 发布的幂等与并发门禁；已确认写入/等待传播/失败状态；页面加载/冲突刷新和组件测试。不得为了 UI 开启生产开关或绕过真实详情部署清单。节点 7 保留部署回执、迁移与性能/费用/真机门槛。
