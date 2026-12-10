# 首页精选生产前核验与备份演练

核验日期：2026-12-10（Asia/Shanghai）。工作树 `C:/Users/123/.codex/worktrees/home-featured-preflight/tgbox`，分支 `codex/home-featured-preflight`，基线 `fdd2c08` / #176。本次完成生产只读核验、完整备份、本地恢复与迁移演练；尚未执行生产迁移、PR合并、Worker部署、开关启用或生产KV写入。最终交付PR见 [STATE](STATE.md)。

## 生产与代码基线

- Cloudflare连接身份已核验，目标账号中主库名称/UUID与现有三个Worker配置一致：`tgbox` / `426a1d23-bde7-42fc-a5ab-e76b3b408df5`，production存储后端。分析库不在本次备份/迁移范围。
- 主库当前34份迁移，最新 `0034_manual_intro_versions.sql`；`home_featured_%`表为0，尚未应用0035–0037。检查时entries为2354；本次SQL核验均返回rows_written=0、changed_db=false。没有将“代码中默认关闭”误作生产已有精选开关。
- Web/Admin实际绑定同一主库、tgbox-media与PUBLIC_CACHE `6fa85752b8364d6fbbede7f024b1f162`，没有创建新资源。两端compatibility_date仍2026-09-15。
- 生产Web当前100%版本 `a459e003-daae-43e4-b1a2-55d3ebea4602`，部署时间2026-12-10 23:09:26；Admin当前100%版本 `41ee9360-e321-431b-af31-6e268e59068b`，部署时间2026-12-06 21:31:35。此为检查时快照，真正发布前必须重新核验。
- Admin生产尚无HOME_FEATURED_JOBS_ENABLED，现有Cron只有 `5 16 * * *`。候选源配置会新增 `*/5 * * * *`；即使精选执行开关0，仍多288次/日计划调用，但新增分支不读写精选D1/KV，也不执行模型调用。原每日SEARCH_CRON保持；未更改AI配额、预算、次数或重试限制。
- Admin生产媒体域名仍为旧r2.dev，Web/构建变量为 `https://media.tgsearch.app`。源码已对齐不代表运行配置已更新；发布后必须读回确认，再允许精选发布。现有运行时部署使用 `--keep-vars`，不得假定Dashboard变量必然被源码覆盖，更不能为对齐一个变量而清空其他配置或Secret。参考 [Wrangler配置与变量](https://developers.cloudflare.com/workers/wrangler/configuration/)。

`origin/main`重新获取仍是 `5586c6636b2b438971a1aaf9c31d88650c9cda25`，正是本专题起点；与fdd2c08做merge-tree检查无冲突，结果等于候选树。#168–#176均是未合并草稿，依赖链完整。开始时#176本次提交检查还在运行，此后不轮询；不以本地测试或上游通过替代#176的结果。

## 完整备份与恢复证明

本机私有目录 `C:/Users/123/tgbox-backups/2026-12-10-home-featured/`。目录关闭权限继承，仅当前用户和SYSTEM完全控制；SQL/SQLite/签名下载地址和业务内容均未上传GitHub。下载签名地址仅用于传输，下载后已清理临时内存引用。仓库只记录脱敏校验结果。

包含FTS虚拟表，使用D1 export API的 `sqlite3_cli_only` 完整格式，而非站点构建的表白名单导出。锁定快照书签 `000028e2-00000000-0000513d-458afe2fa739da8f60fea1913731df5f`，下载完成时间2026-12-10 23:20:55。

| 文件 | 字节 | SHA-256 |
| --- | ---: | --- |
| tgbox-full.sql | 20,905,976 | eef48152ef4826cc4276664a2706c637fb3a03d69d4753e9245e2ad4c65087de |
| restored.sqlite | 22,355,968 | e9e4ec3f5d431c0d442e83940d4c62bff132a29c7ed8d65c7659cfdcd643301b |

- 两次独立本地恢复均通过integrity_check和foreign_key_check（0违规）；53张表（含sqlite_sequence）逐行摘要全部相同。
- 导出应用/FTS表52张，结构对象99个，与未截断的生产API结构逐项一致；Cloudflare内部_cf_KV不属于官方导出的应用数据。entries与entries_fts均2354行。
- 原始SQL和restored.sqlite始终作为只读证据保留，后续迁移只操作新复制文件。最终演练再次核对restored.sqlite SHA未变。
- `sqlite3_cli_only`含虚拟表，不能原样导回D1；本次不是生产灾难恢复演练，也未创建云测试库。恢复生产仍须评估Time Travel的写入损失及停写窗口；书签受套餐保留期约束，真正迁移前刷新书签/备份。参见 [虚拟表导出限制](https://developers.cloudflare.com/changelog/post/2026-11-12-d1-export-virtual-tables/) / [Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)。

本机证据包含 `manifest.json`、`production-metadata.json`、`remote-schema.json`、`verification.json`、`replay.json`、`migration-rehearsal.json`。原始备份中有私有业务表；仅保存本机单份离线目录，没有异地副本/定期备份，不能把本次文件当永久恢复保证。

## 真实备份上的0035–0037演练

环境Windows/Node SQLite 3.51.2。按原文件顺序，每份SQL在独立本地事务中执行并登记d1_migrations，不改写迁移正文；本机辅助脚本仅操作上述目录，没有网络/生产连接。

| 检查 | clean副本 | failure-recovery副本 |
| --- | --- | --- |
| 0035→0036→0037 | 全部通过 | 0036注入故障回滚后重试通过 |
| 原51张业务/FTS表摘要 | 全部不变 | 全部不变 |
| 原99个结构对象 | 全部不变 | 全部不变 |
| 旧迁移台账/其他表序列 | 保留，仅追加3条迁移 | 保留，仅追加3条迁移 |
| 新控制记录 | revision/generation0、enabled=false、status=saved，租约/pending/published为空 | 同左 |
| 新规则/详情清单/部署清单 | 均为空 | 均为空 |
| 完整性/外键 | ok/0违规 | ok/0违规 |
| FTS完整性与MATCH | ok，Telegram匹配98行 | 同左 |
| 三份成功事务wall time之和 | 约60.4ms | 约63.5ms |

51表口径排除预期追加的d1_migrations与SQLite内部sqlite_sequence；另单独核对除迁移台账外的序列未变。AI配额/人工稿/锁定及其他旧业务内容均包含在原表逐行摘要比较内，没有恢复、提高或覆盖用户配额；神经元reservation不是实际供应商消耗。

故障注入在0036原SQL执行之后、台账写入/COMMIT之前触发；回滚后schema、控制记录及台账均与0035状态一致，再执行未改动的0036/0037成功。上述时间仅为单次本地成功事务，不含复制/全库校验/故障注入，不能外推生产窗口、CPU或分位数。

当前代码三项既有迁移测试另已运行通过。初次结构核验遇到Node SQLite对象原型和连接器显示截断差异，改为规范化对象并获取未截断API证据后99对象一致；没有修改迁移或降低校验。代码运行时的820项是上一节点历史结果，本节点没有冒称重新全跑。

## 生产输入的仅构建验证

已触发现有 [Build & deploy verify_only运行48580732542](https://github.com/forfreek/tgbox/actions/runs/48580732542)，ref=`codex/home-featured-integration`，候选提交fdd2c08，明确传入verify_only=true。

该分支工作流的生产部署、严格清单确认、清脏标记和下游通知都被 `!inputs.verify_only` 阻止；只以真实D1/R2输入构建和保存公开manifest。没有开启HOME_FEATURED_MANIFEST_ENABLED。运行结果由用户反馈，不等待/轮询，也不把“已触发”写成“构建通过”。

## 下一步：关闭态发布门槛

1. 收到#176与verify_only候选构建通过结果后，复核当前main/部署/主库迁移与新鲜备份。旧记录是时间快照，不能直接复用为写入前最终核验。
2. 按明确授权先应用主库未执行的0035–0037，核对旧业务/配额和默认关闭。禁止对分析库误用这些SQL。
3. 按依赖顺序合并专题PR；main代码合并可能自动触发Web构建部署，不能把合并当纯Git操作。Admin仅通过现有手动runtime-deploy工作流发布，保持精选执行开关0；本节点不需要Bot部署。
4. 核验Admin实际媒体来源、现有绑定/Secret/配额、Cron及Web生成路由。只有在随后明确放行清单确认与模块开启后，才验证真实推荐发布/撤销及生产指标。真实登录、手机、WorkersCPU/KV账单与现场CWV仍未完成。

关闭态发布也必须有生产写入/合并/部署授权；本次备份演练与verify_only不自动代表已授权启用功能。详细发布/回滚步骤仍以 [INTEGRATION](INTEGRATION.md) 为入口，整体生产验收尚未完成。
