# 搜索推广优先项目记忆

## 2026-12-04 堆叠合并收口修正

- #141 先合入 main，随后 #142 仍以计划分支为 base 合并，导致代码只在计划分支，main 不含实现。检查 PR 的 MERGED 状态不够；应核对 baseRefName、mergeCommit 祖先关系及最终 main 的源码文件。
- 用户重新部署后无变化的根因已由 main 9f283e8 和线上 SearchDialog.MV0XFZYu.js 无 entryPromotion 双重验证。部署 47286922815 本身成功，但构建输入缺少代码。
- 补入分支 `codex/search-promotion-main` 基于当前 main，只移植原实现及专题记录；索引冲突保留两个入口，不撤销 #143 语言提示。
- 后续堆叠交付：父 PR 合并后，先核对/调整子 PR base 为 main，再合并；交付必须核验代码进入 main，不能只按 PR 编号顺序操作或用旧分支结果代替部署结果。

## 2026-12-04 决策与证据

- 用户从适度加权进一步明确为：命中的有效推广排在普通条目前。无需固定推广位或新增搜索标识。
- 用户最后纠正来源口径为“首页排名模块的推广作为类型来源，不限制机器人群组频道”。此前“机器人首页推广”不能被解释为仅机器人类别或仅 `pin`。
- 首页列表 `apps/web/src/components/EntryListRow.astro` 以 `entry.promo` 判断推广展示；`apps/web/src/lib/home.ts` 的 `hotPool` 同样以 `promo !== null` 生成推广标记。`promotedFirst(..., "site")` 只置顶 `pin`，不能用其置顶条件替代本任务的列表推广类型边界。
- `packages/shared/src/site-data.ts`：`EntryView.promo` 为最高有效条目推广或 null，含管理员手动 pin；类型复用 `packages/shared/src/settings.ts` 的 `entryProductKinds`，即 highlight/category_pin/pin。不直接以原始订单或购买记录判定有效资格。
- banner/announcement 是独立广告产品，排除于本专题数据源。类型来源与候选名单分离，不能把首页可见排名或截断热门池当作完整名单。
- `apps/web/src/components/search/SearchDialog.tsx` 当前先 slice 前 10 条再读取结果；仅重排这 10 条会漏掉后面的匹配推广。应在截取展示条数前处理候选。
- 本节点仅核对源码并记录计划；没有运行时变更，未验证真实线上状态、到期传播延迟或最终实现方案。实施前须重新核验易变事实。

- 本节点草稿 PR #141：https://github.com/forfreek/tgbox/pull/141；文档 diff 检查通过，未运行功能测试。

## 2026-12-04 代码节点

- `codex/search-promotion-order` 堆叠于计划分支，保留计划节点历史边界。
- `DetailPage.astro` 从同一 `EntryView.promo` 输出隐藏 `entryPromotion:active` 字段，空 span 不引入搜索正文或可见标识。
- `src/lib/search-promotion.ts` 并行发起原词搜索和同词推广过滤，后者只提供 ID。原搜索结果为唯一候选；`toSorted` 稳定排序保证组内相关性，按 ID 去重后截取 10 条，最后才读取正文。未增加 SQL 或全量 fragment 请求。
- `SearchDialog.tsx` 保留查询处理、分析采集、过期结果取消、三语链接及错误界面。Pagefind 类型仅扩展原生 ID 和可选过滤参数；Mini App 行为保持。
- 过滤失败或旧索引无字段回退原顺序；原搜索失败走原错误处理。测试专门验证不属于原关键词命中集合的推广不能进入结果。
- `packages/snapshot/src/build-site-data.ts` 现有 approved 条目/推广规则生成 promo，手动 is_promoted 映射 pin。搜索继承首页快照语义，不新增订单推断、产品类型或实时失效机制。
- 已通过 13 Web 单测、29 snapshot 回归、4 新增真实 Pagefind/Edge 场景及 358 文件类型检查；首轮失败及未通过的旧 E2E 详见 STATE，不能表述为全仓全过。
- 参考 Pagefind 官方 filtering / JS API filtering 文档，实际以安装版 1.5.2 验证；Modern Web Guidance js 用于不修改原数组的排序，React async-parallel 用于独立检索并行。

- 本地默认快照实际索引桌面/手机点验通过，无新增角标、无 pageerror；截图保存在本机临时目录。临时点验服务器须对 Windows 根目录先 path.resolve，否则 serveStatic 的 startsWith 保护会返回 404；修正测试服务器路径后正常。

- 代码草稿 PR #142 https://github.com/forfreek/tgbox/pull/142，base=codex/search-promotion-plan，源码提交5a69e93；计划#141后按顺序处理。

- main补入分支复核：13单测、8专项Edge、358文件类型及6文件Biome通过；与原#142对应的搜索源码和新增E2E逐字相同。旧快照29项不在本轮重复运行，没有修改快照代码。

- 恢复PR #144 https://github.com/forfreek/tgbox/pull/144，base=main，分支codex/search-promotion-main。代码及记录已推送，CI按当前头核验，合并和生产发布尚待明确授权。
