# 项目记忆

2026-12-04：机器人不能拼接裸 t.me 链接，用户明确要求复用原有 start 参数。API从主库 entries 读取已公开 bot 的 start_payload，调用 packages/shared/src/telegram-links.ts 的 telegramLinks，返回受校验 goQuery，页面使用对应语言 /go/。

配置存在统计库 search_settings.value.emptySearchBots，旧JSON默认空数组；沿用现有配置版本、审计与保存流程，不改变统计配额。后台功能设置必须保留该数组。零结果视图通过已有读取返回配置，无额外后台查询。

API返回公开机器人字段，不公开统计配置；60秒HTTP缓存减少重复读取。每次缓存未命中最多一次统计配置查询及一次4用户名有界主库查询，故障安全空列表；隐藏/修改最长约60秒生效。无新资源或迁移。

Browser plugin not available：本会话无Browser插件技能，使用仓库Playwright及本机Edge。三语390/1440共6项通过，覆盖推荐顺序、三语文案、start参数、正常搜索和清空后隐藏。API单测覆盖默认、重复/非法/超额、故障、start保留；真实D1配置保存/冲突/审计通过。真实Access后台人工保存、Telegram客户端启动、生产缓存未验证。

交付证据：草稿PR #146 https://github.com/forfreek/tgbox/pull/146 ，实现a56acc2。Web/Admin/统计类型通过，Biome检查10文件通过；本地验证不等于生产验证。

2026-12-04发布证据：Admin https://github.com/forfreek/tgbox/actions/runs/47334644956 成功，Web47333728548成功，均为main39287b8。用户授权Admin发布，无迁移、配额或生产配置写入。公开接口200空列表仅证明接口就绪，不证明已配置或真实Telegram启动。

2026-12-04保存错误根因：初版自定义正则错误要求7–34字符且bot结尾，偏离packages/shared/src/username.ts既有3–32规则。修复采用相同用户名字符边界，后台通过parseTelegramRef归一化；不能用后缀判定真实bot，公开接口继续依赖主库kind/status。Web运行时响应校验必须同步，避免后台可保存但前端拒绝展示。

修复验证：Web9/共享41/真实D1管理15/Edge6项通过；Web/Admin类型通过。浏览器使用abc0等短且无bot后缀用户名模拟响应，验证三语/go/与start。真实生产保存仍待新版本发布后验证。

修复证据：PR #147 https://github.com/forfreek/tgbox/pull/147 ，实现6d54cdc；后续需Admin部署，Web合并后自动部署。

用户名修复发布证据：https://github.com/forfreek/tgbox/actions/runs/47336903487 Admin成功，源码main a6baef4，用户明确授权。配置和start参数保持，真实已登录后台保存未代用户执行。

视觉复用依据：apps/web/src/components/EntryCardCompact.astro、scripts/motion.ts hoverLift/pressScale委托、styles/starwind.css data-hover-lift。动态插入的React推荐卡片可直接复用事件委托，无新增动画系统；跟随现有减少动态效果偏好。用户名仅从显示中移除，仍用于键、跳转及服务端条目识别。

视觉回归证据：e2e/search-empty-bots.spec.ts新增仅名称、无@用户名、data-lifted与键盘焦点断言，三语双宽度6项通过；保留原start链接断言。Web9/类型361文件通过。

视觉交付证据：PR #148 https://github.com/forfreek/tgbox/pull/148 ，源码3a464b7，测试按上述记录；仅Web。
