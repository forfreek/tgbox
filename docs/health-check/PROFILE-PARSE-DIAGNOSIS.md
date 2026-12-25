# Telegram 主页结构异常排查

核验日期：2026-12-25，Asia/Shanghai。分支 `codex/telegram-profile-diagnosis`，基线 main `8e87dc6`。本节点排查生产故障并补充结构诊断，未合并或部署。

## 已查询的生产证据

- Workers Logs：17:18:44，`trigger=bot_submit`、`target=ioslitmit`、`outcome=parse_error`、`httpStatus=200`、`phase=body`、`durationMs=14`。同checkId的backoff显示accepted=true，累计失败2次，冷却到17:28:44。
- 同一调用的持久记录包含invocation、failure和backoff。此次失败日志已保留；12月5日已发布的诊断代码没有响应正文或页面结构字段，不能把这次问题称为错误日志被吞。
- 17:30:40自动头像任务识别另一条目成功，recovered日志previousFailures=2、notBefore=0。它只证明来源恢复，不证明ioslitmit在同一Worker中已成功复测。
- D1通知事件的首次17:13:18、最近17:18:44，与用户通知一致。另有12月3/5/7/19日的来源失败及恢复记录，证明反复告警，但不证明根因相同。
- 本机经既有代理和相同请求头获取ioslitmit主页/预览均200且可识别频道；网络环境不同于生产，不能排除生产软拦截。

## 代码定位与限制

`profile.ts`从精确字符串`<div class="tgme_page">`开始识别；缺少此字符串，或缺少可用头像/extra/title时，pageShape=malformed。`snapshot.ts`将200且malformed归为parse_error。`core/src/health.ts`将失败计入来源全局退避，交互获取与后台巡检共享。

已确认本轮200响应结构未识别，随后全局冷却影响其他收录。没有429证据，但200仍可能是软拦截页；14ms不能独自证明缓存、拦截或空正文。现有日志不能反向恢复未记录的页面结构，上游返回异常的具体原因尚未查明。

## 本节点补充与下一步

新增固定允许值responseMediaType；仅malformed时记录responseStructure：字符数、是否空白、HTML特征、精确/宽松tgme_page容器、标题/extra/头像、resolve链接、Telegram品牌、挑战页及限流文字标记。只输出数字、布尔或固定枚举，不保留正文、标题、任意响应头值或Cookie。标记为诊断证据，不自动据此认定限流。

复用原失败回调与Workers Logs，不增加请求、D1查询、表或资源，不修改冷却、额度及发布规则。Telegram全量111项、core全量259项通过；类型验证和PR以STATE为准。

生产部署须用户明确授权，Cloudflare连接授权不等于发布授权。批准后按既有流程发布实际消费者，复测并按checkId查看新结构字段，再针对响应修复。不得清空冷却制造复测条件，不把本补丁称为原始问题已修复。全局来源退避的隔离改进另行交付。
