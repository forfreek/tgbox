# C2 AI 交流群选择指南

2026-12-20，按用户“按照计划下一步，记得繁体和英文”实施。工作树 C:/Users/123/.codex/worktrees/tgsearch-ai-group-guide/tgbox，分支 codex/tgsearch-ai-group-guide。[草稿PR #212](https://github.com/forfreek/tgbox/pull/212)，实现5f77568，base=codex/tgsearch-search-bots-review，依赖C1 #211/1856ac8的原生繁中能力。未部署。

## 交付范围

新增 /guides/choose-ai-telegram-groups/ 及 /zh-hant/、/en/ 对应版本，三份独立源文。繁中按台湾用词和语序编写，使用軟體、作業系統、專案、儲存庫、金鑰、權杖等词，不做简体字形替换。正文通过三个真实条目解释桌面工具、API与项目社群的选择，不评群内气氛、回复速度、活跃质量或实际支持效果。

/group/ai/ 三语首屏默认排序增加普通HTML指南链接，latest和其他分类不加。既有排序、筛选、推广、分页、条目简介与Google详情noindex不变。新指南使用现有索引、地图、Article/FAQ和真实语言关联。未新增数据库字段、生产数据修改或云资源。

## 公开来源与核验边界

| 条目 | 本次可确认来源 | 限制与文章处理 |
| --- | --- | --- |
| cherrystudioai | [本站详情](https://tgsearch.app/detail/cherrystudioai/)、[CherryHQ组织主页](https://github.com/CherryHQ/)、[项目仓库](https://github.com/CherryHQ/cherry-studio) | 组织页明确链接t.me/CherryStudioAI，项目介绍Windows/macOS/Linux；未安装测试客户端、未进群或观察答复。可写关联，不能保证支持效果。 |
| openclaw_group | [本站详情](https://tgsearch.app/detail/openclaw_group/)、[公开群简介](https://t.me/openclaw_group) | 网页工具可读中文技术社区简介和禁止推广/拉人/引流规则，缓存爬取为前一日；不是实际入群验证。规则仍需使用时确认。 |
| cliproxyapi | [本站详情](https://tgsearch.app/detail/cliproxyapi/)、[项目仓库](https://github.com/router-for-me/CLIProxyAPI) | 用途说明为目录简介，项目仓库可确认接口服务方向；未核到该群与维护方的官方关系，正文明确目录收录不等于项目维护者管理。 |

公开目录[AI分类](https://tgsearch.app/group/ai/)当次可读14个条目，但本次仅选上述三项，不写成全分类核验。部分语言标签与简介语言不一致，正文提醒核对原始简介/可见内容，不自动修生产语言字段。成员数及在线数不作为质量指标，也不固定写入文章。

Telegram公开页的网页工具对CLIProxyAPI、Cherry Studio和gpt345读取失败，OpenClaw可读；本机curl四个公开页均连接超时（HTTP 000）。未绕过防护、未加入群组、未发送消息或再次查询机器人。gpt345未纳入正文，不因读取失败判断其不可用。加入方式、群内实际语言和互动质量均未确认，文中以当前Telegram提示和可见信息为准。

外部资料范围限于C2计划要求的项目主页/公开规则，只引用上述一手页面；没有使用搜索结果中的其他第三方教程、竞品或推广信息。原始网页缓存不入公开仓库，公开来源链接与日期可追溯。

## 源码及验证

- 三语正文：apps/web/src/content/guides/{zh,zh-hant,en}/choose-ai-telegram-groups.md。
- 三语分类入口：i18n/ui-ai-category.ts、views/CategoryPage.astro，仅AI分类启用。
- 构建快照补三个实际用户名，成员与日期仅为测试排序用合成数据，不代表生产数值；原AI分类排序断言按扩充快照校正，不改排序算法。
- 回归覆盖三语正文、实际资源链接、来源链接、分类首屏入口、latest/其他分类隔离、指南索引不重复、Google地图与原生繁中；原有全站内链与索引基线一并执行。

验证：hant单元及完整构建回归123项通过（154.26秒），包含生成页面全站内链、地图集合/语言关系、C1三语保留及C2三语原生正文与分类入口。Astro373文件零错误、零警告、2条既有提示；目标Biome及diff检查通过，文档相对链接无缺失。未进行真实手机视觉验收、登录群内观察或生产部署，不等待CI。

## 后续

发布后按正常观察窗口复核新版抓取；C3排行是下一独立节点。若后续要给群内体验评价，需要另有真实测试记录与授权；现阶段不编造评分或推荐人数。C2与C1分别交付，先合并父PR #211再处理本节点，避免漏掉原生繁中支持。
