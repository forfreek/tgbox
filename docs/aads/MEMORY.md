# AADS 项目记忆

核验日期：2026-12-01。

- 使用用户最新的顶部悬浮代码，广告位 2463850。验证码在本任务指广告代码检测，不是人机验证。
- 验证依赖页面 HTML 中的 iframe data-aa 和 src，采用共享 BaseLayout + AadsSticky.astro 静态输出，不使用 Zaraz 注入 AADS。
- 源码入口 apps/web/src/components/layout/AadsSticky.astro；布局 apps/web/src/layouts/BaseLayout.astro；构建契约 apps/web/test/build.test.ts。
- 原始粘贴的反斜线、HTML 空格转义不写入源码；无效 padding-top:auto 删除；iframe 增加 title，复选框由 hidden 改为 sr-only，保留原生空格关闭并将焦点显示在关闭标签上，无额外 JavaScript。
- 独立于现有赞助商占位 showAdSlots 设置，所有使用共享布局的页面均输出 AADS；不修改既有 Adcash Zaraz 配置。
- AADS 官方验证说明：https://help.aads.com/en/article/how-to-place-an-ad-unit-code-correctly-12n1ti5/ 。后台仅核验指定 URL，需站点能被验证机器人访问。
- 本地验证与未验证限制见 STATE.md；广告填充和后台验证只有生产部署后才能确认。


- 实际检查：Astro 329 文件无错误/警告（1 既有 hint）；Biome 三文件通过（1 既有 warning）；静态构建 86/86 通过，Windows 内链检查使用 CLI 30 秒时限，未更改测试默认配置；git diff --check 通过。浏览器真实广告与 AADS 后台验证未做。

- 交付草稿 PR #98：https://github.com/forfreek/tgbox/pull/98 。提交使用 GitHub noreply 邮箱以满足邮箱隐私保护。

## 2026-12-01 普通页面内广告替换

- 用户反馈顶部悬浮影响使用，最新普通 iframe 代码取代旧悬浮方案。共享布局删除广告，AadsSticky 删除，新增 components/AadsAd.astro。
- HomePage 位于热门榜与新近收录之间；DetailPage 紧跟 DetailPromos。其他页面不再全局显示；不挂钩原有赞助商占位开关。
- 保留 data-aa/src/70% 宽度，增加 display:block，iframe title 沿用；不再有关闭 checkbox、fixed/absolute 悬浮容器。
- 当前分支 codex/aads-inline-ad，main d09d395；#98 已合并。本节点仅 Biome 五文件（1 已有 warning）和 git diff --check 通过；按最新用户要求不跑完整测试，旧 86/86 不能算新方案通过。


- 本节点独立草稿 PR #99 https://github.com/forfreek/tgbox/pull/99 ，代码 c5d903e，2026-12-01 交付。

## 2026-12-04 AADS / Adsterra 移除

最新用户授权移除两家广告代码。本节点基于 main 207307a，独立工作树 C:/Users/123/tgbox-remove-ads，分支 codex/remove-aads-adsterra，取代此前接入方案。
删除 AadsAd、AdsterraBanner、AdsterraRectangle 及首页/详情页引用；删除首页专用留白。HomePromos、DetailPromos 和运营推广设置保留。
构建契约改为遍历全部产出 HTML，禁止广告域名、位 ID 和 atOptions 残留，并核对三语站内推广仍存在。源码 src/public 搜索无两家运行时代码残留，git diff 已审查。验证结果见 STATE.md。
仅代码交付，不合并、不部署、不操作广告商账户。历史接入记录保留，不能当作当前实现。

2026-12-04 最终验证：静态构建回归94/94通过（174.56秒）；Astro352文件0错误0警告、1既有hint；Biome三文件通过、git diff --check通过。未做浏览器视觉或生产验证。

本节点草稿 PR #136 https://github.com/forfreek/tgbox/pull/136 ，代码7a12767；提交采用既有GitHub noreply邮箱以通过邮箱隐私保护。
