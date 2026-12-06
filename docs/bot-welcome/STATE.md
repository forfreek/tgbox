# 当前状态

2026-12-06 冲突修补核验：本分支 codex/bot-welcome-release 的草稿 PR #158 记录 #157 首次发布；已合入最新 main f735ffa，保留后续 #159 末段修改记录。下方版本、未部署等表述按各自阶段理解，不作为当前线上状态；后续发布记录另见 PR #160。当前工作树 C:/Users/123/.codex/worktrees/bot-welcome-rules/tgbox。本次仅解决文档冲突，未新增生产操作。

## 首次发布与后续修改的历史记录

2026-12-06：PR #157 已合并部署，main c935fb7；PR/main CI、Web 与 Bot 发布成功。Bot 新版 71b21fb6-a121-455c-93a0-988a332a8c61 100% 流量，线上三语源码确认。详见 RELEASE.md。

恢复工作树 C:/Users/123/.codex/worktrees/bot-welcome-rules/tgbox，发布记录分支 codex/bot-welcome-release。绑定、变量、日志与 Cron 保持。真实聊天展示待点验；后台自定义欢迎语覆盖规则保持。

2026-12-06：#157 已合并部署，发布记录在独立草稿 #158。当前追加删除三语欢迎语末段的共同审核表述，避免误解机器人人数门槛。工作树 C:/Users/123/.codex/worktrees/bot-welcome-rules/tgbox，分支 codex/bot-welcome-scope。

按用户要求推送后直接合并，不等待 CI；仅文字修改，未触发 Bot 部署。验证见 MEMORY.md。

本次交付 PR #159 https://github.com/forfreek/tgbox/pull/159 ，按授权推送后直接合并。
