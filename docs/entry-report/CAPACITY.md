# 负载评估记录

核验日期：2026-12-02（Asia/Shanghai）。本记录是前序会话只读 Cloudflare 查询和源码检查的留档，不是压测报告。

## Workers 指标

Cloudflare GraphQL `workersInvocationsAdaptive`，窗口 `[2026-11-24T16:00:00Z, 2026-12-01T16:00:00Z)`，即北京时间 11 月 25 日零点至 12 月 2 日零点。按 scriptName/status 聚合。CPU 为成功状态分组的分位数，API 内省确认单位为微秒，下面除以 1000 转毫秒。

| Worker | 全状态调用合计 | 成功 CPU P50 ms | 成功 CPU P99 ms | scriptThrewException | clientDisconnected |
| --- | ---: | ---: | ---: | ---: | ---: |
| tgbox-web | 1471 | 10.338 | 35.789 | 0 | 24 |
| tgbox-bot | 4367 | 22.220 | 84.018 | 8 | 0 |
| tgbox-admin | 12904 | 5.251 | 34.727 | 0 | 16 |
| tgbox-ai-summary | 2187 | 7.903 | 74.000 | 0 | 0 |

查询说明：`sum { requests errors }`、`quantiles { cpuTimeP50 cpuTimeP99 }`、`dimensions { scriptName status }`，filter 包含上述四个 scriptName、datetime_geq/datetime_lt，limit=100。本窗口返回七个分组，无截断。此数据为平台自适应聚合统计，可能随采样/窗口不同变化。原始返回只在本会话工具记录，未另存完整原始 JSON。

线上设置 GET 对 Web/Bot/Admin 返回 `usage_model=standard`；未返回 assets/limits，不能用缺失字段证明线上静态路由或 CPU 配置。未单独读取账户订阅，不将该字段当作完整套餐核验。Bot 八次异常未查日志/根因，不归因为容量不足。

## 架构判断

- 当前工作树与健康通知发布工作树配置均为静态资产优先，`run_worker_first` 为 `/api/*`、`/r/*`。这是源码配置证据；本节点未抓取线上各路径分流/缓存命中率。
- 静态请求量不计入上述脚本调用统计，不能把 1471 当作站点全部请求/PV，也不能从 CPU 分位数推导服务器剩余百分比。
- Workers 适合轻量 API；当前没有增加 Containers 的证据。重点评估 D1 查询/写放大、同步通知、重试和内容增长后的全站构建。
- 历史构建记录 `C:/Users/123/tgbox-build-media/docs/build-media/SCALING.md`（2026-11-20）曾测得 1959 条公开条目、10659 静态文件及全量快照/索引生成；仅历史风险入口，不当作当前条目数、当前产物规模或现行套餐上限。

## 未验证与后续测量

- 峰值每秒请求、路径分布、CPU 总量/内存、端到端延迟、缓存命中、D1 慢查询/读写行数及当前套餐/配置上限未形成完整容量审计。
- 没有压测，不承诺最大并发或可容纳条目数；7 天总量低不能排除短时峰值。
- 节点 5 对新增反馈做隔离环境对照测量，报告有/无验证码、成功/重复/超限、通知失败场景。Bot 异常调查作为独立问题，不在本计划自动修复。

参考：[Workers 指标](https://developers.cloudflare.com/analytics/graphql-api/tutorials/querying-workers-metrics/)、[静态资产](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)、[D1 限制](https://developers.cloudflare.com/d1/platform/limits/)、[Containers](https://developers.cloudflare.com/containers/)。所有易变限制实施前复核。
