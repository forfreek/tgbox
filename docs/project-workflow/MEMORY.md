# 项目交付规则记忆

2026-12-26 PR #255 CI51957363448失败定位：Web的ai-summary-build与build测试文件同时运行Astro构建，争用node_modules/.vite/deps_ssr，重命名时ENOTEMPTY。Lint/typecheck通过，Web已有605项通过、11项跳过；本次将默认Web Vitest配置fileParallelism设为false，串行执行共享Astro/Vite状态的测试文件。未修改业务源码、配额、工作流或分支保护。本地联合运行test/build.test.ts与test/ai-summary-build.test.ts，2个文件132项全部通过（168.16秒），配置Biome及git diff --check通过。已追加PR #255，CI将由推送触发，未查询或等待重跑结果，未合并部署。

2026-12-26：根据用户明确要求，交付不以CI完成为前提。保留必要本地验证、文档同步及状态披露，CI通过不代表合并部署授权。人工确认是后续操作依据；已有确认在其范围内有效，不反复询问。规则入口为根AGENTS.md的“CI与人工确认”。不修改工作流文件或分支保护。

本次同时更新原任务入口本地AGENTS.md，使当前工作入口立即采用该规则；仓库版本通过独立PR提交，尚未合并。原工作区用户已有修改不纳入提交。

规则仓库交付：草稿[PR #255](https://github.com/forfreek/tgbox/pull/255)。本轮不查询或等待CI，人工确认前不合并。
