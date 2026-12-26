# 项目交付规则状态

2026-12-26 PR #255 CI51957363448失败定位：Web的ai-summary-build与build测试文件同时运行Astro构建，争用node_modules/.vite/deps_ssr，重命名时ENOTEMPTY。Lint/typecheck通过，Web已有605项通过、11项跳过；本次将默认Web Vitest配置fileParallelism设为false，串行执行共享Astro/Vite状态的测试文件。未修改业务源码、配额、工作流或分支保护。本地联合运行test/build.test.ts与test/ai-summary-build.test.ts，2个文件132项全部通过（168.16秒），配置Biome及git diff --check通过。已追加PR #255，CI将由推送触发，未查询或等待重跑结果，未合并部署。

2026-12-26：用户要求“CI不需要等待，等人工确认”。已更新根AGENTS.md，完成必要本地验证和文档同步后交付，不等待或反复轮询CI；注明已知状态，等待人工确认合并部署。同步原入口C:/Users/123/tgbox/AGENTS.md，保留原有规则。

工作树C:/Users/123/.codex/worktrees/ci-manual-confirm-rule/tgbox，分支codex/ci-manual-confirm-rule，草稿[PR #255](https://github.com/forfreek/tgbox/pull/255)，CI后台运行，本轮不查询或等待其完成。首次规则交付仅文档，git diff --check通过，未运行功能测试；后续CI修复验证见顶部最新记录。未合并部署。
