# Adsterra 广告状态

核验日期：2026-12-02。

- 工作树：`/workspace/tgbox-remove-socialbar-tinyadz`
- 分支：`codex/remove-adsterra-socialbar-tinyadz`
- 基线：`origin/main`（`e281b1a`，已包含已合并的 #102 首页横幅、#103 TinyAdz、#105 移除 Adcash、#106 Social Bar、#108、#109；不含未合并的 #104 详情侧栏 300×250 与 #107 Native Banner/Bitmedia 文档）
- PR：https://github.com/forfreek/tgbox/pull/116 （正式 PR，未合并）
- 提交：`d959f0cc785dc6542397422606100b38b21e81b2`
- 生产：首页横幅已在线上；Social Bar 仍可能随已合并的 #106 出现在 https://tgsearch.app/ ，需合并并部署后才会消失；Native Banner 仍以用户确认为线上状态，且不在本分支模板中

## 已完成

- 已删除 `AdsterraSocialBar.astro`，并从 `BaseLayout.astro` 移除 import 与渲染。
- 已将构建测试改为断言公共页与 Mini App 均不含 Social Bar `/14/` 脚本与 key `9b067bd76d3b274abf91bc951fc26e85`；首页 `/22/` 横幅断言保持不变。
- 已更新本专题计划/状态/记忆，以及 `docs/INDEX.md`。

## 背景

- [PR #102](https://github.com/forfreek/tgbox/pull/102) 已于 2026-12-01 合并并部署。
- [PR #106](https://github.com/forfreek/tgbox/pull/106) 已于 2026-12-02 合并并触发部署，将 Social Bar 接入公共页。
- [PR #104](https://github.com/forfreek/tgbox/pull/104) 与 [PR #107](https://github.com/forfreek/tgbox/pull/107) 仍未合并，本次不改动、不以它们为基线。

## 本地校验（2026-12-02）

- `pnpm check`（`biome check .` + `turbo run typecheck`）通过。Biome 仍有 3 条既有 warning（admin 无效 suppress、BaseLayout `arguments`、超大 JSON），与本次改动无关。`astro check` 0 error / 0 warning；仅剩既有 `SearchDialog` `keyCode` hint，未引入新 hint。
- `apps/web/test/build.test.ts`：90/90 通过。
- `git diff --check` 通过。

## 下一步

- [PR #116](https://github.com/forfreek/tgbox/pull/116) 已开，等待授权再合并或部署。
- 未获授权前不合并、不部署。


## 2026-12-03 PR #104 冲突整合

用户已授权合并 #104 及之后开放 PR；之前开放 PR 保持不动。最新 main 合入，保留 #116 对 TinyAdz / Social Bar 的删除，仅在 DetailPromos 后、AADS 前加入 300×250 广告。三语构建测试保留移除保护并核验位置、首页及 Mini App 隔离。此前等待授权状态为历史；当前分支 codex/adsterra-detail-sidebar，PR #104。验证结果随后按实际更新，真实广告填充未点验。

2026-12-03 验证：静态构建测试 91/91 通过，3 个变更源码文件 Biome 通过；相对 main 的 diff 检查通过。Web 类型检查及更新后 Linux CI 仍待完成。


## 历史记录：2026-12-02 #107 检索交付

# Adsterra 广告状态

核验日期：2026-12-02。

- 工作树：`/workspace/tgbox-remove-adsterra-native`
- 分支：`codex/remove-adsterra-native-banner`
- 基线：`origin/main`（`165746c`，已包含已合并的 #102 首页横幅、#103 TinyAdz、#105 移除 Adcash、#106 Social Bar 与 Native Banner 记录；不含未合并的 #104 详情侧栏 300×250）
- PR：https://github.com/forfreek/tgbox/pull/107
- 生产：首页横幅与 Social Bar 已在线上。Native Banner 按用户确认视为仍在线上；本次在仓库与可改 git 路径中未找到可删除的注入代码，故本 PR 不宣称站点已移除该单元。

## 已完成

- 已按 2026-12-02 授权检索并记录用户「移除 Native Banner」的要求（key `bc093558556970a201ae5249c1d40a5d`）。
- 已在构建测试中断言公共页与 Mini App 产物不含该 Native Banner key / `bauval.org/21/` / `container-{key}`。
- 未改 Social Bar、首页横幅、#104、TinyAdz、AADS、AdSense、GTM、Mini App。

## 背景

- [PR #102](https://github.com/forfreek/tgbox/pull/102) 已于 2026-12-01 合并并部署。
- [PR #106](https://github.com/forfreek/tgbox/pull/106) 已于 2026-12-02 合并并触发部署（Actions run 46693407172 随后已成功）；Social Bar 已出现在公共页首屏 HTML。
- [PR #104](https://github.com/forfreek/tgbox/pull/104) 仍未合并，本次不改动。

## 下一步

- 与 Bitmedia 移除记录放在同一独立 PR 交付后，不合并、不部署。详见 `docs/bitmedia/`。
- 若需继续定位线上可见的 Native Banner，用浏览器检查首屏后的客户端注入，或检查 GTM 未发布工作区 / Adsterra 后台投放；不在未授权时改这些控制台。


## 2026-12-03 #107 整合

用户已授权合并。本次保留 main 已删除的 Social Bar/TinyAdz 与 #104 详情广告；增加 Native Banner/Bitmedia 缺席断言，不宣称已定位或删除外部注入。旧等待授权与线上状态仅为当时快照。原头 CI 通过，更新后 CI 待核验。


## 2026-12-03 合并核验

用户授权 #104 及之后开放 PR 合并，之前开放 PR 保持不动。#104 已合入 main affd249，更新后全仓 CI 47037032194 成功；本地构建 91/91、Web 类型 0 错误/0 警告、变更源码 Biome 通过。#107 已合入 b8e02c8，整合 #104 后 CI 47037275670 成功；#110 已合入 4b1cfbd，冲突整合 CI 47037078035 成功。保留后续 TinyAdz / Social Bar 删除，未操作生产配额、迁移或外部广告设置。#104 触发现有 Web 自动发布，结果以 Actions 为准，真实广告填充未点验。本节取代旧等待授权及未合并快照。
