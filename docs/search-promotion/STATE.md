# 搜索推广优先状态

核验日期：2026-12-04（Asia/Shanghai）。

- 工作树：`C:/Users/123/tgbox-search-promotion`。
- 实施分支：`codex/search-promotion-order`，堆叠于计划分支 `codex/search-promotion-plan`；原基线 main `341a0e2`。
- 计划草稿 PR #141：https://github.com/forfreek/tgbox/pull/141。代码草稿 PR #142：https://github.com/forfreek/tgbox/pull/142，base 为计划分支。
- 用户最终确认：以首页排名模块的条目推广类型为来源，频道、群组、机器人均适用；不是只取机器人。命中的有效推广优先，不显示搜索推广标识，不做大改。
- 已核对首页 `hotEntries` / `hotPool`、`EntryListRow`、共享 `EntryView.promo` / `entryProductKinds`，以及搜索框先截取前 10 条的现状。
- 已实施：原词命中集合内有效推广优先，组内保持原相关性，去重后截取 10 条；没有新增可见标识、数据库访问或全量结果正文读取。Mini App 搜索未改。
- 13 项 Web 排序/搜索/首页单测、29 项 snapshot 回归、4 项新增 Edge E2E 通过。后者使用真实安装版 Pagefind 1.5.2 与合成索引，验证三语、原第 10 条外的推广提前、无命中不插入、构建输出资格与首页一致；不代表线上相关性准确率。
- Web 类型检查：358 文件，0 错误、0 警告，保留原 keyCode 弃用提示。变更文件 Biome 与 git diff --check 通过。
- 首轮 snapshot 有 5 项超过默认 5 秒限时，使用单 worker、30 秒限时复跑 29 项全过，未修改测试配置。首次类型检查发现测试夹具数组访问 undefined，修正后通过。
- 首轮混合 E2E 14 项有 7 项失败：新增两项因浏览器自动选择英文，明确语言后重跑全过；原有漂流瓶、语言切换、go 状态、移动导航、分享五项失败，包含英文环境下的中文定位/断言。五项不记为通过，未修改无关代码。
- Browser 插件/skill 未提供，依 frontend-testing-debugging 使用仓库 Playwright 与本机 Edge；真实生产浏览器验收未执行。
- 推广资格继承首页构建快照。到期、撤回、下架等变化须后续快照、网站及搜索索引构建同步生效，不能视为实时；不新增失效规则。旧索引无字段时自然排序。
- 未合并、部署或修改生产资源。下一步：代码 PR 审阅及 CI；先处理计划 #141，再按依赖处理代码 PR。发布仍须后续明确授权，并同步页面和搜索索引。

- 本地渲染点验：127.0.0.1:4329/en/?q=Telegram，Edge 1440×1000 / 390×844；页面标题与路径正确、搜索有内容、无框架错误覆盖层、pageerror 为 0。桌面与手机截图在本机临时目录 tgbox-search-promotion-desktop.png / mobile.png，未入库。外部头像请求按离线验收规则阻断。
