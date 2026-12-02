# Adsterra 广告状态

核验日期：2026-12-02。

- 工作树：`/workspace/tgbox-remove-socialbar-tinyadz`
- 分支：`codex/remove-adsterra-socialbar-tinyadz`
- 基线：`origin/main`（`e281b1a`，已包含已合并的 #102 首页横幅、#103 TinyAdz、#105 移除 Adcash、#106 Social Bar、#108、#109；不含未合并的 #104 详情侧栏 300×250 与 #107 Native Banner/Bitmedia 文档）
- PR：待开
- 生产：首页横幅已在线上；Social Bar 仍可能随已合并的 #106 出现在 https://tgsearch.app/ ，需合并并部署后才会消失；Native Banner 仍以用户确认为线上状态，且不在本分支模板中

## 已完成

- 已删除 `AdsterraSocialBar.astro`，并从 `BaseLayout.astro` 移除 import 与渲染。
- 已将构建测试改为断言公共页与 Mini App 均不含 Social Bar `/14/` 脚本与 key `9b067bd76d3b274abf91bc951fc26e85`；首页 `/22/` 横幅断言保持不变。
- 已更新本专题计划/状态/记忆，以及 `docs/INDEX.md`。

## 背景

- [PR #102](https://github.com/forfreek/tgbox/pull/102) 已于 2026-12-01 合并并部署。
- [PR #106](https://github.com/forfreek/tgbox/pull/106) 已于 2026-12-02 合并并触发部署，将 Social Bar 接入公共页。
- [PR #104](https://github.com/forfreek/tgbox/pull/104) 与 [PR #107](https://github.com/forfreek/tgbox/pull/107) 仍未合并，本次不改动、不以它们为基线。

## 下一步

- 独立正式 PR 待开，等待授权再合并或部署。
- 未获授权前不合并、不部署。
