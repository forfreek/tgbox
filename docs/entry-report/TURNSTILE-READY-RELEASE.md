# 验证码ready修补发布记录

独立记录草稿[PR #125](https://github.com/forfreek/tgbox/pull/125)，base=main9959d63，首提交ecfc9c0；仅5份脱敏Markdown，209条相对链接及diff检查通过。

2026-12-03，Asia/Shanghai。本次沿用此前已授权的反馈功能合并/Web发布范围处理阻断渲染的前端错误；不扩展到更换Secret、修改开关/限额、创建widget、生产迁移或发送测试通知。

## 代码与验证

代码[PR #124](https://github.com/forfreek/tgbox/pull/124)已合并，修补头670f54c，main合并9959d6381d64dbe1428e814ed905ede47064eebf。async脚本load确认API存在后直接render，不再调用被供应商拒绝的ready，保留共享加载、超时重试及服务端验证。根因、修补前复现及失败记录见[TURNSTILE-READY](TURNSTILE-READY.md)。

加载器/客户端7项、Edge报告E2E15项、Web类型（0错误/0警告/1既有hint）、修改文件Biome与diff通过。修补头Linux全仓[CI47021191436](https://github.com/forfreek/tgbox/actions/runs/47021191436)成功，job约3分22秒；main CI及部署另核验。

## 生产执行与核验

Web自动部署[47021814853](https://github.com/forfreek/tgbox/actions/runs/47021814853)成功（job3分17秒），新版本dfff08df-3f4b-4e49-8c24-299da69cb739为100%；main [CI47021814917](https://github.com/forfreek/tgbox/actions/runs/47021814917)亦成功。沿用现有build-deploy，未部署Admin/Bot。

10:47:21真实HTTPS检查：详情页200，报告资产从ReportEntry.0PD7ujaj.js变为ReportEntry.Dbnlde2w.js且返回200，新资产中.ready调用数为0；config200/no-store且enabled/turnstileEnabled均true。10:47:25生产读回与发布前逐项比较：反馈settings原始JSON及AI设置完全一致、旧绑定无缺失、普通变量无变化；报告/通知仍零。没有真实提交报告或发送测试消息。

发布前已读回Web回退版本b5457518-4692-4e2a-a904-c5fbe2da6629（100%），三项REPORT Secret名称存在。反馈enabled/turnstileEnabled为true，用户已设定身份/请求限额。线上所有plain_text变量与仓库vars一致，无额外Dashboard变量；Web工作流实际运行wrangler deploy，未带keep-vars。此前关闭态文档笼统称三者均keep-vars不准确，本记录按实际命令及读回核验，不据标志猜测保留结果。

发布前元数据及后续对比存C:/Users/123/tgbox-backups/2026-12-03-turnstile-ready-fix/，只存服务端返回的绑定元数据，不读取Secret明文，目录限当前Windows用户/SYSTEM；证据不入Git。生产设置、绑定名称、普通变量及AI设置发布后逐项对比。

## 剩余限制

线上资产匹配与API200不能代替真实Turnstile挑战成功、token提交/防重放或Telegram三端验收。本轮没有自动操作真实验证码、产生真实报告或发送通知，用户刷新后仍须点验。

当前用户设置单IP每分钟请求为1，而会话请求与提交共用请求预算，打开弹窗后同一分钟提交可能429；这是独立额度问题，本次未自动提高。只有用户明确给出新值时才调整，不为验收自行扩额。

记录节点复用工作树C:/Users/123/tgbox-report-turnstile-ready，但分支为codex/report-turnstile-ready-release，base=已合并main9959d63；修补分支codex/report-turnstile-ready保留。独立记录PR完成后追加；仅提交脱敏Markdown，不将真实验证码交互标为已验收。
