# 项目交付规则状态

2026-12-26：用户要求“CI不需要等待，等人工确认”。已更新根AGENTS.md，完成必要本地验证和文档同步后交付，不等待或反复轮询CI；注明已知状态，等待人工确认合并部署。同步原入口C:/Users/123/tgbox/AGENTS.md，保留原有规则。

工作树C:/Users/123/.codex/worktrees/ci-manual-confirm-rule/tgbox，分支codex/ci-manual-confirm-rule，独立PR待创建。仅文档，git diff --check通过，不运行功能测试，不等待CI。未合并部署。
