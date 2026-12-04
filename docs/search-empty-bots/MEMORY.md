# 项目记忆

2026-12-04：机器人不能拼接裸 t.me 链接，用户明确要求复用原有 start 参数。API从主库 entries 读取已公开 bot 的 start_payload，调用 packages/shared/src/telegram-links.ts 的 telegramLinks，返回受校验 goQuery，页面使用对应语言 /go/。

配置存在统计库 search_settings.value.emptySearchBots，旧JSON默认空数组；沿用现有配置版本、审计与保存流程，不改变统计配额。后台功能设置必须保留该数组。零结果视图通过已有读取返回配置，无额外后台查询。

API返回公开机器人字段，不公开统计配置；60秒HTTP缓存减少重复读取。每次缓存未命中最多一次统计配置查询及一次4用户名有界主库查询，故障安全空列表；隐藏/修改最长约60秒生效。无新资源或迁移。

Browser plugin not available：本会话无Browser插件技能，使用仓库Playwright及本机Edge。三语390/1440共6项通过，覆盖推荐顺序、三语文案、start参数、正常搜索和清空后隐藏。API单测覆盖默认、重复/非法/超额、故障、start保留；真实D1配置保存/冲突/审计通过。真实Access后台人工保存、Telegram客户端启动、生产缓存未验证。

交付证据：草稿PR #146 https://github.com/forfreek/tgbox/pull/146 ，实现a56acc2。Web/Admin/统计类型通过，Biome检查10文件通过；本地验证不等于生产验证。
