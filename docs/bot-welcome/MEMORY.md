# 项目记忆

2026-12-06：基于 main af681f3，独立工作树 C:/Users/123/.codex/worktrees/bot-welcome-rules/tgbox，分支 codex/bot-welcome-rules。

需求依据：本次用户明确指定收录标准及位置。简中使用“成员不足 200 人”“订阅人数不足 200 人”；繁中使用“複製貼上”“未滿”“訂閱人數”；英文区分 members/subscribers。200 人本身满足人数门槛。

源码：apps/bot/src/bot/i18n/{zh.ts,en.ts,zh-hant.gen.ts}；繁体本地化置于 packages/hant/src/bot-messages.ts，重新生成仍保留。start-help.ts 默认欢迎语及自定义覆盖逻辑未变。此次未新增自动审核或成员数拦截。

实际验证（2026-12-06）：Bot settings.test.ts 12 项通过；Bot tsc 通过；三处手工源码 Biome 检查通过；繁体生成文件一致性通过。人工核对三语新段落紧跟违规提示，人数门槛只涉及群组与频道。未执行生产修改、合并或部署；自定义欢迎语实际配置未查。

交付：独立草稿 PR #157，目标 main；未合并部署。

2026-12-06 发布已完成：#157 合并 main c935fb7，Bot 运行47612547129及main CI47612545528成功，三语代码线上确认；版本和不变项详见 RELEASE.md。发布记录分支 codex/bot-welcome-release。
