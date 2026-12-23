# 快搜三语评测替换

2026-12-23 快搜三语评测发布完成：#234与摘要修补#235均已按授权普通合并，最终源码529c7f263f3e5e0a479dc6620061ff7af4ddb46c。Web部署51223811092成功（UTC02:02:41，Worker版本90dd54fa-9b36-495b-9dc6-da9a9baf1ab3），补丁PR CI51223503191成功，main CI51223810947仍运行（此时快照）。标准URL22项线上核验全部通过，含三语SEO标题/描述/摘要原文、正文仅站内链接、快搜详情本地化链接、15组测试数据、规范地址/语言互链、五类替换入口、旧比较文章三语404和Google地图。简体SEO标题为“Telegram 快搜（@kuai）使用指南与真实评测：15组关键词实测”，描述和摘要独立配置。发布记录分支codex/tgsearch-kuai-release-record，记录[草稿PR #236](https://github.com/forfreek/tgbox/pull/236)，工作树沿用 C:/Users/123/.codex/worktrees/tgsearch-remove-ai-guide/tgbox。下方未部署及首次失败记录为历史。

2026-12-23 #234已按授权合并发布，源码d880f93，部署51222134358成功。线上22项核验仅繁体文章/列表摘要原文比较2项发现“占比”被OpenCC变为“佔比”，其余20项通过。现补原生繁体指南摘要保留标记及定向回归；简体SEO标题/描述/摘要均已确认。分支codex/tgsearch-kuai-release；补丁131项测试通过（完整构建120+繁体11，165.66秒），Web类型零错误警告/2项既有提示，diff通过；补丁待发布。

2026-12-23 按站主供稿新增快搜三语独立评测 telegram-kuai-search-review，删除旧比较文章 telegram-search-bots-review 三语正文并替换首页、机器人目录、搜索分类和搜索机器人详情入口。快搜链接改为对应语言/detail/kuai/，TGSearch首页链接本地化；删除公告频道、交流群字段及外部公告链接，不将公告冒充站内来源。保留测试表格、样本边界及结论。繁体/英文SEO标题、Meta Description、文章摘要按站主原文配置；新增可选summary供文章页和列表使用，其他文章仍回退description。沿用工作树 C:/Users/123/.codex/worktrees/tgsearch-remove-ai-guide/tgbox，分支codex/tgsearch-kuai-guide，独立[草稿PR #234](https://github.com/forfreek/tgbox/pull/234)，未合并部署。完整构建120项通过（167.29秒），Web类型383文件零错误警告、2项既有提示，三语站外URL/公告字段检查及diff检查通过。

供稿为站主2026-12-23本轮三语附件，文中测试与数字属于站主提供的实测记录。本轮未自行运行机器人调查、验证报价/用户数或支付操作。仅作文章替换、站内链接处理与SEO配置，不改写样本结论。

源码：apps/web/src/content/guides/{zh,zh-hant,en}/telegram-kuai-search-review.md。入口：GuideLinks.astro、CategoryPage.astro、ui-guide-links.ts。摘要：content.config.ts可选字段，GuidePage.astro及GuidesIndexPage.astro使用summary回退description；SEO仍用description。旧文章不设置误导性的跳转。

验收：旧三语页面不生成，新页面Article/语言关联/规范地址及Google地图有效；旧入口无残留，正文无站外链接，三语数据和提供的SEO原文保留。最终结果记录STATE/MEMORY。


## 发布验证（2026-12-23）

[最终部署51223811092](https://github.com/forfreek/tgbox/actions/runs/51223811092)成功。本地131项（完整构建120+繁体11，165.66秒）、Web类型零错误警告/2项既有提示通过。

首次部署51222134358已确认简体SEO等正确，但繁体摘要“占比”被OpenCC转换为“佔比”，已在#235保留原生繁体摘要并加入回归。补丁刚发布首轮文章摘要仍读到旧响应，随后标准URL返回新标记与原文，最终整轮22项通过。核验脚本及结果位于本工作树.scratch/kuai-release/check.py、http.json（本地证据）。不声称浏览器视觉或重新执行了快搜实测。

本次沿用现有Web发布，不部署Bot/Admin、不修改配额、防护或新增资源。
