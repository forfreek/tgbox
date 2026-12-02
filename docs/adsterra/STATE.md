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
