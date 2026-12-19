# CI到Admin严格确认首次真实贯通

2026-12-19。沿用已授权的受控发布，精选/推荐任务保持关闭。独立记录工作树 C:/Users/123/.codex/worktrees/home-featured-confirm-verified/tgbox，分支codex/home-featured-confirm-verified；main ca1e7b0c7b80d19618dfdd3c9dd3b7724d45d36d。#194以核准head4fd4700普通合并，树f1c8936bb15ca0088071b1b181b02c28d5f612d7与预检一致；没有新增迁移或重跑源码测试。

## 实际发布与证据链

Admin首次排队50443930596被同并发组repository_dispatch替换，未误报部署成功；重发[50444217786](https://github.com/forfreek/tgbox/actions/runs/50444217786)实际Deploy Admin成功，修补版本432e4317-038b-4463-a6df-2bbc6e191de7。原D1/KV保持，确认/诊断/任务先读回0。主站push50443915171成功，但真实暂存另用下面同次明确工作流，避免混用产物。

CI候选入口短时1，[50444511038](https://github.com/forfreek/tgbox/actions/runs/50444511038)实际Deploy web及Stage trusted featured candidate均成功，旧直接确认及大HTML包跳过；监督finally将CI入口恢复0，另读回0。未修改Bot Fight/WAF或用户AI配额，也未安装后台程序。

同次artifact、D1证据及Worker API一致：

| 证据 | 实际值 |
| --- | --- |
| 部署/候选ID | featured-ca7be7d1-a757-4a1f-babb-33dc7c82e7af |
| 源码 | ca1e7b0c7b80d19618dfdd3c9dd3b7724d45d36d |
| Web版本 | 31ed3c88-7bdc-4893-b6f6-81d1ecb214aa，100% |
| manifest SHA256 | 66fb76f6ed63747c5cb9067347a6615502664e4f222f04221816b54411dafd1e |
| 投影SHA256 | c5d8b986a64e138ba5506c5be399488ee9c737f9c4f0b2959ec14049c95839f2 |
| 语言详情总数 | 6267 |

CI完成后独立查到pending/attempts0、expected revision7、原active8357d65d，部署尚未confirmed，控制行未变。随后才短时打开Admin确认：开启读回UTC04:43:56.483，恢复读回04:45:35.204（北京时间12:43:56—12:45:35），间隔98.721秒。metadata继承前确认latest与当前唯一服务版本一致，仅覆盖确认变量；开启和恢复的其他绑定元数据比较均一致，不读取密钥值。

## 首次自动确认结果

现有*/5 Cron在04:45执行，服务版本78f8e59a-a7d0-41a6-b3dc-bb46e58336b1，日志04:45:16.609记录home-featured-confirmation confirmed及同候选ID。数据库confirmed_at=1797655516434；candidate confirmed/attempts1/lease为空，active切为该ID，revision7→8，generation0和enabled=false保持。实际切换由消费者代码完成，没有手工改active、伪造成功或跳过两轮三语严格证明。日志只检索已验证的Admin服务/数据集与开启后窄时间窗。

最后独立API读回：Admin确认/诊断/任务全部0，恢复版本1e2377f4-4d5d-4aa6-b8bf-318d290f66f0；仓库CANDIDATES和MANIFEST均0。没有生成或发布精选KV，精选展示没有开启。关闭演练开关后不会持续自动处理后续构建，正式运营需另行决定启用时机，不能称已全天候运行。

新投影parent仍是原活动8357d65d，实际写变化行5580、删除标记195；旧基线后大量头像版本已变化，不是小增量样本，不声称几千行全省或实际账单下降。先前518850af候选不被改写、延长或用于新版本证明；过期后按既有清理策略回收，不为此额外修改生产历史。

## 独立页面复核与限制

本机4请求并行正文下载曾超时，不当成功证据。改串行IPv4/HTTP1.1/压缩后，三个规范首页完整下载、curl退出0，均200/canonical正确、build为本次候选、精选section隐藏，发生在确认完成之后。私有原始回执/manifest/开启恢复/API状态/日志及HTTP汇总位于 C:/Users/123/tgbox-backups/2026-12-19-home-featured-confirm-verified/，未上传正文、凭证或业务备份。

本节点只做必要真实发布、同次证据、首次Cron确认、恢复和独立读回/页面核验，没有重跑20项源码回归或全仓。代码修补此前20项及CI已通过。此次证明现有CI→主D1候选→Admin两轮严格证明→CAS→读回真实贯通一次，不需要新增本机常驻环境。

仍待：真正无变化复用/自然小变化生产样本、开启展示前真实后台/手机触摸/无限滚动验收、撤销时限及TTFB/LCP/CLS/INP/CPU/KV/D1规模数据。本次日志查询耗时/扫描统计不是Worker CPU或D1账单，不能替代性能数据；不因本次确认成功直接开启精选。没有Cache API或资源/额度变更。
