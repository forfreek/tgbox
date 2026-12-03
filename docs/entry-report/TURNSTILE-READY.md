# 异步验证码脚本的ready调用修复

2026-12-03核验。用户打开报告弹窗后验证码不显示，并提供浏览器错误：`Remove async/defer from the Turnstile api.js script tag before using turnstile.ready()`。这是前端加载契约错误，不能通过更换Secret解决。

## 原因与修复

apps/web/src/lib/report-turnstile.ts按需创建async脚本，却在load事件后再次调用turnstile.ready。真实供应商因此抛错，组件不能执行render，随后进入验证不可用状态。旧E2E的ready模拟始终立即成功，掩盖了该约束。

保留原async按需加载、共享脚本复用、Promise缓存、10秒失败清理和重试；load事件确认脚本已执行，且window.turnstile存在后直接返回API，不调用ready。组件随后沿用原render/token/过期及错误回调。没有修改验证码开关、配额、Secret、widget、Siteverify或身份/防重放检查。

新增report-turnstile.test.ts覆盖异步load、已就绪API、共享脚本/并发调用、失败清理重试四种场景；测试provider的ready会抛出真实约束错误。E2E统一provider也改为ready抛错，避免未来重新引入同类错误却继续通过测试。

## 验证与限制

- 修补前定向运行“already loaded provider”回归，按预期因同一个ready报错失败；不是将安装/启动问题算作回归证明。
- 修补后加载器4项、report-client3项，共7项单测通过。
- 修改文件Biome及git diff检查通过；首次Biome指出Windows CRLF格式，规范化后通过，无放宽规则。
- Web类型检查复查通过：0 errors/0 warnings/1既有keyCode弃用hint。LinuxCI按修补SHA核验，不沿用旧部署CI。
- 报告E2E使用本机Edge、workers=1，本地夹具构建及全部15项交互通过（1.3分钟）。初次Web类型检查发现新测试数组访问的5处可空问题，已增加显式脚本存在性守卫；修补后7项单测再次通过，类型复查通过。
- 本地依赖安装期间曾启动重复的pnpm自动安装，已停止重复进程；发现缺失的本地依赖文件后从相同锁文件的既有工作树补齐，仅恢复未入库依赖。没有更改锁文件或升级依赖。

测试使用本地静态夹具和模拟provider，不向真实报告接口写入或发通知。真实Turnstile渲染、成功token及Telegram三端尚未验证；前次电脑工具无法可靠识别Windows页面URL而终止，不能据此声称真实浏览器验收通过。

## 状态与边界

交付独立草稿[PR #124](https://github.com/forfreek/tgbox/pull/124)，首提交bc3f003，base=main；最新LinuxCI另行核验。

独立工作树C:/Users/123/tgbox-report-turnstile-ready，分支codex/report-turnstile-ready，基于main cd1c108。发布记录#123仍属独立文档节点，不混入本修补的代码范围。

本轮只读核验已看到用户自行配置三项REPORT密钥，settings中enabled/turnstileEnabled均true、sitekey属于“tgsearch失效报告”widget，允许来源为两个网站origin。此前“生产仍关闭”是09:34发布时的历史事实，不是当前设置。没有自动关闭/开启、覆盖用户额度或轮换密钥。

本节点只开发、验证并提交独立修补PR；合并main会触发Web生产部署，须依据明确授权执行，实际线上修复不能在合并前标完成。官方参考：[显式渲染及load回调](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/)。
