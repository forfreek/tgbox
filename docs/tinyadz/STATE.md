# TinyAdz 广告移除状态

核验日期：2026-12-02。

- 工作树：`/workspace/tgbox-remove-socialbar-tinyadz`
- 分支：`codex/remove-adsterra-socialbar-tinyadz`
- 基线：`origin/main`（`e281b1a`，已包含已合并的 #103 TinyAdz 与 #106 Social Bar；不含未合并的 #104、#107）
- PR：https://github.com/forfreek/tgbox/pull/116 （正式 PR，未合并）
- 提交：`d959f0cc785dc6542397422606100b38b21e81b2`
- 生产：TinyAdz 仍可能随已合并的 #103 出现在 https://tgsearch.app/ ，需合并并部署后才会消失

## 已完成

- 已删除 `apps/web/src/components/TinyAdzSlot.astro` 与 `TinyAdzScript.astro`。
- 已从 `HomePage.astro` 移除 `home-hero-promos`、`home-rank-latest` 两处容器及其仅为 TinyAdz 预留间距的包裹层，首页恢复为 Adsterra 横幅后直接接 HomePromos，AADS 后直接接「新近收录」。
- 已从 `DetailPage.astro` 移除 `detail-sidebar` 容器与 `before-body-end` 脚本，侧栏恢复为 DetailPromos 后直接接 AADS。
- 已从 `BaseLayout.astro` 删除仅为 TinyAdz 而加的 `before-body-end` 插槽。
- 已将构建测试改为断言公共页与 Mini App 均不含 TinyAdz 脚本、site id 与容器。
- 已更新本专题计划/状态/记忆，以及 `docs/INDEX.md`。

## 背景

- [PR #103](https://github.com/forfreek/tgbox/pull/103) 已于 2026-12-01 合并（merge `fadb936`）。

## 本地校验（2026-12-02）

- `pnpm check`（`biome check .` + `turbo run typecheck`）通过。Biome 仍有 3 条既有 warning（admin 无效 suppress、BaseLayout `arguments`、超大 JSON），与本次改动无关。`astro check` 0 error / 0 warning；仅剩既有 `SearchDialog` `keyCode` hint，未引入新 hint。
- `apps/web/test/build.test.ts`：90/90 通过。
- `git diff --check` 通过。

## 下一步

- [PR #116](https://github.com/forfreek/tgbox/pull/116) 已开，等待授权再合并或部署。
- 未获授权前不合并、不部署。
