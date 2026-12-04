# 搜索推广优先状态

核验日期：2026-12-04（Asia/Shanghai）。

## 最新：main 补入修复（2026-12-04）

- 当前工作树仍为 `C:/Users/123/tgbox-search-promotion`，当前分支为 `codex/search-promotion-main`，基线为 main `9f283e8`。下方原堆叠分支记录为历史。
- 根因已核验：计划 #141 于 14:45:02 合入 main，代码 #142 于 14:46:45 才合入计划分支 `codex/search-promotion-plan`（合并提交 a028383）。#142 虽显示 MERGED，代码并未进入 main。原堆叠 PR 的最终目标核验遗漏，不能把 #142 已合并当作生产已具备功能。
- 最新生产构建部署 47286922815 成功，源码为 main 9f283e8，确实未含 `src/lib/search-promotion.ts`。线上 `/_astro/SearchDialog.MV0XFZYu.js` 不含 entryPromotion，用户重新部署没有变化符合实际；不是用户关键词条件问题。
- 已将原实现提交移植到当前 main；仅 docs/INDEX.md 追加入口有冲突，保留两侧入口后解决。语言提示 #143 的源码和其他 main 变更保持，不整分支覆盖 main。
- 用户再次明确所有符合原搜索条件的有效推广均提前；匹配逻辑和已确认的类型范围不变。
- 本分支 13 项 Web 专项单测、8 项专项 Edge E2E、358 文件 Web 类型检查（0错误/0警告，原keyCode提示保留）、6文件Biome及diff检查通过。原代码 CI 47283132853 已成功，不代表本分支 CI 或部署结果。
- 修复 PR #144 https://github.com/forfreek/tgbox/pull/144 直接指向 main；未合并、部署或改生产资源。必须核验代码真正进入 main 后，再核验 Web 和 Pagefind 同步发布。

## 历史：原代码节点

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
