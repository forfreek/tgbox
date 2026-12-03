# 当前状态

核验日期：2026-12-03 11:45（Asia/Shanghai）。

- 工作树：C:/Users/123/tgbox-detail-new-tab；当前记录分支 codex/detail-new-tab-release，基于 main 0cd3f16。实现分支 codex/detail-open-new-tab 保留历史边界。
- [PR #127](https://github.com/forfreek/tgbox/pull/127) 已合并，合并提交 0cd3f16a9ddbf266f3939feae4020b82ee321c5a。用户本轮明确授权合并部署。
- PR CI [47029162122](https://github.com/forfreek/tgbox/actions/runs/47029162122)、main CI [47029564330](https://github.com/forfreek/tgbox/actions/runs/47029564330) 均通过。
- [Build & deploy 47029564407](https://github.com/forfreek/tgbox/actions/runs/47029564407) 成功，Web 部署、首页 canonical 和 Pagefind 冒烟检查完成；沿用现有部署流程与配置。
- 本地验证：Telegram 链接 15 项、Web 类型检查 348 文件（0 错误、0 警告、1 个既有提示）、两处 Biome 和 git diff --check 通过。
- 线上 HTTP 验证：/detail/telegramtips/、/en/detail/telegramtips/、/zh-hant/detail/telegramtips/ 均 200，每页主按钮与悬浮按钮均有 target="_blank"、rel="noopener"，各语言 /go/?u=telegramtips 不变。
- 未验证：真实浏览器前台焦点、手机系统偏好与外部 Telegram 打开。截图条目 /detail/androidthemes/ 返回 404，不将其作为此次发布验收样本；本次未改条目数据。
- 下一步：发布已完成；记录分支仅补文档，不需再次部署。

2026-12-03：用户授权合并 #128，整合 main 索引冲突，保留直达发布记录与 Adsterra 入口；仅文档，无运行时变更。原头 CI 通过，整合后 CI 待核验。
