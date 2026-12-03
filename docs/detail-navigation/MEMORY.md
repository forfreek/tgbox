# 项目记忆

2026-12-03：用户要求详情页直达改为新建并进入页面，后续逻辑不变。修改 apps/web/src/views/DetailPage.astro 与 apps/web/src/components/DetailStickyBar.astro 的 goHref 链接为 target="_blank"、rel="noopener"。不增加 click 拦截或 window.open，保留原生键盘和修饰键操作；不改 GoPage.astro，原有测速、倒计时、取消及 location.replace 仍在新页面执行。三语言共用组件，频道、群组和机器人链接参数保持。

浏览器偏好决定标签页或窗口及是否前台，网站不能保证覆盖用户设置。实际验证见 STATE.md。

交付证据：2026-12-03 草稿 PR #127 https://github.com/forfreek/tgbox/pull/127；Telegram 链接 15 项及 Web 类型检查通过，未合并部署。
