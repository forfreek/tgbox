# 当前状态

核验日期：2026-12-04

工作树 C:/Users/123/tgbox-promotion-i18n；分支 codex/promotion-i18n；基于 origin/main b33f306。

实现和验证已完成，独立草稿 PR #137：https://github.com/forfreek/tgbox/pull/137 。代码提交88fbba0；远端CI待完成。未合并、未部署、未改生产广告。

已通过：广告选择/回退17测试；核心推广21测试（含清空翻译及过期保护）；快照29测试（含翻译穿透；并行运行曾有既有支付测试5秒超时，以20秒上限串行复跑通过）；真实构建94测试；Web类型355文件0错误（既有 keyCode hint）；Admin及DB/Core类型；后台输入6测试，共享设置30测试。

三语四宽度首页/详情24浏览器场景全部通过（Edge，最终轮3.1分钟）；390/1440截图已核对，桌面卡片间距修补符合预期。认证后后台真实保存未操作，已有广告实际翻译需管理员填写。


## 2026-12-04 首页移动端紧凑布局恢复

当前入口 C:/Users/123/tgbox-home-ads-compact，codex/home-ads-compact，基于main 40e16d6（#137已合并）。此前未部署状态为历史。用户后续已授权Admin部署，运行47265981733成功，版本e7c460aa；本次不涉及Admin。

仅修改HomePromos的窄屏布局，三语、详情页及后台保持；验证进行中，未合并部署。

验证完成：17项广告单测、18个Edge场景（三语×首页/详情×360/390/1440）通过，355文件类型0错误（原有keyCode提示），Biome及diff检查通过。390手机截图确认两列和小卡片；桌面截图符合既有布局。DetailPromos/Admin/三语源码与main差异为空。新工作树依赖文件缺失曾阻断构建，补齐后真实构建及浏览器全部通过；依赖清单与锁文件保持。PR创建中，未合并部署。

2026-12-04 首页移动端广告紧凑还原草稿 PR #138 https://github.com/forfreek/tgbox/pull/138 ，C:/Users/123/tgbox-home-ads-compact（codex/home-ads-compact），源码ad736d3。17单测、18 Edge及类型格式通过；详情优化/三语/后台保持，未合并部署。


## 2026-12-04 推广条目英文可读性

当前 C:/Users/123/tgbox-home-ads-compact，分支codex/promoted-card-readability，基于main 7e893c6（#138已合并）。仅EntryCardCompact推广态布局变化，横幅/后台/排序/数据保持。标题及简介两行，推广标签独立底行。验证进行中，未合并部署。

验证：94项真实构建回归通过（最后的容器窄卡样式另经最终浏览器构建验证），Web类型358文件0错误/0警告/既有keyCode提示1项；18个Edge浏览器场景（三语×360/390/768/1024/1440/1920）全部通过。断言标题可用宽度>卡宽一半、标记独立且不截断、标题简介两行、边界正常及点击进入详情；390/1440英文截图已核对。Browser plugin not available，沿用Playwright。Edge跨文档导航会发出精确的原生“Transition was aborted because of invalid state. ViewTransition opt-in disabled”提示，URL导航正确，测试仅排除此条，其他pageerror仍失败。不修改站点过渡实现。

2026-12-04 推广条目可读性草稿PR #139 https://github.com/forfreek/tgbox/pull/139 ，C:/Users/123/tgbox-home-ads-compact（codex/promoted-card-readability），代码6cde7d7。94构建回归、18三语六宽度Edge、类型格式通过；网格/排序/横幅/后台保持，未合并部署。


## 2026-12-04 撤回推广条目可读性改动

用户明确要求“别改了，撤回”。恢复EntryCardCompact至#139之前的7e893c6版本，删除该节点专用夹具/测试/配置；不实施后续混排方案。保留#137三语功能、详情广告及#138首页移动端还原。新分支codex/revert-promoted-card-readability，当前工作树C:/Users/123/tgbox-home-ads-compact。此前#139验收未覆盖推广/普通混排高度差，视觉结论不充分，该布局已撤回。独立撤回PR及发布结果待记录。

撤回PR #140 https://github.com/forfreek/tgbox/pull/140 ，原组件与7e893c6逐字一致，17单测通过。用户授权撤回，待CI后合并并核验Web部署。
