# 来源故障诊断日志发布记录

2026-12-05，Asia/Shanghai。用户明确授权“触发部署”。恢复工作树 C:/Users/123/.codex/worktrees/health-source-logs/tgbox，当前记录分支 codex/health-source-logs-release-records；实现 PR #153 与 Web 日志配置 PR #154 均已合并。下述记录取代原未合并/未部署快照，不将补齐诊断当作两次历史抓取故障已修复。

## 发布与检查

- #153 头5507180的 [Linux CI47502280825](https://github.com/forfreek/tgbox/actions/runs/47502280825)通过，合入 main7357ac0；[main CI47502831778](https://github.com/forfreek/tgbox/actions/runs/47502831778)通过。
- [首轮Web47502831830](https://github.com/forfreek/tgbox/actions/runs/47502831830)成功，但生产核对发现 Web 原先没有启用持久日志。不能把这次部署称为网站入口日志验收完成。
- #154 仅增加 Web observability.enabled=true，JSONC逐字段比较确认无其他配置修改，Biome/diff检查通过；[PR CI47502997011](https://github.com/forfreek/tgbox/actions/runs/47502997011)通过后合入 main3c0bc94。
- 最终 [main CI47503301602](https://github.com/forfreek/tgbox/actions/runs/47503301602)及[Web发布47503301657](https://github.com/forfreek/tgbox/actions/runs/47503301657)均成功。
- [Admin47502857006](https://github.com/forfreek/tgbox/actions/runs/47502857006)成功。最初Bot47502852073被GitHub共享部署队列替换并取消，未视为成功；Admin完成后重新触发[Bot47503134777](https://github.com/forfreek/tgbox/actions/runs/47503134777)成功。两者基于7357ac0；与3c0bc94之间仅Web日志配置和文档差异，无需重复部署Bot/Admin。

## 最终线上版本

| Worker | 版本 | 流量 |
| --- | --- | --- |
| tgbox-bot | 38fe88ed-5cfb-4f07-9ede-72b35ac724ae | 100% |
| tgbox-admin | 5341d02f-e373-468b-9b4e-19457265b991 | 100% |
| tgbox-web | 80d3e768-5aef-4c1b-a7c9-df4f01b97376 | 100% |

Cloudflare只读下载三端当前Worker代码，均确认包含 health_source_failure 和 health_source_recovered；不是只根据工作流成功推断代码生效。

## 生产保护与验证

部署前保存三端 settings/deployments 及Bot schedules 只读基线（工具会话内保留，未导出Secret值）；部署后全部bindings逐项相同，包括plain_text值、Secret名称和资源标识。Bot/Admin日志配置保持，Web按授权修补启用持久日志且100%采样，traces仍关闭。Bot五分钟/每小时Cron与发布前相同。AI摘要settings在本轮部署前后逐字段相同，不覆盖用户当前额度或开关；无D1 migration、配额调整或人为解除来源退避。

6项真实HTTP检查全部符合预期：首页/繁中/英文/API health为200，Bot普通GET为404，Admin entries匿名请求为Access302。Admin302不是登录后后台业务验收。

17:18:44左右的真实 GET /api/health 已在新Web版本持久日志中读回，outcome=ok，确认日志入口可查询。新Bot版本17:15常规真实Cron日志可读，来源既有冷却下6条延期，subrequests=16（<=45），hidden/restored为空。未制造生产抓取异常、未发送测试管理员通知、未触发额外模型生成；自然失败及首次恢复的完整诊断字段仍待后续真实事件验证。历史两次事故的原始具体错误不能补回。

## 恢复与边界

查询方法和安全字段见 [SOURCE-DIAGNOSTICS](SOURCE-DIAGNOSTICS.md)。按subject和告警时间找到failure，再按checkId关联backoff，恢复日志仅CAS成功后输出。留存和采样由Workers Logs负责，不承诺日志永久保存或绝对不丢失。

本记录节点仅文档，git diff --check验证；实现和配置的全仓CI、生产发布及只读验收见上文。记录PR以最新远端检查为准，不触发额外生产部署。
