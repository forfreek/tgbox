# Admin严格候选确认消费端

2026-12-19。工作树home-featured-confirm-consumer/tgbox，codex/home-featured-confirm-consumer，依赖#192/595955f。代码节点完成消费者，不代表已经生产部署或完成真实CI端到端验收。

独立HOME_FEATURED_CONFIRM_ENABLED默认0，复用现有五分钟Cron，不依赖推荐任务开关；默认关闭不访问D1/网络。每次最多读一个有效pending候选，原子比较attempts及租约后认领，租约3分钟、最多3次。0041仅增加租约字段，0040/0041尚未生产迁移。

运行时校验证据版本、站点/媒体来源、真实Worker版本UUID与manifest摘要格式、候选ID/创建时间/有效期、部署元数据和expected revision/active。完整解析不可变来源/增量投影，逐卡原schema/身份/头像来源及重复键/路由检查，规范排序摘要必须与CI证据一致；单卡≤2048字节，投影正文≤8MiB是本节点的内存安全预算，不是性能最优值。更大合法清单会安全拒绝，需要后续测量并同步生产者预算/流式核验方案，不能通过临时放宽限制上线。

复用原严格probeFeaturedBuild：两轮三语、精确预期build ID和canonical、25秒/单正文2MiB，挑战/旧HTML/重定向均不能证明。该探针独立于之前只检查非空build ID的诊断。成功后D1 batch事务依次标记部署、以revision/active/租约/有效期守卫切换活动指针并清旧生成任务、标记候选confirmed，最后同批读回。条件更新0行本身不会触发事务回滚，因此代码检查确认行变化及读回；失去栅栏/到期不能激活，即使部署标记已写也不是活动指针。

无效证据/投影/旧revision立即拒绝；网络或挑战保留pending有限重试，第三次失败拒绝。最终提交重新检查有效期/租约，证明期间状态变化仍不能覆盖新状态。函数不生成推荐、不写KV、不新增访客接口，不重新写详情投影。部署证明依赖可信CI入队和本次精确HTML标记，不额外给Worker注入Cloudflare管理API凭证。

必要验证18项通过：真实D1运行时13项（成功6次HTTP、旧lease/pending失效、4种证据/摘要/投影/栅栏拒绝、过期、挑战最多3次、并发租约、最后时刻revision/有效期/租约变化、旧build）及Admin wrapper5项（独立Cron门禁和既有路径）。初次失败是测试夹具未成对设置旧lease，到期字段补齐后通过；复验不累计。Admin/db类型、Admin构建、6个变更TS/JSONC格式、生成配置确认/任务/探针0及原Cron/单KV通过；未重跑全仓。Wrangler声明通过项目types脚本生成，不手写。初次误用默认wrangler types导致字面变量/缺密钥声明，已按package types修复，不改鉴权业务源码。构建导致的无语义routeTree行尾改动未提交。

后续上线需另行授权：先0040/0041，再部署新版Admin并保持确认0，最后配置CI候选入口；真实同次CI暂存→Admin两轮证明→CAS、无变化复用和自然小变化确认是必要生产演练，尚未执行。规模/CPU/D1计量、真实后台/三端等保留待办，当前不能开启精选。若回退，仅先关CI候选及Admin确认开关、保留附加schema；已活动来源/增量集合沿原完整自有快照回退规则，不能手动挪active指针。旧CLI清理不保护0040候选，回退前必须确保没有仍需处理的候选。

D1 batch事务及0行条件更新边界按官方文档核对：https://developers.cloudflare.com/d1/worker-api/d1-database/#batch 。本节点无新依赖/Worker/Namespace/调度，不修改生产配置、迁移、Bot Fight或用户配额。
