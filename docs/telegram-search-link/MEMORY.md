# 项目记忆

2026-12-11：用户要求固定机器人引荐入口放在 Google 旁，简中最终文案「使用Telegram 机器人搜索」，同步繁中和英文；未来后台可改但此次不实现。

实现入口：apps/web/src/components/search/SearchDialog.tsx、layouts/BaseLayout.astro、i18n/ui.ts；lib/search.ts 校验固定 https://t.me/ 目标并原样保留引荐参数。不得将用户搜索词追加到链接。

地址通过仓库外 Windows DPAPI 文件提供，不写入源码、测试快照、PR、日志。构建环境 TELEGRAM_SEARCH_URL 只在 Astro 端读取，再以属性传给 React。最终公开按钮会向访问者暴露目标地址；密钥机制仅保护配置传递与源仓库。部署工作流预留 GitHub Secret 注入，未授权创建远端 Secret。

样式沿用现有 footer 链接；增加 flex-wrap 防止窄屏拥挤，增加 outline 焦点。原有动态推荐机器人不变，无数据库与后台改动。

验证入口：lib/search.test.ts；真实地址仅用于本地构建与仓库外临时 Playwright 脚本，拦截 t.me 请求验证新窗口目标，不访问外站。Browser plugin/skill 未提供，采用现有 Playwright + Edge。开发服务器30秒启动超时，转静态构建验收。

验证：链接与搜索/i18n回归64项通过；Web类型373文件0错误、0警告、2条既有提示；静态夹具构建通过（285文件、繁中47页）。Biome修改文件检查通过，BaseLayout现有gtag arguments警告保留。git diff --check通过。

本地静态服务需将根目录 path.resolve 后传给 e2e/static-server.ts，否则Windows路径分隔符造成startsWith判断失败而全站404；仅修正仓库外测试启动器，未修改项目静态服务。浏览器12组合全部通过（三语×375/1280×明暗），真实引荐地址逐字验证，新窗口Enter与固定目标检查通过，未捕获页面JS异常。静态环境既有API404，未验证热门词/API与真实Telegram页面、真实手机、CI。证据截图和脚本位于仓库外 C:/Users/123/.codex/private/tgbox/，不入库。

2026-12-11 交付草稿 PR #186（base main，实现 b1d0fbe）。专题 STATE/PLAN/MEMORY 与实际验证保持一致；远端 Secret 仍待明确授权，未合并部署。
