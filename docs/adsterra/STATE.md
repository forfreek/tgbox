# Adsterra 广告状态

核验日期：2026-12-02。

- 工作树：`/workspace/tgbox-adsterra-native-docs`
- 分支：`codex/adsterra-native-banner-records`
- 基线：`origin/main`（`58f81c0`，已包含已合并的 #102 首页横幅、#103 TinyAdz、#105 移除 Adcash；不含未合并的 #104 详情侧栏 300×250）
- PR：https://github.com/forfreek/tgbox/pull/106 （正式 PR，未合并）
- 提交：`40556662`（记录提交；本条交付说明另计）
- 生产：首页横幅已在线上；Native Banner 以用户 2026-12-02 确认为已在线上；Social Bar 尚未接入仓库

## 已完成

- 按用户要求补记已在线上的 Adsterra Native Banner（key `bc093558556970a201ae5249c1d40a5d`，`bauval.org/21` + `container-{key}`），以及该单元影响手机端的反馈。
- 同步记录 Social Bar 官方标签与放置规则（key `9b067bd76d3b274abf91bc951fc26e85`），本次不写入源码。
- 更新本专题计划、状态、记忆，以及 `docs/INDEX.md`。

## 背景（已合并节点）

- [PR #102](https://github.com/forfreek/tgbox/pull/102) 已于 2026-12-01 合并并部署：三语言首页搜索区与赞助商推广之间的桌面 728×90 / 移动 320×50 横幅。历史工作树 `/workspace/tgbox-adsterra`，分支 `codex/adsterra-leaderboard`。
- [PR #104](https://github.com/forfreek/tgbox/pull/104) 仍为未合并的详情页 300×250，本次不改动。

## 下一步

- [PR #106](https://github.com/forfreek/tgbox/pull/106) 已开，等待授权再合并。
- Social Bar 若后续授权，另开独立 PR，将官方脚本放在公共页 `</body>` 前，不与本次文档 PR 混在一起。
