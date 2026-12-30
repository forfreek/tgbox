# 锁定人工三语正文的展示修复

2026-12-27 从 `b715136` 开发，经用户确认后合并并发布。下文时间为北京时间。

## 生产发布和只读验证

[PR #258](https://github.com/forfreek/tgbox/pull/258) 的 [CI](https://github.com/forfreek/tgbox/actions/runs/52040850072) 通过，合并提交为 `c726e41`。随后仅文档变更进入 main，首轮 [main CI](https://github.com/forfreek/tgbox/actions/runs/52042085192) 取消，运行代码相同的 `8e2fd98` [CI](https://github.com/forfreek/tgbox/actions/runs/52042478603) 通过。

| 服务 | 发布工作流 | 代码 | Cloudflare 版本 |
| --- | --- | --- | --- |
| Web | [52042085210](https://github.com/forfreek/tgbox/actions/runs/52042085210) | `c726e41` | `19f74083-c098-4873-b0d0-ed1efe129564` |
| Admin | [52042137364](https://github.com/forfreek/tgbox/actions/runs/52042137364) | `c726e41` | `7f26add7-98a1-4791-ba76-5dc0aa825d10` |
| Bot | [52042563221](https://github.com/forfreek/tgbox/actions/runs/52042563221) | `8e2fd98` | `d6844aa0-e231-4d64-827c-ae7bcc16d62a` |

三次发布成功。10:16 核对各版本均承接 100% 流量。可比的绑定名称、类型、目标、明文变量、兼容日期和标志、可观测性设置未变，未读取密钥值。Web 的远端导出和快照包含独立资格输入，构建 1,824 条，线上首页 canonical 检查通过。Admin 和 Bot 均跳过迁移。未手工写入 D1，生成开关、自动扫描、预算及重试上限与发布前相同。

- 上线后用 HTTP 读取公开页，提取简介段落并解码 HTML，统一换行后与 D1 对照。6 条样本简体、繁体、英文详情共 18/18 返回 200，canonical、人工正文标记和全文均匹配。发布前后这 6 条的公开三语、指纹、审核更新时间和锁定状态未变。
- 三个原简介为空的报告案例均显示三语正文。三语首页共 9 张对应卡片匹配正文或按展示长度截断的前缀。另三个对照样本可用于复现旧版对帖子和标签变化的错误回退。
- 简体保护样本中，3 条明确失效和 1 条身份待复核的资源页均不含人工正文标记，继续走原简介路径。1 条后台隐藏的资源返回 404。
- 后台停在 Cloudflare Access 登录页，未点验已认证页面或重新确认操作。Bot 根路径的默认脚本请求被 Cloudflare 拒绝（1010），使用普通浏览器标识的 GET 返回预期的 404 和 `Not found`。未发送 webhook 或模拟生产身份冲突。

## 问题与范围

在旧代码中，后台比对的 [source_guard](../../packages/db/src/ai-summary.ts) 不含 R2 帖子。[模型输入](../../packages/shared/src/ai-summary.ts) 包含清理后的简介、分类、标签和最多四条符合条件的帖子。v3 经过长正文格式校验后，仍用当前模型输入与发布时的指纹比较。新帖可导致后台无提示但 [快照](../../packages/snapshot/src/ai-summary.ts) 舍弃整组三语正文，网页收到空值就回退原简介或缺省提示。单改 Start 或浏览量未引起指纹变化。

线上旧版两个频道在原样重发并经站点正常构建后恢复，重发前的旧来源指纹已被覆盖。另两条只变帖子和一条只变标签的记录可以直接复现旧行为。此次提交不包含生产正文、身份清单或私有证据。

## 判定和导出

- [人工展示查询](../../packages/db/src/manual-intro.ts) 供后台和快照共用。对照审核、公开三语、锁定状态、保存的发布身份、当前身份审核、上架状态和 liveness。仅允许 active 或 unknown，拦截明确失效和当前绑定的 identity_review。对隐藏帖子开关、隐藏 ID、屏蔽词设置的变化保留人工复核。缺失或损坏的证明不会放行。
- `locked` 要求保存的来源指纹等于公开记录的指纹。之后保留原始三语，不读取最新帖子作摘要有效性判断。网页的帖子区域仍正常读取媒体。解锁的 v3 继续比较当前来源，v1/v2 的校验、机器繁转和开关保持原行为。不改变生成、配额、人工提交并发检查和撤回删除公开行的事务。
- [构建入口](../../scripts/build-site.ts) 在启用摘要时以 ID 游标每页至多 1,000 条查询 D1。主表和六列公开表的导出范围保持。单独的构建输入仅有 ID、用户名、类型、指纹、编辑版本和判定结果。[快照](../../packages/snapshot/src/build-site-data.ts) 核对公开行与资格集合，复查主库身份。私有来源、审核表、健康表不导出，资格字段不进入网页。
- [导出辅助逻辑](../../scripts/lib/summary-export.ts) 在构建结束时再次检查。有 v3 但公开导出失败、资格查询失败或两次结果不一致时中止本次构建。最终检查和实际部署之间仍有短暂时间窗口。已部署页面随下一次成功构建更新。仅靠用户名和类型无法识别完全无异常信号的同名账号易主。
- [后台](../../apps/admin/src/features/ai-summary/summary-page.tsx) 显示锁定正文的资格或复核原因。锁定、解锁、原文原指纹下的可见性重新确认、采样的身份冲突及管理员确认会为涉及的 v3 标记重建。未添加新的生产调度器。

## 本地验证

最初三组测试在旧代码均失败，分别为日常帖子、空简介后补充原文以及 approved 叠加 banned。修复后以下 192 项全部通过。各 Vitest 命令在对应包目录执行，使用 `vitest run --no-file-parallelism`。

| 目录 | 测试文件 | 通过 |
| --- | --- | ---: |
| packages/shared | src/ai-summary.test.ts、src/ai-summary-public.test.ts | 47 |
| packages/snapshot | src/ai-summary.test.ts、test/export-tables.test.ts | 25 |
| apps/ai-summary | test/admin.test.ts、test/tasks.test.ts | 72 |
| packages/db | src/health.test.ts | 22 |
| apps/web | src/lib/ai-summary.test.ts、test/ai-summary-build.test.ts | 22 |
| 根目录 | `node --test scripts/lib/summary-export.test.ts` | 4 |

覆盖独立投影和缺失证明、三语原文、连续两次快照、帖子与原简介、分类标签、Start、解锁、撤回与下架、身份与可见性、机器过期、导出竞态及私有字段隔离。首次可见性复测时夹带之前的分类和简介修改，已先发布新基线再单独改变可见性，确认原指纹不变且重建标记正确。脚本 `pnpm exec tsc -p scripts`、`pnpm exec turbo run typecheck --concurrency=2` 的 11 项任务、改动代码的 Biome 及 diff 检查通过。

使用本地 Wrangler D1、测试数据、独立公开 SQL 和 snapshot CLI 实测，正文保留且不输出资格字段。构建期间模拟撤回，末次检查拒绝发布。生产只读执行实际资格 SQL 聚合，1,845 条 v3 中 1,817 条合格锁定，27 条未上架或明确失效，1 条身份待复核。该数字是资格统计，不能推算丢稿数量。6 条只读样本经本地快照取文及语言选择验证，18 个语言版本与公开正文一致。

## 发布边界

无需数据库迁移、批量重发、改写正文或调用模型。开发阶段本地执行定向测试和类型检查，完整 CI 见上方链接。上线检查覆盖当次发布。连续更新、主动撤回与身份变更使用本地测试，未人为修改生产资源来制造样本。待后续自然发帖或编辑并完成正常构建时，再比对同一发布记录的三语详情和卡片。
