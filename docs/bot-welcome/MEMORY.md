# 项目记忆

2026-12-06：基于 main af681f3，独立工作树 C:/Users/123/.codex/worktrees/bot-welcome-rules/tgbox，分支 codex/bot-welcome-rules。

需求依据：本次用户明确指定收录标准及位置。简中使用“成员不足 200 人”“订阅人数不足 200 人”；繁中使用“複製貼上”“未滿”“訂閱人數”；英文区分 members/subscribers。200 人本身满足人数门槛。

源码：apps/bot/src/bot/i18n/{zh.ts,en.ts,zh-hant.gen.ts}；繁体本地化置于 packages/hant/src/bot-messages.ts，重新生成仍保留。start-help.ts 默认欢迎语及自定义覆盖逻辑未变。此次未新增自动审核或成员数拦截。

实际验证（2026-12-06）：Bot settings.test.ts 12 项通过；Bot tsc 通过；三处手工源码 Biome 检查通过；繁体生成文件一致性通过。人工核对三语新段落紧跟违规提示，人数门槛只涉及群组与频道。未执行生产修改、合并或部署；自定义欢迎语实际配置未查。

交付：独立草稿 PR #157，目标 main；未合并部署。

2026-12-06 发布已完成：#157 合并 main c935fb7，Bot 运行47612547129及main CI47612545528成功，三语代码线上确认；版本和不变项详见 RELEASE.md。发布记录分支 codex/bot-welcome-release。

2026-12-06 末段口径：人数门槛只适用于群组/频道，删除三语“均按上述要求审核”；繁体末段为“一般收錄免費，審核結果會以私訊通知。”，英文 Standard listings are free. Review results will be sent by private message. 仅修改文案，用户明确要求不等 CI 直接合并。此前 #157 已部署，发布记录草稿 #158 为独立历史记录。

本次 PR #159：繁体生成完成，Biome检查通过，git diff --check通过；未等待 CI，未运行额外业务测试或部署。

2026-12-06：#159 已合并并按用户“部署”授权发布。main f735ffaba9ac8606f30387781dff8b27da55da6b，Bot运行47613326724成功，新版本c2516a46-7f47-4bf5-b12e-716ef68b63ef承接100%流量。Cloudflare只读下载当前代码核对三语末段及旧句删除均通过，绑定/变量/日志配置/Cron与发布前一致。Bot普通GET为预期404。未发送模拟Telegram消息，真实/start待用户点验；自定义欢迎语覆盖规则保持。

本节点仅追加发布记录，git diff --check；不因记录再次触发部署。

2026-12-06 PR #158 冲突修复：合入 main f735ffa，三份追加文档（INDEX/STATE/MEMORY）保留 #157 发布证据及 #159 后续文案记录，STATE注明各阶段历史边界。PR 相对 main 仅文档，不覆盖后续三语源码。git diff --check、冲突标记检查通过；不运行无关业务测试，不合并PR或部署。

2026-12-06 PR #160冲突修复：INDEX保留欢迎语末段发布入口及AI正文专题入口，MEMORY保留#159部署证据与#158历史冲突修补记录。同步STATE说明#159已合并及当前发布记录分支；只修文档，未重部署。验证：git diff --check、无未合并文件/冲突标记，相对main仅Markdown。
