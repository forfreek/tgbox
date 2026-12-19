# 同构建禁用撤销实测

2026-12-19。用户催促继续下一步后，执行已说明的短期展示/关闭撤销验收，不长期开放。独立工作树home-featured-revocation/tgbox，codex/home-featured-revocation，依赖#200/a666198。仅真实操作和证据记录，无运行源码变更。

- 前后Web唯一100%版本始终c12e5e44-78fa-4f33-8c05-f05f391d3349，活动构建aa027ee5；开始前无运行发布，本次没有触发构建或部署Web。
- Admin只临时将JOBS从0改1，CONFIRM常开1、诊断0保持；其他绑定继承并比较一致。临时版本e470b307。使用现有Access认证后台，仅改enabled；原excludePromoted=false等运营参数原样保留，未恢复默认。
- 打开任务时现有Cron先生成关闭包generation3；后台保存enabled=true至revision15，再明确发布generation4。读回authorityCheckedAt=1797672678748、kv_written_at=1797672680223、原validUntil=1797673578748。
- 基线三次串行规范首页GET均200、同build/generation4、各30张真实服务端卡片、未隐藏，CF-Ray均LAX。之后后台保存关闭revision16并明确发布空墓碑；D1 generation5、published_enabled=false、三语均0，t0=kv_written_at=1797672914642。没有用点击/保存时间代替t0。
- 撤销后首轮三次GET均200、同build、hidden且0卡片，仍为LAX；以完整响应结束时间计，观察上界分别70.409、73.105、76.539秒。全部早于旧generation4的原validUntil，因此本次隐藏不能归因于旧包自然到期，也没有构建身份失配。本轮六次GET即停止，没有追加高频采样。
- 禁用发布后JOBS恢复0；09:36:47 UTC独立读回CONFIRM1/诊断0/JOBS0，其他绑定一致。恢复Admin版本408ad92f-01a5-445d-ad11-3452235b0f1a；Web仍同一c12e5e44版本。CI候选长期1及旧直接确认0保持。生产精选关闭，未改AI配额/WAF/资源/迁移。

[六条脱敏采样证据](evidence/revocation-20261219.json)。76.539秒是本次单LAX节点、串行采样及网络耗时下的首次观察上界，不是精确传播耗时、全球最大撤销时间或60秒同步承诺；没有采到t0到首次探测之间的状态，不能倒推那段时间一直展示旧卡片。原最长15分钟安全截止规则仍按D1权威检查时间计算，不从禁用写入重新计时。

本次证明整个模块禁用后的同构建撤销。尚未单独实测资源排除/资格失效的生产撤下，不为演练任意修改真实资源规则。冻结、离线、禁用JS已交付文档不属于新请求撤销保证。真实iOS/Android仍待人工实机确认。

必要验证只含实际后台保存/发布、D1读回、同版六次HTTP和前后Worker版本/绑定复核、证据结构/文档链接/diff；不重跑已通过源码测试。私有原始HTML、headers和control回执在C:/Users/123/tgbox-backups/2026-12-19-home-featured-revocation/，不公开管理身份、凭据或整页正文。
