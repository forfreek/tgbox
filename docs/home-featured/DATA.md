# 节点 2：契约与数据层

核验日期：2026-12-10。依赖节点 1 草稿 PR #168；本节点仅实现基础数据能力，没有接入 Cron、KV、Web 请求或后台页面。

## 实现范围

- `packages/shared/src/home-featured.ts`：复用既有 Zod，定义关闭态默认配置、规则、构建清单头/页面及三语聚合公开包。配置支持总数、轮换周期、整数类型百分比、分类上限、推广排除、有限的语言/配额补位与滚动参数；没有可关闭安全检查的配置。
- 公开包拒绝额外字段、重复 username、缺失语言、不兼容版本、超长有效期和无效时间；消费解析同时限制 256 KiB UTF-8，按既有媒体 origin 限制头像到 `/avatars/<username>.jpg`，过期/禁用返回 null。文本仍是文本，后续 HTML 生成必须转义；此校验不是 HTML 转义器。
- `packages/db/migrations/0035_home_featured.sql`：只增加 control、rules、deployments、pages 四张表和默认关闭配置，不改旧数据、设置及 AI 配额。新增表不依赖旧代码访问，应用代码可回退而保留新表；禁止为回退直接删生产表。
- 控制行共用 revision，覆盖配置及规则修改；配置版本与修订号分离。成功写入和审计记录处于同一 D1 batch。无变化配置不递增修订；陈旧修订返回 conflict。规则每资源/语言唯一，保留 username/kind 绑定，防止旧资源 ID 指向其他身份；manual 与 excluded 同槽互斥。写规则不等于资源通过安全筛选，实际候选校验在节点 3。
- 租约获取通过单条 UPDATE/RETURNING CAS 递增 generation，并记录起始 authority_checked_at 与固定 lease_until；并发获取失败不续期。配置/规则变更清掉旧租约和待发布内容。仅实现获取原语，尚无完成生成、续发、KV 写入及恢复器；不能据此宣称撤销 15 分钟上限已端到端成立。
- 部署清单保存历史身份，故意不对 pages.entry_id 添加现有 entries 外键，避免资源删除抹去发布历史；部署删除级联清单，路由身份不区分大小写。表具备 staging/确认字段，但没有激活 API 或 CI 部署回执接入；节点 7 必须补齐成功回执、完整性检查、CAS 激活和回滚同步。

## 实际验证

全部使用本地内存 SQLite 或 workerd 的测试专用 D1（database_id=local）。没有连接生产 D1/KV。

| 检查 | 结果 |
| --- | --- |
| shared 完整测试 | 11 文件，228 项通过 |
| db 完整 workerd/D1 测试 | 21 文件，124 项通过，含本节点 9 项 |
| 0034→0035 已有数据迁移 | `node --test scripts/home-featured-migration.test.ts`，1 项通过；旧 sqlite_master 定义和 entries/settings/ai_summary_settings 数据保持 |
| 类型 | shared、db 的 `tsc` 通过 |
| 格式/静态检查 | 本节点 9 个 TypeScript 文件 Biome 通过；git diff 检查通过 |

测试覆盖配置验证、规则身份及唯一性、CAS 单赢家、审计失败原子回滚、租约竞争与到期后的新 generation、大小写路由冲突、清单级联删除及公开包异常降级。首轮本节点 D1 测试因同文件状态累积失败，补充 beforeEach 显式隔离后通过；并非生产数据问题。

未验证：真实 Cloudflare 生产迁移、KV 最终一致性与悬挂写、详情页实际部署证明、HTMLRewriter、完整站点构建、前端表现及性能。上述属于后续节点，不能将数据层通过当作功能上线验收。

下一节点：实现质量/语言匹配、确定性配额、D1 待发布结果与 KV 发布器；复核规则和身份的实际安全性。后续只通过既有 Admin 认证入口调用本数据层，不能暴露公开写接口。
