# Adsterra 横幅广告状态

核验日期：2026-12-01。

- 工作树：`/workspace/tgbox-adsterra-detail`
- 分支：`codex/adsterra-detail-sidebar`
- 基线：`origin/main`（`fadb936`，已包含已合并的 #102 首页横幅与 #103 TinyAdz，不含其他未合并分支）
- PR：https://github.com/forfreek/tgbox/pull/104 （正式 PR，未合并）
- 提交：`04b7f4a`
- 生产：本节点未合并、未部署。首页 728×90 / 320×50 已随 #102 在线上。

## 已完成

- 首页横幅见已合并的 [PR #102](https://github.com/forfreek/tgbox/pull/102)：`AdsterraBanner.astro`，按 `matchMedia("(min-width: 800px)")` 只注入一套官方脚本。本次未改该组件与 `HomePage.astro`。
- 新增 `apps/web/src/components/AdsterraRectangle.astro`，在 `DetailPage.astro` 中插入于 `DetailPromos` 之后、TinyAdz `detail-sidebar` 与 AADS 之前。视觉顺序：广告位招租 → Adsterra 300×250（key `451f53c9cf87dcba1e4126dd49f3b455`）→ TinyAdz → AADS。
- 详情页只加载这一套 300×250 脚本，不注入首页横幅，避免 `atOptions` 冲突。
- 同步计划、记忆、索引，并增加详情页构建契约测试。

## 本地校验（2026-12-01）

- `pnpm check`（`biome check .` + `turbo run typecheck`）通过。Biome 仍有 3 条既有 warning（admin 无效 suppress、BaseLayout `arguments`、超大 JSON），与本次改动无关。`astro check` 0 error / 0 warning；仅剩既有 `SearchDialog` `keyCode` hint，未引入新 hint。
- `apps/web/test/build.test.ts`：90/90 通过。
- `git diff --check` 通过。
- 未做浏览器真实填充或 Adsterra 后台验证。

## 下一步

- [PR #104](https://github.com/forfreek/tgbox/pull/104) 已开，等待授权再合并或部署。
- 上线后再核验真实填充与 Adsterra 后台统计。
