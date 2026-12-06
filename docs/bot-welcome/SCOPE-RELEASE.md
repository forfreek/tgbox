# 欢迎语末段发布

2026-12-06：#159 已合并并按用户“部署”授权发布。main f735ffaba9ac8606f30387781dff8b27da55da6b，Bot运行47613326724成功，新版本c2516a46-7f47-4bf5-b12e-716ef68b63ef承接100%流量。Cloudflare只读下载当前代码核对三语末段及旧句删除均通过，绑定/变量/日志配置/Cron与发布前一致。Bot普通GET为预期404。未发送模拟Telegram消息，真实/start待用户点验；自定义欢迎语覆盖规则保持。

工作流：https://github.com/forfreek/tgbox/actions/runs/47613326724 。合并触发的网站自动部署47613285191也成功。此次沿用既有target=bot工作流及--keep-vars，无迁移、Admin部署或资源创建。
