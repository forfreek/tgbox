# 开源链接变更

2026-12-05：页头和页脚开源入口使用现有 upstreamRepoUrl，指向 https://github.com/TGrpg/tgbox 。关于页仍分别说明本站源码和上游项目；许可证与 Organization sameAs 保留其真实归属。

验证：Node 静态断言确认两处入口引用上游常量、地址正确；git diff --check 通过。未构建、未浏览器点验、未部署。

交付：草稿 PR #156；提交钩子 Biome 检查通过。使用本工作树 GitHub noreply 提交邮箱以满足远端邮箱隐私保护。

2026-12-05 CI修复：失败运行47508062931中两项构建断言仍期待本站仓库。仅更新页脚与繁中外链断言为原始项目，补三语页头链接断言；保留关于页和Organization sameAs的本站仓库断言。本地 pnpm --filter @tgbox/web exec vitest run test/build.test.ts：94/94通过（129.87秒），git diff --check通过。
