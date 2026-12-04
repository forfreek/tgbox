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
