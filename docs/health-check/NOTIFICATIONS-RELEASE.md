# 健康通知生产发布记录

2026-12-02，Asia/Shanghai。用户明确授权“pr推送部署”。记录工作树 C:/Users/123/tgbox-health-notifications-release，分支 codex/health-notifications-release；代码PR #109已合并至main e281b1aeb23285ade4dd6b67f268f1dca066a0fb。

## 发布前核验

- PR头00db80f的Linux CI46835685953成功，合并main CI46840295095成功。现有Bot为597e5ec7-811e-4ae2-93f3-0bf32dda1380。
- Wrangler4.132.0 whoami核验现有账号152fd11a0e36927bf20f6fc9ab2bc4fa，OAuth具workers_scripts/write、d1/write及workers_tail/read。未读取Secret值。
- 线上绑定与代码一致；plain_text逐项一致，包括REFRESH_BATCH_SIZE=6、现有搜索开关、媒体与后台URL。Cron保留五分钟及每小时。
- 生产迁移仅缺0028。发布前健康/证据及site_state已导出至本机 C:/Users/123/.codex/backups/tgbox/2026-12-02-health-notices/before.sql（2528999 bytes），保护基线另存baseline.json。备份不入Git、不公开下载签名链接或Secret。
- 保护基线：AI enabled=0、auto_scan=0、100 calls/6000每日预留预算/100单次预留/1次上限；人工摘要reviews 2069条。仅作为本次读回基线，不把历史数值恢复到生产。

## 迁移与发布

16:20:41（北京时间）应用0028成功，D1迁移记录id28。初始1条identity_review事件与5条uncertain初始状态；其他来源写入按正常运行发生，不伪造历史异常或成功通知。没有更改条目status。

Bot发布工作流 [46840452408](https://github.com/forfreek/tgbox/actions/runs/46840452408)（target=bot，main e281b1a）成功；现有自动Web工作流46840295123成功。16:23:30部署Bot版本95b2330a-fe54-4cf9-9010-a978cd7a645b，100%流量。Admin不涉及代码变更，未重新部署。

发布后逐项比较：绑定（含Secret名称和plain_text值）、兼容日期/flags、Cron、全部业务settings、AI设置/配额、人工摘要数量及各发布状态计数均与发布前一致。不将供应商接受通知等同管理员已阅读。

现有待复核条目为mybestfriend_ai_en_bot（id1259，approved），按真实健康记录排队，无模拟生产异常。16:30:42真实Cron通过既有管理员通道发送，台账status=sent、attempts=1、last_error=NULL。Telegram已接受请求，但不宣称管理员已阅读。未手动补发、加频率或提前抢占预算。

16:25常规真实tick使用新版本，outcome=ok；3条processed、3条按预算deferred，subrequests=32（<=45）、rowsWritten=28、r2Writes=4，hidden/restored均空。未观察到新增异常，证据来自Workers持久日志；不把此轮常规刷新当通知投递成功。

16:30通知轮次：health_notices日志为subrequests=7/sent=1/failed=0/deferred=false；随后missing_avatar通道处理6条，本次共享总预算42（<=45），rowsWritten=6/r2Writes=6，hidden/restored均空，整体outcome=ok。日志scriptVersion与新Bot版本一致。D1成功台账与日志相互印证，发送链已恢复。

证据来源为上述GitHub运行、Cloudflare部署/设置读回、Workers持久日志与D1只读查询；本机保护快照与日志存于backups目录。发布后没有为验收修改用户配置或条目状态，失败重试/429/恢复等边界依赖已通过的本地测试，未在生产制造故障。记录节点只改文档，git diff --check通过，远端CI按记录PR最新头核验。

记录PR #110首轮CI46842366968在未改动的apps/ai-summary/test/admin.test.ts:328触发5000ms超时（不是断言失败），主分支发布前CI已通过。保持原测试配置，本地单worker完整复跑该文件22项通过（13秒，测试执行2.51秒），未改业务代码或放宽超时；此次补记后最终远端检查按PR最新头核验，历次运行结果保留，不把初轮写成通过。

## 范围与后续

只发布通知链；不自动下线/恢复条目，不向收录机器人发送/start，不更改人工审批、AI配额或来源退避。历史误隐藏恢复、完整功能验证和旧字段清理保持未完成。
