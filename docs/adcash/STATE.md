# Adcash In-Page Push 移除状态

核验日期：2026-12-01。

- 工作树：`/workspace/tgbox-remove-adcash`
- 分支：`codex/remove-adcash`
- 基线：`origin/main`（`fadb936`，已包含已合并的 #100 Adcash 与 #103 TinyAdz，不含未合并的 #104 Adsterra 详情侧栏）
- PR：https://github.com/forfreek/tgbox/pull/105 （正式 PR，未合并）
- 提交：`259ef0ddd8568dc8266d84ce291e8747a2d446ba`
- 生产：线上仍可能含已合并的 #100 标签，需合并并部署后才会从 https://tgsearch.app/ 消失

## 已完成

- 已从 `apps/web/src/layouts/BaseLayout.astro` 的 `<head>` 移除 `aclib.js` 与 `aclib.runInPagePush({ zoneId: '12512254', maxAds: 2 })`。charset/viewport 之后直接接既有 GTM 与 AdSense 标签，二者未改。
- 全库检索 `adcash`、`aclib`、`acscdn`、`12512254`、`runInPagePush`、`In-Page Push`：运行时代码仅这一处；无独立组件、配置或测试断言。其他广告专题文档中的历史提及（例如「本次不改 Adcash」）保持原样。
- 同步更新本专题计划、状态、记忆，以及 `docs/INDEX.md`。

## 本地校验（2026-12-01）

- `pnpm check`（`biome check .` + `turbo run typecheck`）通过。Biome 仍有 3 条既有 warning（admin 无效 suppress、BaseLayout `arguments`、超大 JSON），与本次改动无关。`astro check` 0 error / 0 warning；仅剩既有 `SearchDialog` `keyCode` hint，未引入新 hint。
- `apps/web/test/build.test.ts`：89/89 通过。构建测试原本未断言 Adcash 脚本存在，无需改测试。
- `git diff --check` 通过。

## 下一步

- [PR #105](https://github.com/forfreek/tgbox/pull/105) 已开，等待授权再合并或部署。
- 未获授权前不合并、不部署。
