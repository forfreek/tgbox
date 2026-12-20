# A2 现有反馈链路复核与范围收尾

2026-12-20 A2已提交[草稿PR #221](https://github.com/forfreek/tgbox/pull/221)，实现6353dbd，依赖#220/e294347。恢复 C:/Users/123/.codex/worktrees/tgsearch-feedback-review/tgbox、codex/tgsearch-feedback-review，读该树docs/search-quality/FEEDBACK-REVIEW.md、STATE.md、MEMORY.md。推广/横幅按站主已处理，仅保留一个公告；剩余反馈63项单元/集成、15项Edge和4项生产只读检查通过。仅文档，未改公告或部署，未发送真实反馈/通知，不等待CI，下一A3。

2026-12-20，用户确认推广、去重和首页横幅已经处理，目前只保留一个公告。本轮沿用该确认，不重复关闭、重做或删除公告，也不重新开发举报系统。

工作树 `C:/Users/123/.codex/worktrees/tgsearch-feedback-review/tgbox`，分支 `codex/tgsearch-feedback-review`，依赖 C8 [PR #220](https://github.com/forfreek/tgbox/pull/220) 的 `e294347`。本节点仅更新项目记录，无网站运行时代码、配置、资源或生产数据变更。

## 现有链路与结果

- 详情页现有 `ReportEntry` 对话框提供失效原因及“其他问题”、选填补充说明。简中、繁中和英文已有独立词条；页脚保留机器人联系与移除/举报邮箱。复用现有实现，不改按钮名称。
- 管理员处理记录状态、解释和审计，反馈提交或标为已处理不会自动改变资源发布状态。现有回归验证事务、并发处理、水位和已删除资源快照，无需另建审核系统。
- 2026-12-20 14:43:24–14:43:34 UTC，匿名 GET `/detail/kuai/` 及其繁中、英文页面均为200、完整HTML，存在对应语言按钮、组件及页脚邮箱；不是仅由本地源码推断入口已上线。
- 同次只读 `/api/reports/config` 返回200、no-store，`enabled=true`、`turnstileEnabled=false`。按现场配置记录，不将12月3日的验证码开启历史套作当前事实，也未调整开关或配额。公开配置中的其他字段不写入项目记录。

## 实际回归

在依赖树 `C:/Users/123/.codex/worktrees/tgsearch-tag-pagination/tgbox` 的 `e294347` 执行。本记录树与其 `apps/`、`packages/` 无源码差异，因此复用已安装依赖；不把不同代码版本的旧测试当作本轮结果。

| 范围 | 本轮结果 |
| --- | --- |
| Core 反馈与管理员流程 | 两文件25项通过，18.42秒 |
| Web 反馈接口集成 | 31项通过，12.54秒 |
| 客户端与验证组件加载器 | 7项通过，1.65秒 |
| 本地系统Edge端到端 | 15项通过，含夹具构建共1.6分钟 |
| 生产公开入口与配置 | 4项只读GET检查通过 |

复现命令：

```sh
pnpm --filter @tgbox/core exec vitest run test/entry-reports.test.ts test/entry-report-admin.test.ts --maxWorkers=1
pnpm --filter @tgbox/web exec vitest run --config vitest.analytics.config.ts test/entry-report.integration.ts --maxWorkers=1
pnpm --filter @tgbox/web exec vitest run src/lib/report-client.test.ts src/lib/report-turnstile.test.ts --maxWorkers=1
TGBOX_E2E_BROWSER_CHANNEL=msedge pnpm --filter @tgbox/web exec playwright test e2e/entry-report.spec.ts --workers=1
```

Windows最后一条先设置 `$env:TGBOX_E2E_BROWSER_CHANNEL='msedge'` 再执行pnpm部分。

15项浏览器测试覆盖三语320px暗色移动布局、桌面浅色、键盘焦点及Escape、首次加载点击、网络重试与重复提交、验证过期/失败/配置切换、Mini App新旧数据、搜索目标和返回按钮。使用本地静态夹具、模拟接口及验证供应商；外部请求被测试环境阻止，没有真实生产反馈、Telegram通知或用户消息。

## 范围与后续

A2 按用户最新确认收尾：推广和横幅记录为站主已处理，仅一个公告保留；反馈剩余项本轮回归通过。不是对全部外链内容进行新一轮审核，也不把用户确认表述成逐条生产投放审计。未发现需要修补的反馈缺陷，未新增功能或重复用例。

真实供应商令牌、真实报告落库和真实管理员/Telegram处理没有在生产操作；本地集成和浏览器结果不冒充这些生产行为，也不证明AdSense审核通过。原始公开HTML、响应头与脱敏核验摘要保存在本记录树 `.scratch/a2/`，不提交仓库。

下一独立节点为 A3：先读搜索分析专题，核对已有统计、隐私披露与同意/撤回路径。用户已说明异常峰值来自爬虫并完成防护，不重复归因或调整Cloudflare设置。
