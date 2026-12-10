# 节点 3b：D1 权威输入与 KV 发布

2026-12-10。依赖 PR #170（7fe6bf9，全仓 CI 48477818504 成功）。本节点仅后端开发，没有生产迁移、KV 写入、调度修改、合并或部署。

## 实现与权威边界

- `packages/db/src/home-featured-publication.ts` 从普通 D1 binding 读取 control、已确认部署清单、资源状态、统计、健康与推荐规则；不调用读副本 session。候选/规则/首页排序代理在同一个 batch 事务读取，控制行还须匹配租约修订号及 generation。
- 候选必须匹配 active_deployment、已确认且记录数完整的部署清单，以及当前 entries 的 ID/username/kind。旧清单没有 card_json 时排除。每语言卡片在构建阶段预计算后写入 D1，Admin 不导入 OpenCC。清单字段的生产写入、完整性检查、成功部署回执和激活仍由节点 7 完成；当前真实资源不会凭空被认定为已发布。
- 使用 entries.lang 的来源是 `packages/telegram/src/snapshot.ts` 中对原始标题、简介及可用帖子做语言检测，`packages/core/src/add.ts` 写入；不读取 description_en/description_zh 作为资源语言。它是已有的粗粒度检测，不证明机器人界面多语能力或每条频道帖子的语言，不伪造简繁、通用工具或多语字段。
- 首页重复惩罚采用各类型成员排序前 10 项和新近 10 项的代理，未声称完整复刻付费推广排序。安全续发时先保留本周期仍合格的资源，优先级统计变化不会主动替换整组；失效/撤销项会被重新筛选与补位。
- 候选清单行最多 20000，规则最多 60000，超过上限失败；卡片 JSON 最长 2048 个 UTF-8 字节，原介绍只取前 200 字符做既有完整性检查，不把正文带到 KV。所有 SQL 参数绑定，不拼接用户输入。

## 周期与状态

0036 是加法迁移，新增周期 seed、开始/下次轮换、上周期集合、选择结果，以及最后已确认 KV 写入的 generation/JSON；旧数据不改。selection_json 表示最近生成，published_json/published_generation 与 kv_written_at 表示最后一次成功写 KV 并完成 D1 确认，不表示全球所有边缘已经同步。失败时不能把最近生成版本称作线上版本。

`refreshFeaturedPublication` 供 Cron、普通刷新、手动轮换共用。种子、周期开始和上周期集合一起提交；普通续发复用，24 小时到期、显式轮换或配置/规则修订改变时开启新周期。未改变配置且已经成功发布关闭态时，后续 Cron 跳过重复墓碑写入；关闭态不扫描候选与排行。人工操作的认证入口和按钮在节点 6，当前没有公开写路由。

状态顺序：配置/规则保存为 saved；租约获取为 generating；完整三语结果提交为 generated；KV 成功且后置所有权检查通过才为 kv_written；失败记录固定阶段码，不泄露原始异常、管理员或令牌。原始 KV 写入失败保留原 key 及其原有效期，不删除、不重置旧有效期；周期仍可在下一次权威复核后重试。

## 一致性与撤销

聚合 key 固定为 `home:discover:v1`。每次正常发布一次 put，只有检测到旧写覆盖时才额外尝试一次修复；无访客 D1、客户端推荐 API、Cache API、轮换构建或新生产 Namespace/Worker。

- 从首次权威读取开始计最长 15 分钟有效期，D1 租约、公开 validUntil 和 KV 绝对 expiration 一致。重试/修复不从写入时刻重新计时。写前至少保留 65 秒，避免 KV 小于 60 秒到期限制及取整边界。
- 提交、写前和写后检查 revision/generation/token/期限；部署 ID 也须匹配当前控制行。配置/规则变更会撤销旧租约，旧任务不能提交更新结果。
- KV 没有 CAS，写前检查后仍可能有悬挂旧任务。后置检查发现过时后，最多修复最新已提交、修订/代次/部署 ID 都匹配且仍有效的包；失败不误改新任务状态。不能声称这种修复消除了所有乱序写。
- 关闭写明确 enabled=false、空列表，不用删除表示禁用；上份有效内容只保留原期限，不能作为无条件恢复内容。资源撤销的**新响应目标上限是权威修改后 15 分钟**，依据是旧包时间上限与主库复核，前提是正常时钟和节点 4 确实拒绝过期包；不是 KV 全球传播时限保证。
- 新增公开 deploymentId，并要求 `parseFeaturedPayload` 显式接收消费端静态构建 ID；不一致或缺少 ID 返回 null。节点 4 必须使用静态首页容器中的构建 ID，节点 7 必须产生相同的清单 ID；不能以包内 ID 自证首页版本一致。这个未发布契约变更会拒绝早期无 ID 的包，不恢复旧内容。
- 已打开浏览器的过期隐藏与可见性复核属于节点 5，当前不声称已实现。冻结/离线浏览器也不承诺立即执行撤销。

## 调度、绑定与构建

复用 Admin Worker，保留 `5 16 * * *` 热门搜索 Cron，源配置增加 `*/5 * * * *` 精选 Cron；`HOME_FEATURED_JOBS_ENABLED=0` 默认关闭，独立于 SEARCH_JOBS_ENABLED。此配置尚未部署，生产 Cron 未修改。

Admin 构建已成功；实际 `dist/server/wrangler.json` 的 main=index.js、两个 Cron、精选开关 0、搜索开关 1、唯一 KV binding PUBLIC_CACHE 均已读取核对；`.wrangler/deploy/config.json` 指向该生成配置，辅助 Worker 列表为空。类型由项目 Wrangler 4.132.0 重新生成，未手改生成声明。

测试专用 core/wrangler.jsonc 加入全零 ID 的 PUBLIC_CACHE 本地模拟 binding，用于 workerd 真实 KV API 的 put/get/list 验证；没有创建或访问 Cloudflare 生产 Namespace。发布前还须确认 Admin 与 Web 的媒体 origin 配置一致，错误来源会校验失败，不能放宽 URL 策略。

## 验证与剩余门槛

实际结果以 STATE 为准。专项涵盖三语发布、周期续发/手动/到期轮换、禁用墓碑、失效/禁止/未发布资源、KV 写失败保留旧包、租约并发、悬挂旧写修复、修复失败后原包过期不可复活、超时、伪造期限、构建切换及不安全头像。0035/0036 迁移测试检查旧记录及无关旧表定义保持，旧卡片字段默认 null。

已运行 shared/db/core/Admin 单元与 workerd 集成、脚本类型、全仓类型、Admin 构建及生成配置核对。最终补充状态字段期间，早先已启动的回归进程加载了旧迁移快照，结果不作为最终验收；以冻结最终源码后的重跑与最新 Linux CI 为准。

未完成或未验证：真实生产 migration/定时器/KV 传播、生产规模 D1 读写及 CPU、真实部署清单导入/激活/回滚、首页 HTMLRewriter、浏览器交互、实际 TTFB/LCP/CLS/INP。下一节点 4 实现静态首页重写，随后按 PLAN 接 UI/后台及最终集成。回滚应用代码时保留加法表和已发布包原期限，禁止删生产数据或恢复不再适用的旧推荐。

参考：[D1 batch 与默认绑定](https://developers.cloudflare.com/d1/worker-api/d1-database/)、[KV 写入/绝对过期/并发](https://developers.cloudflare.com/kv/api/write-key-value-pairs/)。

最终本地结果：core 22 文件/230 项（含发布专项17）、shared 11 文件/229 项、db 21 文件/124 项、Admin 19 文件/150 项、两项迁移通过；全仓11项类型任务通过，最终db/core/Admin和scripts类型再次通过；16个变更TS/JSONC文件Biome、文档链接、差异检查及最终Admin构建/生成配置通过。未做本地全仓CRLF批量格式化，Linux全仓检查以新PR的最新CI为准。

写入错误的边界：异常发生前旧key可能保留，也可能因供应商确认丢失而实际已写入新包；代码不删除key、不盲目回滚，仍以不可延长的有效期兜底。published字段只表示最后一次已确认记录，不能推断各地区当前读到的版本。

估算而非实际账单：部署5分钟Cron后每天增加288次计划调用；执行开关0时不读写D1/KV。开启且正常续发时通常每天288次聚合KV写入，加手动/配置操作及异常修复；关闭态成功发布后Cron跳过重复写。发布器本身不读KV；访客侧预算和指标在节点4/7验收。
