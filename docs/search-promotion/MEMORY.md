# 搜索推广优先项目记忆

## 2026-12-04 决策与证据

- 用户从适度加权进一步明确为：命中的有效推广排在普通条目前。无需固定推广位或新增搜索标识。
- 用户最后纠正来源口径为“首页排名模块的推广作为类型来源，不限制机器人群组频道”。此前“机器人首页推广”不能被解释为仅机器人类别或仅 `pin`。
- 首页列表 `apps/web/src/components/EntryListRow.astro` 以 `entry.promo` 判断推广展示；`apps/web/src/lib/home.ts` 的 `hotPool` 同样以 `promo !== null` 生成推广标记。`promotedFirst(..., "site")` 只置顶 `pin`，不能用其置顶条件替代本任务的列表推广类型边界。
- `packages/shared/src/site-data.ts`：`EntryView.promo` 为最高有效条目推广或 null，含管理员手动 pin；类型复用 `packages/shared/src/settings.ts` 的 `entryProductKinds`，即 highlight/category_pin/pin。不直接以原始订单或购买记录判定有效资格。
- banner/announcement 是独立广告产品，排除于本专题数据源。类型来源与候选名单分离，不能把首页可见排名或截断热门池当作完整名单。
- `apps/web/src/components/search/SearchDialog.tsx` 当前先 slice 前 10 条再读取结果；仅重排这 10 条会漏掉后面的匹配推广。应在截取展示条数前处理候选。
- 本节点仅核对源码并记录计划；没有运行时变更，未验证真实线上状态、到期传播延迟或最终实现方案。实施前须重新核验易变事实。

- 本节点草稿 PR #141：https://github.com/forfreek/tgbox/pull/141；文档 diff 检查通过，未运行功能测试。
