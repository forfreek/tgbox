# Adcash In-Page Push 项目记忆

核验日期：2026-12-01。

- 使用用户最新提供的 In-Page Push 代码，广告位 `zoneId` 为 `12512254`，`maxAds` 为 2。
- 源码入口 `apps/web/src/layouts/BaseLayout.astro`。公共网站页面共用该布局；嵌入式 Mini App 使用独立布局，本次不接入。
- 库脚本按官方说明放在 `<head>` 尽早位置（紧随 charset/viewport），标签脚本紧接其后。使用 `is:inline` 保证外部脚本与内联调用原样输出，不参与打包。
- 保持用户给定的协议相对地址 `//acscdn.com/script/aclib.js` 与 `type="text/javascript"`；供应商可变 URL 不固定 SRI 哈希。库脚本不加 async/defer。
- 本次只新增上述两个 script，不修改既有 Google 标签、AdSense、AADS 页面内广告，也不修改既有 Adcash Zaraz 配置。
- 回滚时移除本次新增的两个 script 即可。
- 本地验证与未验证限制见 STATE.md；广告填充和后台验证只有生产部署后才能确认。
- 提交使用 GitHub noreply 邮箱以满足邮箱隐私保护。

- 本节点独立草稿 PR #100 https://github.com/forfreek/tgbox/pull/100 ，代码 `58b3a65`，2026-12-01 交付。

