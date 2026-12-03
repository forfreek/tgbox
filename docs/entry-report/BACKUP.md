# 反馈迁移前备份与恢复演练

核验日期：2026-12-03，Asia/Shanghai。用户“补齐”授权本节点备份及本地验证；没有执行生产迁移、恢复、合并、部署或资源配置变更。

## 已完成备份

- 主库：tgbox，D1 UUID `426a1d23-bde7-42fc-a5ab-e76b3b408df5`。单次完整导出于北京时间09:04:14完成发起，返回完成状态并下载，格式为 `sqlite3_cli_only`，保留FTS虚拟表及影子数据，不是build-site的九表快照。
- 对应Time Travel书签：`00001f1f-00000000-00005136-b3d126e9fecb140d620db3eb5dc800d3`，发起前读取值与导出 `at_bookmark` 相同。书签有套餐对应的保留期，不代替离线文件；真正迁移前仍须刷新书签与备份，不能永久使用本次记录。
- 私有目录：`C:/Users/123/tgbox-backups/2026-12-03-entry-report/`。目录关闭继承，仅当前Windows用户及SYSTEM完全控制；未上传备份数据到GitHub。此为本机单份离线备份，尚无异地副本或定期备份任务。
- 原始SQL：`tgbox-full.sql`，14,121,870字节，SHA256 `1a84a03c197c0dd22296240b78c1c67a40f864eece9f296c7b4cc503b21835c6`。
- 本地恢复：`restored.sqlite`，14,749,696字节，SHA256 `0f5aed3ea639bf7654631086c93454a68151e53237b79ed513d7f65db65b5fef`；独立复演文件 `replayed.sqlite`。
- 证据：`manifest.json`、`remote-schema.json`、`remote-counts.json`、`verification.json`、`comparison.json`、`replay.json`。本机辅助脚本 `verify.cjs` / `compare.cjs` / `replay.cjs` 只访问上述目录，不调用生产恢复。

## 实际验证

1. SQL成功恢复到全新本地SQLite，重新打开后 `PRAGMA integrity_check=ok`、`foreign_key_check`零违规。
2. 44张导出表包含FTS及影子表；另含SQLite内部 `sqlite_sequence`，重复恢复对比45张表的逐行摘要全部一致。71个应用结构对象的名称、类型及SQL与线上读回完全一致；Cloudflare内部 `_cf_KV` 不由官方导出保留，不属于可迁移应用备份。
3. FTS `integrity-check`成功，`MATCH 'Binance'`得到6条。entries与entries_fts均2322行；包含私有业务表，credentials 1、submissions 185、bot_users 457、orders 0。仅记录数量，不公开行内容。
4. d1_migrations共28行，最新 `0028_health_notices.sql`，反馈0029—0033未出现在备份中。
5. 09:07:39对44表计数读回：42表与快照一致；持续写入的entry_health_evidence为2518（快照2516）、health_notice_subjects为261（快照259）。`comparison.json`保留差异，该辅助检查退出1表示当前计数不同，不是完整性失败；不可宣称与09:07线上数据逐字一致。独立恢复复演于09:08:03成功，45表摘要一致，完整性/外键再次通过。

## 恢复边界与后续操作

- 本次只验证本地SQLite恢复。Cloudflare官方明确：包含虚拟表的 `sqlite3_cli_only` 格式不能直接导回D1，不得执行 `wrangler d1 execute --remote --file tgbox-full.sql`。跨D1重建需要另行准备普通表导入与FTS重建、并在隔离D1演练；本节点没有创建云资源或做该项演练。
- 保留期内生产整库灾难恢复优先使用Time Travel：先评估将丢失书签后的所有业务写入，保存事故现场、核对目标数据库，再依据明确授权在协调停写窗口恢复并验收。不要为回退新增反馈表而直接整库倒退；常规反馈回滚优先关闭功能并使用兼容Worker，保留业务数据。
- 真正发布前须重新读取恢复书签、完成新快照和校验，并确定迁移窗口；本次快照不会包含09:04之后的写入。不得用本次备份完成作为生产发布授权。
- 本节点覆盖主D1应用数据及结构；不包含分析D1、R2媒体对象、Worker部署包或Secret值，未创建异地副本，也未配置定期任务。

官方依据：[D1虚拟表导出](https://developers.cloudflare.com/changelog/post/2026-11-12-d1-export-virtual-tables/)、[Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)。

## 交付

工作树 `C:/Users/123/tgbox-entry-report-backup`，分支 `codex/entry-report-backup`，base为#120的 `d0f728c`；本节点仅提交脱敏文档，不提交SQL、SQLite、凭证或私有业务内容。文档相对链接与git diff检查另行记录，运行时代码未变更。

独立草稿[PR #121](https://github.com/forfreek/tgbox/pull/121)，首提交ab9f818；193条相对链接及git diff检查通过。原工作树与#120仅追加恢复入口，不提交其已有改动。仅文档交付，没有重复全仓运行时测试，也不沿用其他SHA的CI结果。
