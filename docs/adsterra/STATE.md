# Adsterra 广告状态

核验日期：2026-12-02。

- 工作树：`/workspace/tgbox-adsterra-native-docs`
- 分支：`codex/adsterra-native-banner-records`
- 基线：`origin/main`（`58f81c0`，已包含已合并的 #102 首页横幅、#103 TinyAdz、#105 移除 Adcash；不含未合并的 #104 详情侧栏 300×250）
- PR：https://github.com/forfreek/tgbox/pull/106 （正式 PR；用户已授权合并并触发部署）
- 生产：首页横幅已在线上；Native Banner 以用户确认为已在线上；Social Bar 在 #106 合并并完成部署后上线

## 已完成

- 已补记线上 Native Banner（key `bc093558556970a201ae5249c1d40a5d`）。
- 已将 Social Bar 官方标签接入公共页 `BaseLayout`（`</body>` 前），组件 `AdsterraSocialBar.astro`，不进入 Mini App。
- 已更新构建契约测试、本专题计划/状态/记忆，以及 `docs/INDEX.md`。

## 背景

- [PR #102](https://github.com/forfreek/tgbox/pull/102) 已于 2026-12-01 合并并部署。
- [PR #104](https://github.com/forfreek/tgbox/pull/104) 仍未合并，本次不改动。

## 下一步

- 按 2026-12-02 授权合并 [PR #106](https://github.com/forfreek/tgbox/pull/106) 并触发部署，不等待部署结束。
