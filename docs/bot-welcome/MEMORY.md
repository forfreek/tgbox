# 项目记忆

2026-12-06：基于 main af681f3，独立工作树 C:/Users/123/.codex/worktrees/bot-welcome-rules/tgbox，分支 codex/bot-welcome-rules。

需求依据：本次用户明确指定收录标准及位置。简中使用“成员不足 200 人”“订阅人数不足 200 人”；繁中使用“複製貼上”“未滿”“訂閱人數”；英文区分 members/subscribers。200 人本身满足人数门槛。

源码：apps/bot/src/bot/i18n/{zh.ts,en.ts,zh-hant.gen.ts}；繁体本地化置于 packages/hant/src/bot-messages.ts，重新生成仍保留。start-help.ts 默认欢迎语及自定义覆盖逻辑未变。此次未新增自动审核或成员数拦截。

实际验证（2026-12-06）：Bot settings.test.ts 12 项通过；Bot tsc 通过；三处手工源码 Biome 检查通过；繁体生成文件一致性通过。人工核对三语新段落紧跟违规提示，人数门槛只涉及群组与频道。未执行生产修改、合并或部署；自定义欢迎语实际配置未查。

交付：独立草稿 PR #157，目标 main；未合并部署。

2026-12-06 末段口径：人数门槛只适用于群组/频道，删除三语“均按上述要求审核”；繁体末段为“一般收錄免費，審核結果會以私訊通知。”，英文 Standard listings are free. Review results will be sent by private message. 仅修改文案，用户明确要求不等 CI 直接合并。此前 #157 已部署，发布记录草稿 #158 为独立历史记录。

本次 PR #159：繁体生成完成，Biome检查通过，git diff --check通过；未等待 CI，未运行额外业务测试或部署。
