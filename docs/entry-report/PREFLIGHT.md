# 依赖审查与关闭态发布准备

2026-12-03 09:14补充：集成#120已通过LinuxCI，#121完成主库完整备份/两次本地恢复，后续本地真实备份迁移演练亦通过，见[MIGRATION-REHEARSAL](MIGRATION-REHEARSAL.md)。以下表格为早先依赖预审快照，行动前重查#111—#121及后续记录PR。备份无异地副本、FTS导出不能直接导回D1；本地迁移不替代真实D1/持续峰值验收，生产发布前刷新备份并取得明确授权。

2026-12-03核验，基线#118文档头7e85185，实现/CI修补6135b44。仅源码及Git/GitHub只读审查，没有合并PR、应用生产迁移、修改资源或部署。

## 审查结论

|PR|实际base|状态/检查|
|---|---|---|
|111|main|OPEN/DRAFT，当前头b0ed8e9 CI46859066056成功|
|112|codex/entry-report-plan|OPEN/DRAFT，ad62d4b CI46862097594成功|
|113|codex/entry-report-data|OPEN/DRAFT，7562753 CI46868104315成功|
|114|codex/entry-report-api|OPEN/DRAFT，a5b2a98 CI46879214768成功|
|115|codex/entry-report-ui|OPEN/DRAFT，6965f66 CI46888240583成功|
|118|codex/entry-report-admin|OPEN/DRAFT，实现及修补6135b44 CI46931322084成功；随后7e85185只补文档，当前头检查单独核验|

#117搜索增强仍CLOSED，不属于此依赖链。核验时origin/main=7504dda；`git merge-tree --write-tree origin/main HEAD`返回合并树4d9128a4fa551ce412397908213c267fe3647d24，无冲突且未改动工作区/分支。它只证明文本可合并，不是集成测试。main移除了广告组件并改变Web构建测试；合并后的构建/测试尚未运行，不能直接套用6135b44的CI。

## 必须修正的操作认知

`.github/workflows/build-deploy.yml`监听main代码push（仅排除Markdown、docs和ci.yml等），随后导出真实D1/R2并部署Web。因此#112等代码PR合并会触发生产Web构建部署，不是无副作用的整理。此前RELEASE的“先部署Bot/Admin，再部署Web”不能在当前自动化下无条件保证。

`.github/workflows/runtime-deploy.yml`的Bot/Admin为人工workflow_dispatch，只允许main；现有analytics-migrations入口只针对ANALYTICS_DB，不能用来应用反馈主库迁移。不要为本任务自动停用部署工作流，也不要误用分析库迁移入口。

## 契约复核

- 0029/0030先建报告、身份映射及请求/proof台账；0031的事件、审计和通知依赖0029；0032索引依赖0031；0033汇总依赖事件且需要回填。当前main最高0028，专题内编号无冲突，执行前仍须重新核对实际库状态。
- API缺省设置为关闭，关闭时在访问反馈台账前返回closed；缺少Secret或配置无效无法接受报告。关闭态不能代替校验实际配置，不能假设所有环境都未启用。
- 新Bot的清理/通知消费者依赖0031/0033，即使入口关闭也处理已有报告。因此必须先迁移，再手动部署新Bot/Admin；不能只关验证码来停止队列。
- API的设置原值守卫与最终INSERT一致；Mini App签名、网站签名会话、预算、proof、blacklist和expectedUsername保护保留。管理员操作有认证/Origin检查，报告处理与审计/汇总在事务内，通知回调检查当前管理员/chat/token/有效期，不改变entries状态。
- 消息发送与D1确认无跨系统事务；sending/uncertain仍需人工复核。保留清理不能删除仍有报告的通知屏障。关闭功能不会取消已保存报告和已启动发送，回滚须考虑在途任务。
- 未发现本轮限定范围内新的确定性代码阻断问题；这不是完整安全审计，也不是合并后全量测试或生产放行。

## 可审阅的执行顺序（尚未执行）

1. 先明确授权范围：合并代码将引起Web自动部署；确认是否允许这一生产影响，以及主库备份/迁移、Bot/Admin部署、Secret/widget/CSP和真实冒烟的各项操作。没有这些授权时不合并代码PR。
2. 获授权后先核对并备份实际主库与配置，确认反馈关闭且保留原有配额；核对CI/部署队列，准备兼容回退SHA和备份恢复路径。禁止为过门槛自动扩大额度。
3. 按111→112→113→114→115→118处理依赖，保留main既有广告移除结果，重新验证集成版本。每次代码push可能进入Web自动构建队列，不能再承诺Web最后才部署；记录各实际部署SHA/版本。合并方法须保证后续PR依赖不丢失，并核对重定向后的base与差异。
4. 在新Bot/Admin上线前，按0029—0033执行已备份主库的迁移，读回表/索引/触发器及汇总一致性，记录窗口耗时；不要通过analytics-migrations执行。只可在获授权的环境进行。
5. 部署兼容Admin/Bot并保持入口关闭；核对最终Web/API/快照/Pagefind均已更新。配置配对Secret/widget及允许来源，校验真实CSP。新配置不自动启用，不自动发送真实消息。
6. 按RELEASE完成受控真实客户端、验证码、管理员消息、CPU/端到端、持续流量清理和通知积压验收。只有确认限额及剩余门槛后才决定是否开启。

## 当前未放行项

合并后整体验证、实际备份/恢复与迁移窗口、真实Secret/widget/CSP与Telegram三端、真实CPU/网络分位、持续峰值及忙碌cron下清理/通知积压尚未通过。低subject的读行数不能外推到全站规模。关闭态可以控制业务入口，但合并/部署本身仍是生产操作。
