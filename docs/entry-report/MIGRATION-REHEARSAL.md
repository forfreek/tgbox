# 主库备份上的本地迁移演练

核验日期2026-12-03，Asia/Shanghai，完成时间09:14:39。用户“下一步”推进可逆的本地发布准备，本节点未进行生产操作。

## 范围与方法

工作树C:/Users/123/tgbox-entry-report-rehearsal，分支codex/entry-report-rehearsal，base为备份#121的36fb31f。从[BACKUP](BACKUP.md)的restored.sqlite分别复制两个全新本地文件，按0029→0030→0031→0032→0033执行；每份migration用独立事务并登记本地d1_migrations，开启foreign_keys。使用实际迁移SQL，不改写迁移，也未修改备份原件。

环境为Windows、Node内置SQLite 3.51.2；未通过Wrangler或远端D1执行，不能将本地SQL/事务兼容性结果称为生产D1验收。私有演练脚本、数据库和JSON证据均在C:/Users/123/tgbox-backups/2026-12-03-entry-report/，没有提交业务行数据。

## 实际结果

|检查|原始生产备份场景|回填场景|
|---|---|---|
|已有反馈|0|0030后仅本地插入pending/resolved/dismissed各1条|
|0029—0033本地累计耗时|34.325 ms|39.418 ms|
|旧表内容摘要|43张业务/FTS表全部不变|全部不变|
|旧结构|71对象名称/类型/SQL全部不变|全部不变|
|新增结构|26对象|26对象|
|迁移台账|28→33|28→33|
|反馈事件/汇总回填|0条/空汇总|3条，pending/resolved/dismissed各1，web2/miniapp1|
|插入→处理→审计→删除|事件、汇总、审计、级联通过|通过且原有3条汇总保持|
|冒烟事务回滚|原有业务数据摘要保持|保持|
|完整性/外键/FTS|ok/零违规/通过|ok/零违规/通过|

43张旧表不含预期变更的d1_migrations，也不含SQLite内部sqlite_sequence；与BACKUP的44张导出表/复演45张的口径区别明确。迁移耗时为每份本地事务加台账登记的wall time总和，仅单次样本，不含复制/校验/网络，不外推生产窗口、CPU或P95/P99。三条反馈为合成测试数据，不能当持续峰值或大规模回填验收。

原始SQL的SHA256仍为1a84a03c197c0dd22296240b78c1c67a40f864eece9f296c7b4cc503b21835c6，原始恢复库仍为0f5aed3ea639bf7654631086c93454a68151e53237b79ed513d7f65db65b5fef。本地证据migration-rehearsal.cjs、migration-rehearsal.json、migration-clean.sqlite、migration-seeded.sqlite保留在私有备份目录。

## 下一节点

交付独立草稿[PR #122](https://github.com/forfreek/tgbox/pull/122)，base为#121，首提交cf840ef；仅脱敏文档，私有证据不入库。文档本地相对链接和git diff检查通过，未为文档节点重跑全仓运行时测试。

本地迁移兼容性准备完成。生产关闭态发布仍须明确授权：依赖PR合并会触发Web部署；需刷新备份/书签、核对实际迁移编号，迁移后再部署兼容Bot/Admin。生产配置/Secret/widget/CSP、真实CPU、持续峰值及Telegram三端和真实管理员消息均未验收。未创建云测试库、未做D1灾难恢复演练，未新增容器或修改额度。参照[PREFLIGHT](PREFLIGHT.md)及[RELEASE](RELEASE.md)。
