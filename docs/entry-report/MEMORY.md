# 内容失效反馈项目记忆

日期：2026-12-02。进度以 [STATE](STATE.md) 为准，步骤和验收见 [PLAN](PLAN.md)。

## 决策与原因

1. 网站/Mini App 报告由 `tgbox-web` 接口接收，Bot 负责机器人交互/回调，Admin 管设置与处理。共享 core/db；复用基础能力不等于直接复用收录审批业务。
2. 反馈独立数据、限额、状态和回调。次数只提示核查，不自动下线或触发巡检/构建，避免滥用扩大数据库、外部请求与通知开销。
3. 验证码可手动开关，后端决定实际要求；关闭时保留防滥用。缺密钥或服务故障不能隐式放行。新增密钥、widget 等资源留至明确授权发布节点。
4. Mini App 的 initData 验证与 Turnstile 各有作用；WebView 技术可行不等于所有 Telegram 客户端已通过。iOS/Android/Desktop 真实验证列为独立验收，不伪造已测结果。
5. 网站存在匿名访问，不能直接套 Mini App 的 Telegram 身份；匿名会话不等于独立用户，IP 只作辅助。节点 1 固化身份、数据保留和限额契约。
6. 入口放详情卡片底部；沿用设计系统，仅警示色及标识区分。Mini App 列表空间有限，使用紧凑图标及可访问名称。
7. 不新增 Containers：现有负载与工作类型未提供容器化必要性。缓存、去重、SQL、异步削峰优先；当前不增加队列资源。证据及限制见 CAPACITY。

## 源码入口（2026-12-02，行动前重查）

- Web：`apps/web/wrangler.jsonc`、`src/views/DetailPage.astro`、`src/components/app/entry-card.tsx`、`src/lib/app-auth.ts`、`src/pages/api/app/submit.ts`。
- Core：`packages/core/src/submissions.ts`、`review-notify.ts`；现有通知接收人/发送模式可复用，收录 approve/reject 动作不可直接套用。
- Bot：`apps/bot/src/bot/submit.ts`、`support.ts`；聊天不能直接嵌验证码，可引导同一表单。
- 设置：`packages/shared/src/settings.ts`、`apps/admin/src/features/settings/`；反馈参数独立于 submitDailyLimit。

## 验证与限制

本节点只写计划，未实现接口/数据库/前台/后台；没有功能测试、真机验证或容量压测结果。上线开关、生产初值和最大并发尚未确认。实际文档检查与 PR/CI 结果在 STATE 记录，不能将历史负载窗口或旧构建测量作为当前容量保证。

2026-12-02 文档交付检查：9 个本地相对链接存在、git diff --check 通过；只提交专题文档和索引，不包含原入口用户修改。
2026-12-02 已交付草稿 PR #111 https://github.com/forfreek/tgbox/pull/111 ，base=main；计划提交 eba897e，后续记录提交只同步交付状态。GitHub 首次推送因作者邮箱隐私保护拒绝，改用该账户现有 noreply 邮箱重建未推送提交后成功，未更改账户或仓库邮箱设置。CI 结果行动前重查。
