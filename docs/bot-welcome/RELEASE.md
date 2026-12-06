# 欢迎语发布记录

2026-12-06（Asia/Shanghai），用户明确授权“合并部署”。

PR #157 已经在全部检查通过后合并，main c935fb7c9afc5c6df6352a1db0892b80f03606c2。PR CI https://github.com/forfreek/tgbox/actions/runs/47612169375 成功；合并触发 Web 部署 https://github.com/forfreek/tgbox/actions/runs/47612545511 成功。

Bot 授权部署 https://github.com/forfreek/tgbox/actions/runs/47612547129 ，通过既有 Deploy runtime Workers、target=bot 路径执行，使用 --keep-vars。仅部署 Bot，不执行迁移、Admin 部署或资源创建。最终结果和线上核验在下文补充。

发布前 Bot 版本 38fe88ed-5cfb-4f07-9ede-72b35ac724ae（100%）；保存绑定和变量基线；Cron 为每 5 分钟及每小时。未读取 Secret 值。

最终验证：Bot 47612547129 成功，线上新版本 71b21fb6-a121-455c-93a0-988a332a8c61 承接 100% 流量。Cloudflare 只读下载当前 Worker 代码（解析打包的 Unicode 转义）确认三语新增文案均存在。绑定、变量值、Secret 名称与资源 ID、日志配置逐项保持；Cron 保持。main CI47612545528 成功。普通 GET https://bot.tgsearch.app/ 为预期 404。未发送模拟 Telegram 消息，真实聊天 /start 展示尚待用户点验；自定义欢迎语仍遵循原覆盖规则，未更改生产设置。
