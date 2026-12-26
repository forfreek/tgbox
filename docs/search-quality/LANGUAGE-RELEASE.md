# 语言识别修复发布

2026-12-26 语言识别修复#246已按授权合并发布，main cab7a4a；PR CI51939149341、main CI51939797602、自动Web51939797558及Bot runtime51939801824均成功。Bot版本257cfe47-6f52-4808-afe2-7a2447f5651d。发布后只读观察Rose字段/网页标签尚未更新，待正常刷新后验证；不直接改库、强制刷新或处理反馈。记录分支codex/tgsearch-language-release-record，工作树C:/Users/123/.codex/worktrees/tgsearch-language-evidence/tgbox。 以下首版排队信息为历史。

2026-12-26。站主明确授权：PR #246在CI通过后合并并部署Bot，随后按正常刷新观察；不直接修改数据库或强制刷新。工作树C:/Users/123/.codex/worktrees/tgsearch-language-evidence/tgbox，记录分支codex/tgsearch-language-release-record。

## 已确认范围

- PR head 6b03f98 的CI51939149341成功，本地Telegram模块115项与类型检查通过。修复与边界见[语言证据](LANGUAGE-EVIDENCE.md)。
- [PR #246](https://github.com/forfreek/tgbox/pull/246)普通合并到main cab7a4af0750e7679cbcc97824975013f3474236。
- 相比上次成功Bot运行时部署的源码8c4b363，在apps/bot、packages及runtime workflow范围只有language.ts及对应测试变化；无Bot入口、调度或资源配置改动。
- 通过现有runtime-deploy.yml手动选择target=bot，提交[51939801824](https://github.com/forfreek/tgbox/actions/runs/51939801824)。合并还正常触发Web构建51939797558；两者共用deploy队列，不取消正在运行任务、不额外dispatch Web。
- refresh.ts会单独比较snapshot.lang与entry.lang并写入发生变化的字段，同时标记dirty。因此不要求原始简介正文同时变化，也不需要手动写库；正常刷新后仍需Web构建才在静态页面可见。

## 观察标准

Bot部署成功、D1语言更新、网页标签更新分别记录，不互相替代。只读查询Rose公开字段lang/updated_at，并检查正式详情页；若尚未轮到该条目，记作等待自然刷新，不报告修复已在网页生效。遇到抓取失败或退避也不调大批次、配额或绕过现有保护。

本轮不处理待办反馈、不打开邀请或发送机器人消息、不执行迁移、Admin部署、手动数据回填或AI生成。自动调度仍遵守现有启用状态及预算，未调整任何配额。

本文首版写入时任务仍排队，最终结果以本页后续实测记录为准。真实地区同意管理及复审待办没有因本次元数据修复完成；未申请AdSense复审。

## 最终回执与观察

Bot runtime51939801824的Verify deployment identity和Deploy Bot步骤均成功，UTC2026-12-26T11:18:47Z发布版本257cfe47-6f52-4808-afe2-7a2447f5651d。自动Web51939797558成功，其在Bot之前执行，不能证明静态页面已经包含后续刷新结果；main CI51939797602成功，不把旧head检查冒充main结果。

发布后只读查询公开条目字段和正式详情页：语言字段仍为fr，网页200且仍显示法语标签。记录为“字段与页面修正尚待正常刷新验证”，不宣称标签已纠正；updated_at是资料字段更新时间，不能仅据它断言从未尝试过抓取或具体未刷新原因。后续观察需要结合自然抓取成功/退避情况，而不是扩大批次、强制抓取或手动回填。

公开页面证据在.scratch/language-public-observation.json。未新增生产写入指令、修改配额、发送消息或关闭反馈；后台正常调度沿用已有设置。后续自然刷新更新语言后，正常dirty构建还需完成，才可最终核对网页。首版未部署段落保留历史边界。

2026-12-26 19:32（Asia/Shanghai）只读跟进：fr是Rose条目原始文本推断为法语的代码，不是站点界面/整页HTML语言被改为法语。生产资料仍保留旧标签；两路抓取退避均未阻塞，刷新进度最近仍推进在其他ID区段，Rose没有部署后的新健康观察记录。五分钟Cron是分批轮询，不是每条每五分钟重算；不以updated_at单独推断抓取历史，不承诺下一tick完成。正常队列仍需轮巡，后续Web构建才会更新静态页，未直接改库、强制刷新或调批次。
