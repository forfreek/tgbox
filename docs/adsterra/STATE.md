# Adsterra 横幅广告状态

核验日期：2026-12-01。

- 工作树：`/workspace/tgbox-adsterra`
- 分支：`codex/adsterra-leaderboard`
- 基线：`origin/main`（`2906453`，已包含已合并的 #101，不含其他未合并分支）
- PR：https://github.com/forfreek/tgbox/pull/102 （正式 PR，未合并）
- 提交：`762d484536154ad61c48fe93f214fb8538cdce1f`
- 生产：未合并、未部署

## 已完成

- 新增 `apps/web/src/components/AdsterraBanner.astro`，在 `HomePage.astro` 中插入于 `HomeHero` 与 `HomePromos` 之间。
- 用 `matchMedia("(min-width: 800px)")` 只注入对应一套官方脚本，避免 `atOptions` 互相覆盖。
- 同步计划、记忆、索引，并增加首页构建契约测试。

## 本地校验（2026-12-01）

- `pnpm check`（`biome check .` + `turbo run typecheck`）通过。Biome 仍有 3 条既有 warning（admin 无效 suppress、BaseLayout `arguments`、超大 JSON），与本次改动无关。`astro check` 0 error / 0 warning；仅剩既有 `SearchDialog` `keyCode` hint，未引入新 hint。
- `apps/web/test/build.test.ts`：88/88 通过。
- `git diff --check` 通过。
- 未做浏览器真实填充或 Adsterra 后台验证。

## 下一步

- [PR #102](https://github.com/forfreek/tgbox/pull/102) 已开，等待授权再合并或部署。
- 上线后再核验真实填充与 Adsterra 后台统计。
