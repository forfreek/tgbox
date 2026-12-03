# 项目记忆

2026-12-03：用户要求详情页直达改为新建并进入页面，后续逻辑不变。修改 apps/web/src/views/DetailPage.astro 与 apps/web/src/components/DetailStickyBar.astro 的 goHref 链接为 target="_blank"、rel="noopener"。不增加 click 拦截或 window.open，保留原生键盘和修饰键操作；不改 GoPage.astro，原有测速、倒计时、取消及 location.replace 仍在新页面执行。三语言共用组件，频道、群组和机器人链接参数保持。

浏览器偏好决定标签页或窗口及是否前台，网站不能保证覆盖用户设置。实际验证见 STATE.md。

交付证据：2026-12-03 草稿 PR #127 https://github.com/forfreek/tgbox/pull/127；Telegram 链接 15 项及 Web 类型检查通过，未合并部署。

2026-12-03 发布完成：用户明确授权后 #127 合并 main 0cd3f16；PR/main CI 47029162122、47029564330 及部署 47029564407 成功。三语言 telegramtips 详情页 HTTP200，六个直达链接属性及语言参数均核验通过。实际前台焦点和外部 Telegram 行为未做浏览器点验；截图 androidthemes 路由404，未修改其数据。恢复状态见 STATE.md。

2026-12-03：用户授权合并 #128，整合 main 索引冲突，保留直达发布记录与 Adsterra 入口；仅文档，无运行时变更。原头 CI 通过，整合后 CI 待核验。
