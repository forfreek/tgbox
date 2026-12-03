# 反馈功能关闭态生产发布

独立脱敏记录草稿[PR #123](https://github.com/forfreek/tgbox/pull/123)，base=main，首提交ac59955，记录工作树tgbox-entry-report-release。207条本地相对链接及git diff检查通过，仅6份Markdown；记录CI与已部署运行时SHA分开核验。11项HTTP检查后再次读回6张反馈台账均零、设置行不存在、AI配置保持。私有证据post-smoke-readback.json不入库。

2026-12-03（Asia/Shanghai）。用户明确回复“执行”，授权范围为刷新备份、依赖合并、主库0029—0033迁移及相关服务部署，反馈保持关闭。未授权开启反馈、创建Turnstile widget、设置新Secret、真实测试通知或扩额，本节点未进行这些操作。

## 备份与生产迁移

私有目录C:/Users/123/tgbox-backups/2026-12-03-release-disabled/，仅当前Windows用户及SYSTEM可访问；SQL/SQLite/完整配置元数据不入Git。首次导出轮询返回已取消，未使用该结果；重新连续轮询完成的导出及本地恢复校验成功。

- 导出完成时间09:21:36；对应书签 `00001f24-00000006-00005136-3dfc6763d1622b8dcaa31d1f640acbfb`。
- SQL为14,130,679字节，SHA256 `af3681b64a7e419cd372d6646ac4d67a8de913585a8fe09b02cb50ef83e0757e`。
- 本地恢复库为14,753,792字节，SHA256 `8d57b6bc716bfa27611aa13b27858b1dec4ac31a7f51b8e641f956d7cd35e315`。44张导出表、71应用结构，完整性ok/外键零违规。FTS全量格式不能直接导回D1，恢复边界见[BACKUP](BACKUP.md)。只有本机副本，未配置异地备份。
- 明确核对主库tgbox UUID `426a1d23-bde7-42fc-a5ab-e76b3b408df5`，迁移前台账28、待应用仅0029—0033。使用已认证的项目Wrangler4.132.0、apps/bot/wrangler.jsonc、DB绑定执行remote migrations apply，没有使用分析库迁移工作流。
- 五项迁移均成功，Wrangler分别报告SQL执行1.05/0.63/0.88/0.34/1.14毫秒；这是供应商命令执行口径，不是端到端维护窗口或CPU分位。
- 生产读回：台账29—33齐全，新增7表/14索引/5触发器共26对象；reports/events/totals/notices/attempts/proofs初次读回均零，外键无违规。

## 合并与部署

按111→112→113→114→115→118→119→120→121→122顺序逐项核对预期head、改base为main并使用merge commit合并；保留堆叠祖先及main原有广告移除。最终main `cd1c108f79ab281622ec4c6dadc9d2683b6975a8` 与演练/集成分支文件树相同。#117仍关闭，未操作其他PR。

最终main全仓[CI47011316141](https://github.com/forfreek/tgbox/actions/runs/47011316141)通过，不套用先前集成SHA结果。连续合并产生的旧CI和等待部署被GitHub并发队列替换，cancelled未当作测试失败，也未禁用工作流或扩大超时。

- 早期自动Web构建47011114548成功，但它基于中间dac3fc8，不是最终功能发布证据。
- Bot最终main部署[47011335779](https://github.com/forfreek/tgbox/actions/runs/47011335779)成功，版本 `b4d931fb-a375-42ef-ab3a-862252e12c35`，100%。
- Admin首个等待任务47011330025被队列替换，重新顺序调度的[47011705256](https://github.com/forfreek/tgbox/actions/runs/47011705256)成功，版本 `a5e42258-19f1-47bb-85fc-b820c7768bb6`，100%。
- 最终main Web部署[47011797822](https://github.com/forfreek/tgbox/actions/runs/47011797822)成功，版本 `f8be8287-9c1e-42c9-a04c-cd65f958baf8`，100%。Web/Admin/Bot均基于cd1c108，最终线上版本与配置读回于09:33完成。

Admin/Bot使用现有runtime-deploy工作流，Web使用现有build-deploy手动入口；均保持keep-vars。初次部署读回全部既有绑定名称及plain_text变量保持，AI摘要设置仍enabled=0、daily_calls=100、daily_neurons=6000、reservation=100、max_attempts=1，与本轮生产操作前完全一致；不套用早期历史配额。

## 关闭与未验收边界

09:33:58完成11项真实HTTP检查（证据smoke.json）：公开config=200/no-store、enabled=false/turnstileEnabled=false/sitekey=null；Web提交/会话及Mini App提交均503/closed；外源POST403/origin；错误方法405；三语详情页200并有Pagefind entryId及报告入口；Mini App页面200。发布前旧Web尚未切换时的HTML/404不是最终功能验收；首次页面检查误用源对象属性名reportEntryId匹配HTML，改为实际entryId元数据及入口标记后整组通过，未改生产代码。

后台真实未登录请求由Cloudflare Access返回302到authacs.cloudflareaccess.com，没有到达应用401；不把登录页200称为鉴权接口通过。此线上Access行为与wrangler注释的无Access假设不同，已保留现有配置，不为本次发布修改Access。管理员登录后的配置操作及Telegram内后台可达性仍待核验。最初Node直连Admin超时后改用本机PowerShell标准HTTPS请求，未关闭TLS或绕过鉴权。

生产settings中entry_report不存在，应用按现有disabledEntryReportSettings默认关闭；没有填入任意反馈配额、域名、sitekey或新Secret。后台的开关代码已部署，但功能不具备开启条件。真实widget/CSP、配额确认、Telegram三端、真实反馈/管理员通知、生产CPU/持续峰值/积压仍需后续授权及验收，不把本次关闭态部署当作功能已开放。

正式启用前应另行明确反馈配额及允许来源、配置稳定配对Secret和Turnstile，完成真实端验收后再决定开启。常规回退优先保持反馈关闭并使用兼容Worker，保留新增表及业务写入；不得为撤回功能而破坏性降库或擅自整库Time Travel恢复。
