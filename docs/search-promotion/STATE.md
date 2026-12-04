# 搜索推广优先状态

核验日期：2026-12-04（Asia/Shanghai）。

- 工作树：`C:/Users/123/tgbox-search-promotion`。
- 分支：`codex/search-promotion-plan`；基线：`origin/main` 的 `341a0e2`。
- 本节点：仅文档，需求及实施计划已记录。草稿 PR #141：https://github.com/forfreek/tgbox/pull/141。
- 用户最终确认：以首页排名模块的条目推广类型为来源，频道、群组、机器人均适用；不是只取机器人。命中的有效推广优先，不显示搜索推广标识，不做大改。
- 已核对首页 `hotEntries` / `hotPool`、`EntryListRow`、共享 `EntryView.promo` / `entryProductKinds`，以及搜索框先截取前 10 条的现状。
- 尚未实施或运行排序测试、构建及浏览器验收；未合并、部署或修改生产资源。
- 文档验证：git diff --check 通过；提交钩子无适用的文档检查任务。初次推送因邮箱隐私保护拒绝，改用账户 noreply 作者地址后推送成功。`n- 下一步：按 [PLAN](PLAN.md) 实施最小改动。实际推广有效性传播延迟和搜索候选策略仍须实施时核验。

