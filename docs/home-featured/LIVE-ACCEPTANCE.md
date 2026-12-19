# 首页精选短期线上验收

2026-12-19。用户明确授权短期试验后关闭。工作树 home-featured-live-acceptance/tgbox，分支 codex/home-featured-live-acceptance，基线 main 4fab4a3；本节点仅交付记录，无运行代码变更。

## 实际操作与关闭结果

- #195 普通合并 7bc0085，#196 调整 base=main 后普通合并 4fab4a3。实际发布 50447905605 成功，但旧活动清单不能证明新构建，因此没有直接开精选。
- [受控发布 50448668584](https://github.com/forfreek/tgbox/actions/runs/50448668584) 真实部署与可信候选暂存成功；大 HTML 包跳过，CI 生产者 finally 恢复0。新候选 featured-f2bf5ed7-c002-4e83-8f35-995a6d0ed0d5，6258语言详情，Web bfbdab53-c825-42f7-ad9c-3081ce2cfab5；Admin Cron confirmed/attempts1、活动 revision8→9。
- Admin 确认开关05:25:37 UTC读回1，其余绑定一致；确认后关闭确认、仅打开推荐任务，05:31:25读回。没有新增资源、迁移、WAF/Bot Fight或AI配额修改。
- 通过现有 Access 已认证后台操作，预览显示合格候选724；保存启用 revision10，再确认发布 generation1。D1三语各30张，authority_checked_at=1797658514380、kv_written_at=1797658515847、原validUntil=1797659414380。没有直接SQL改配置或伪造管理员审计。
- 试验后通过同一后台保存关闭 revision11，再发布 generation2空墓碑：三语均0张、published_enabled=false、kv_written_at=1797658814678。首次写入到禁用写入间隔298.831秒，约5分钟。
- 05:42:34 UTC读回Admin三个精选开关均0、其他绑定一致；恢复版本7d65a6cd-4077-4846-950d-62af1d424fb6。CI生产者和直接确认变量均0。
- 05:43:13—22 UTC三个首页实际200、规范链接正确、hero可见、服务端0卡片/模块hidden。此时页面build已变为 featured-289bb06e-534f-4941-a59c-2f69f6d0f7de，与试验构建不同，故不能将此次隐藏单独归因于禁用包传播，也不能声称测出了同构建的撤销延迟。
- 08:39:53 UTC再次独立读回：Admin三开关0，D1 enabled/published_enabled均false，generation2；revision已由其他后续操作推进至12，本节点未覆盖它。生产仍关闭。

## 实际性能与限制

[脱敏12条样本及CPU汇总](evidence/live-acceptance-20261219.json)。先前基线跨部署滚动，另存原始记录；重测基线与精选样本均为f2bf5ed7构建。基线05:29:16—05:30:08、精选05:37:16—05:38:07 UTC，每组3语言×2宽度各一次；真实网络，独立无头Edge上下文，不屏蔽第三方资源。

| 宽度/状态 | TTFB中位ms | LCP中位ms | CLS最大 | 脚本交互最大ms |
| --- | --- | --- | --- | --- |
| 390关闭 | 1198.5 | 2132 | 0 | 144 |
| 390精选 | 1174.0 | 2000 | 0 | 96 |
| 1440关闭 | 1336.4 | 2160 | 0 | 168 |
| 1440精选 | 1159.1 | 2104 | 0 | 48 |

开启组样本全部三语30张、canonical/build正确，无应用页面异常。小样本顺序、网络、广告预热和交互动作不同，不能宣称模块改善性能或现场INP达标；脚本最大Event Timing不是现场INP。没有模拟真实手机硬件、触摸或蜂窝网络。

Workers Logs按tgbox-web及三个精确首页URL、上述两个采样时间窗过滤，每组6条、sampleInterval1：关闭CPU中位1ms/最大4ms，精选12ms/最大20ms。该字段为向下取整的整数毫秒，不是浏览器ScriptDuration、日志查询耗时或D1消耗；没有做高并发或稳定分位测量。来源：[Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/)。当前不足以决定引入Cache API。

PUBLIC_CACHE原生GraphQL当日汇总：早期读333次；08:39读766次、写2次。namespace被其他功能共用，统计有延迟，不能将全部读数/差值归属精选、解释为本次账单或每页精确计费。发布账面generation1/2与2次写汇总相符，但账单归因仍有限。来源：[KV metrics](https://developers.cloudflare.com/kv/observability/metrics-analytics/)。每首页最多1次KV、访客D1为0的实现边界仍由先前原生集成测试证明。

精选稳定观测窗口总请求数0/5/4/2/2/3；额外请求来自既有广告、Bot Fight、RUM及favicon，没有推荐API或头像请求。不能声称整页动画期间网络绝对为0。模块无网络动画的隔离测试已见[本地验收](ACCEPTANCE.md)，不因其他背景请求改动这些系统。

已查看390浅色真实头像截图，真实头像可见；底部固定导航在该滚动位置叠在第二行一部分，列为真实手机/滚动复核问题，不宣称移动端完全通过。iOS/Android实机、同构建单资源撤下/禁用传播计时、现场INP和稳定CPU/KV成本样本仍待办。此次没有全仓重测或新增依赖。

私有原始HTTP/超时、构建回执、浏览器样本/截图、Admin开关记录在 C:/Users/123/tgbox-backups/2026-12-19-home-featured-live-acceptance/；公开证据不含挑战请求路径、管理身份、凭据或私有数据。初始curl英文超时明确保留，未当三语通过。

下一步先处理手机导航覆盖的复核、补同构建撤销观察；正式长期开放须另行决定，不能因本次5分钟展示成功自动恢复任务。没有追加重建来追求全绿。
