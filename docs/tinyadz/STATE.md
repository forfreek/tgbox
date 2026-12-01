# TinyAdz 广告接入状态

核验日期：2026-12-01。

- 工作树：`/workspace/tgbox-tinyadz`
- 分支：`codex/tinyadz-placements`
- 基线：`origin/main`（`b9c254b`，已包含已合并的 #102 Adsterra，不含其他未合并分支）
- PR：https://github.com/forfreek/tgbox/pull/103 （正式 PR，未合并）
- 提交：`3b95ac79674a1bd3f6644c155e0c5256a8d897bf`
- 生产：未合并、未部署

## 已完成

- 新增 `apps/web/src/components/TinyAdzSlot.astro` 与 `TinyAdzScript.astro`。
- `HomePage.astro`：在 Adsterra 与 HomePromos 之间放入 `home-hero-promos`；在 AADS 与「新近收录」之间放入 `home-rank-latest`。
- `DetailPage.astro`：在详情侧栏 DetailPromos 与 AADS 之间放入 `detail-sidebar`。
- `BaseLayout.astro` 仅增加 `before-body-end` 插槽，把页面脚本放到 `</body>` 前；未改动既有 Adcash、AdSense、GTM 标签。
- 同步计划、记忆、索引，并增加构建契约测试。

## 本地校验（2026-12-01）

- `pnpm check`（`biome check .` + `turbo run typecheck`）通过。Biome 仍有 3 条既有 warning（admin 无效 suppress、BaseLayout `arguments`、超大 JSON），与本次改动无关。`astro check` 0 error / 0 warning；仅剩既有 `SearchDialog` `keyCode` hint，未引入新 hint。
- `apps/web/test/build.test.ts`：89/89 通过。
- `git diff --check` 通过。
- 未做浏览器真实填充或 TinyAdz 后台验证。

## 下一步

- [PR #103](https://github.com/forfreek/tgbox/pull/103) 已开，等待授权再合并或部署。
- 上线后再核验真实填充与 TinyAdz 后台统计。
