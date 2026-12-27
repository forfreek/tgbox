# 主页结构诊断生产发布

2026-12-25，Asia/Shanghai。用户明确授权合并部署。代码 [PR #239](https://github.com/forfreek/tgbox/pull/239) 已普通合并 main `8c4b363`；发布记录分支 `codex/telegram-profile-diagnosis-release`，本节点仅文档。

## 发布与验证

- [PR CI51765135315](https://github.com/forfreek/tgbox/actions/runs/51765135315) 及 [main CI51765320420](https://github.com/forfreek/tgbox/actions/runs/51765320420) 均成功。
- [Web51765320438](https://github.com/forfreek/tgbox/actions/runs/51765320438)、[Bot51765329037](https://github.com/forfreek/tgbox/actions/runs/51765329037)、[Admin51765718243](https://github.com/forfreek/tgbox/actions/runs/51765718243) 均成功。依次完成Web/Bot后再触发Admin，避免共享deploy队列覆盖待运行任务。
- 三端生产版本均100%流量，Cloudflare API直接读取生产代码，均确认存在responseMediaType、exactProfileContainer、hasRateLimitText与原失败日志。生产版本以实时API/发布记录查询，不在公开文档复制账号和完整部署标识。
- 三语首页和API health共4项200，Bot普通GET404，Admin entries匿名302到Access，符合预期。匿名302不作为后台功能通过的依据。
- 已登录后台打开原ioslitmit拒绝记录，仅点击“抓取t.me”的实时预览。实际显示“公开身份可识别”、6成员和近期帖子，未复现结构异常。未变更提交审核结论、已有条目正文/摘要/锁定或发布状态；预览获取照常维护来源状态。
- 发布前Telegram111项、core259项、四包类型及格式/diff检查通过；本回执只做文档检查，不重复构建或部署。

## 配置保护

三端settings、bindings、schedules发布前后逐项比对。Bot源码仍由旧版Wrangler管理，发布把控制台Issues设置覆盖，且observability根开关规范化；发现后使用现有Worker settings PATCH恢复完整部署前observability（logs持续开启、100%采样，traces关闭，Issues开启）。该PATCH创建新的Bot版本，最终代码保留诊断补丁并100%流量。

最终三端bindings（含变量与Secret名称）、完整observability和Cron均与发布前一致；AI摘要settings逐字段一致。没有修改AI预算/启用状态、生产迁移或来源冷却值。后续Bot发布仍须比对和保留控制台Issues，不能只根据wrangler.jsonc推断生产设置。

## 排查边界与下一步

这是结构诊断补齐并上线，不等于偶发上游异常已修复。当前后台预览成功，也不能替代原Bot AMS请求的同环境复测。下次自然失败按health_source_failure的checkId读取responseMediaType与responseStructure，再确定空响应、HTML结构变化或拦截页面方向。没有制造错误请求或清除来源冷却；全局退避隔离仍作为独立修复评估。已保留的旧失败日志不会新增当时未采集的结构字段。
