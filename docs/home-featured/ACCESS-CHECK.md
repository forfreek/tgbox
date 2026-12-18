# 现有 Admin 执行位置可达性实测

2026-12-19。用户明确同意现有只读探针短时0→1→0，最长10分钟。独立工作树 C:/Users/123/.codex/worktrees/home-featured-access-check/tgbox，分支codex/home-featured-access-check，依赖发布记录#190/fb6e014。无新业务代码/依赖/Worker/Namespace/调度，没有生产D1写入或精选KV发布。

## 实际证据

开启读回UTC2026-12-18T18:20:57.785Z（北京时间19日02:20:57），恢复读回18:25:36.205Z，两个读回间隔278420ms（4分38.42秒），在授权10分钟内。单次现有*/5 Cron日志时间18:25:15.148Z，Admin版本c3bb4273-0bc8-4ae7-bf27-ad12fcd7e1b6，结果reachable：

| 公开路径 | HTTP | challenge | HTML | matches |
| --- | --- | --- | --- | --- |
| / | 200 | false | true | true |
| /zh-hant/ | 200 | false | true | true |
| /en/ | 200 | false | true | true |

实际函数完整读取正文（每次8秒/2MiB上限），验证唯一语言容器、合法非空构建标记与对应canonical。本次不是本地模拟，不使用特殊访客HTML、WAF例外或放宽原请求参数。仅确认该Admin执行位置在本次时点可正常访问首页；没有与可信候选的预期build ID逐项比对，不能当作严格清单确认或自动化闭环已经完成。

配置API在开启与恢复时均逐项比较其他绑定元数据，otherBindingsSame=true；密钥按现有绑定继承，不读取其值。最后另一次独立GET确认HOME_FEATURED_CONFIRM_PROBE_ENABLED=0、HOME_FEATURED_JOBS_ENABLED=0。恢复后的Admin版本bc0b0f59-3c25-4072-8c08-b3bc58fa1544，100%流量；变量切换生成版本，不是部署新业务代码。D1另独立读回revision7/generation0/原active featured-8357d65d-734b-4730-8004-0b9bfcbc09b5/enabled0保持。未改Bot Fight/WAF、AI配额、仓库确认变量或安装常驻任务。

私有原始开启/日志/恢复结果位于 C:/Users/123/tgbox-backups/2026-12-19-home-featured-release/admin-access-proof.json。只提交必要汇总，未提交原始日志/密钥/业务备份。监督循环以7分钟为恢复前时限，finally恢复并独立核对；临时监听进程已退出。

## 执行问题与复用规则

1. 本地Wrangler tail在本网络连接超时，不能作为这次云端证据。CLI --sampling-rate 1也会报错（需要严格小于1）；去掉该选项仍因网络失败。随后使用已经启用的Cloudflare持久日志API，不加tail Worker或其他资源。
2. settings PATCH对inherit的version_id只接受字面latest，具体UUID返回400/10057，尽管通用OpenAPI描述允许其他版本。前期失败没有改变探针；另GET确认0。修正前先确认最新上传版本等于当前唯一服务版本，再继承原绑定，只覆盖探针变量。成功开启与恢复都验证其余绑定一致。
3. 首次用于验证日志查询能力的20分钟跨服务needle搜索返回空事件，统计rows_read9132890/bytes_read1742812020；这是日志查询扫描统计，不是D1访问、模型usage或账单，不据此推算费用。之后发现并验证$metadata.service值tgbox-admin/dataset cloudflare-workers，按Admin+开启后时间窗口过滤；最终单次结果查询统计rows_read37076/bytes_read26890521。后续直接使用已验证的服务/数据集过滤，不复用广泛搜索。
4. 探针函数没有访问D1/KV绑定，但三个公开首页请求仍经过Web、每首页至多一次KV；同Cron既有任务仍可能运行，不能把整个Cron计费写成0。

## 验证范围与下一节点

本次只有必要的真实云端执行、日志读取、变量恢复/其他绑定比对和D1控制行读回，没有重跑上游单测/全仓回归。三语完整客户端HTML上一节点已验证，后台真实认证、三端与规模性能等原待办保留。

下一节点在既有CI/主D1/Admin Cron内开发可信非活动候选暂存→严格线上证明→完整读回/CAS确认，继续复用不可变来源/变化增量，不再为确认搬运整HTML或每次全量写入。须绑定当前真实部署、保持旧任务/并发栅栏与失败隐藏；候选暂存不是激活，不能只挪active指针。未实现前精选、推荐任务、自动确认均保持关闭。云端可达结果不代表全球永久可达或Bot Fight不会再挑战。
