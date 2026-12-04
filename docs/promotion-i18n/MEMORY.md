# 首页横幅三语决策

核验日期：2026-12-04。

- 使用现有 banner JSON 内 translations，不需要数据库迁移。title/subtitle 是兼容原文，后台新建时作为简体；缺少该语言整组翻译时回退原文。中/繁标题20、副标题40；英文60/120，服务端统一校验。
- 新建在 manual-tab.tsx；现有横幅在 active-tab.tsx 的“三语文案”弹窗编辑翻译。带管理员中间件、审计 promotion.translations 和 markDirtyAndDispatch；数据库用 json_set 只改翻译，避免覆盖图片等字段，并以 ctx.now 校验到期。
- 快照 build-site-data.ts 原先 spread banner.data 即可传递，PromoView schema 增加字段避免解析剥离。网站 promoSlots 接收 locale，HomePromos/DetailPromos 两个入口传入。
- 低于480px单列；首页480px起两列、1024px起五列；详情480px两列、768px三列、桌面侧栏单列。正文限制两行并允许长词换行，详情手机显示副标题。没有按设备隐藏付费卡片。
- Browser plugin not available，使用项目 Playwright + 已安装 msedge；初次默认 Chromium 缺失。测试固定 localStorage.locale 避免既有语言自动跳转。
- modern-web-guidance forms：语言字段 fieldset/legend、关联 label；single-line-overflow：避免通过 title 提示承载触屏不可见正文。React 沿用现有 mutation/query 模式。

验证以 STATE.md 为准。生产广告翻译尚未填写，不代表上线即自动产生翻译。

设备检查限制：768px既有页头搜索/主题按钮产生约2.5px溢出，与广告无关，未扩范围修改。广告验证按自身边界及相邻卡片不重叠断言。首次桌面截图发现新增最小高度经宽高比反推卡宽，已限定仅手机使用最小高度，480px起取消。

交付：独立草稿 PR #137 https://github.com/forfreek/tgbox/pull/137 ，代码88fbba0；197单元/构建测试、24 Edge场景及类型格式通过。GitHub邮箱保护初次拒绝推送，使用账号noreply邮箱重新提交成功，未更改用户全局Git配置。


## 2026-12-04 首页移动端还原决策

用户认为首页单列过于占空间，明确只还原首页移动端。恢复#137之前的两列、16:10卡片及末项跨两列32:9；移除160px最小高度。副标题在1024px以下单行省略，桌面仍两行。保留locale传参、缺译回退、后台及DetailPromos。回归在现有Playwright中增加窄屏首两张同行及高度<140px断言。

本节点实际验证：17单测、18 Edge场景、Web类型355文件、Biome及diff检查通过，390和1440截图核对。详情、后台和语言选择源码未改。新工作树安装期间缺失依赖文件，已从同锁文件的既有完整工作树补齐缺失文件后构建通过；未改依赖清单及锁文件。

2026-12-04 首页移动端广告紧凑还原草稿 PR #138 https://github.com/forfreek/tgbox/pull/138 ，C:/Users/123/tgbox-home-ads-compact（codex/home-ads-compact），源码ad736d3。17单测、18 Edge及类型格式通过；详情优化/三语/后台保持，未合并部署。


## 2026-12-04 推广条目可读性决策

截图中英文Promoted在h3内shrink-0占宽，标题被压成一两个字。解决在现有EntryCardCompact中将标记移到正文后的独立底行，推广标题获得头像以外的宽度并支持两行，简介支持两行；非推广和detailed原来的简介行数保持。保留article/标题原生链接/整卡after点击区与Pagefind排除标记。不改推广契约、网格列数、排序及首页横幅。基于modern-web-guidance card：内容源顺序及原生链接保留。

桌面目录现有5列中卡片实际可窄至约190px；只移走标签仍受头像挤压。推广卡片设为inline-size容器，内容宽度低于15rem时仅内部头像/标题纵向堆叠，宽卡（含手机单列）保持横排；使用容器宽度而非设备判断，目录列数保持。

验证：94项真实构建回归通过（最后的容器窄卡样式另经最终浏览器构建验证），Web类型358文件0错误/0警告/既有keyCode提示1项；18个Edge浏览器场景（三语×360/390/768/1024/1440/1920）全部通过。断言标题可用宽度>卡宽一半、标记独立且不截断、标题简介两行、边界正常及点击进入详情；390/1440英文截图已核对。Browser plugin not available，沿用Playwright。Edge跨文档导航会发出精确的原生“Transition was aborted because of invalid state. ViewTransition opt-in disabled”提示，URL导航正确，测试仅排除此条，其他pageerror仍失败。不修改站点过渡实现。

2026-12-04 推广条目可读性草稿PR #139 https://github.com/forfreek/tgbox/pull/139 ，C:/Users/123/tgbox-home-ads-compact（codex/promoted-card-readability），代码6cde7d7。94构建回归、18三语六宽度Edge、类型格式通过；网格/排序/横幅/后台保持，未合并部署。


## 2026-12-04 撤回推广条目可读性改动

用户明确要求“别改了，撤回”。恢复EntryCardCompact至#139之前的7e893c6版本，删除该节点专用夹具/测试/配置；不实施后续混排方案。保留#137三语功能、详情广告及#138首页移动端还原。新分支codex/revert-promoted-card-readability，当前工作树C:/Users/123/tgbox-home-ads-compact。此前#139验收未覆盖推广/普通混排高度差，视觉结论不充分，该布局已撤回。独立撤回PR及发布结果待记录。

撤回PR #140 https://github.com/forfreek/tgbox/pull/140 ，原组件与7e893c6逐字一致，17单测通过。用户授权撤回，待CI后合并并核验Web部署。
