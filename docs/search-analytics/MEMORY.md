# 可复用决策与证据

2026-12-21（Asia/Shanghai，核验窗口UTC 12月20日21:56起）：Google同意控制已正式发布。#225补丁合入main为ae8d02ca2ec7962df38fb25a4237ed21c708c4b6，Web部署50684824175成功，Worker版本6b8953dc-8071-405d-bc92-b2ff1fdbeda8；PR与main CI均成功。最终160项本地、23项线上HTTP及三语12个同意流程状态通过；5个普通地域/排除页的本站广告资格符合，但CMP广告拦截检测偶尔加载广告脚本，不能宣称排除页零供应商请求。CMP受控故障时保持拒绝且搜索可打开。后台三项自动采集关闭/GTM版本2已核验。非EEA官方预览不等于真实EEA/跨访问保存验证，A3主体工程已发布，探测请求和地区补验仍待，A3不整体完成，未提交AdSense复审。恢复树 C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox，最终记录分支codex/tgsearch-consent-release-record。下方“补丁发布中”及旧未部署段落为历史。 见[发布记录](../search-quality/CONSENT-RELEASE.md)。

2026-12-21（Asia/Shanghai）后台网站搜索、表单互动及用户提供数据已由站主关闭，GTM版本2发布已只读核验。#220/#221/#223/#224按序合入main，84b49dd部署50682886290及CI成功。真实SDK预览发现地区3早于弹窗的时序问题，补丁对显式GDPR预览禁用3放行、弹窗可见期间阻断迟到回调；普通非适用地区规则保留。160项/类型通过，真实SDK预检初始拒绝与同意通过。补丁正式发布及最终线上验收仍进行中，A3暂不整体完成。恢复 C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox、codex/tgsearch-consent-release。以下旧未发布/后台待办按日期保留。 见[发布记录](../search-quality/CONSENT-RELEASE.md)。

2026-12-20 A3网站端同意门禁已实现，树C:/Users/123/.codex/worktrees/tgsearch-consent-gate/tgbox、codex/tgsearch-consent-gate，依赖#223/870c042。默认四项拒绝，独立CMP，按用途加载GTM/合格广告，未知/拒绝/未配置关闭，撤回停用GA并刷新一次；默认页面/来源去参数。最终158项、Web类型383文件零错误警告/2旧提示、本地Edge8场景通过。见[门禁](../search-quality/CONSENT-GATE.md)。未改Google后台/生产资源或部署；后台自动采集、真实发布验证仍待，A3未整体完成。

2026-12-20 20:37–20:41 UTC，站主设置后独立Edge复测：Consent Mode同意四项GRANTED、重新选择不同意后四项DENIED，Google标签update同步true→false，映射已生效。首次CMP脚本ORB失败后正常重载恢复，异常保留；初始未选择阶段仍有GA4 Cookie/请求，默认状态/加载顺序与自动采集控制尚待处理，A3未整体完成。继续#222，源码/生产配置未改，详见[最新复测](../search-quality/ANALYTICS-PRIVACY.md)。

2026-12-20站主已配置CMP，本轮独立Edge实测弹窗/同意/拒绝/页脚重新选择撤回均有真实TCF状态证据；Google自动注入撤回入口，不另加重复按钮。但正式Consent Mode四项仍为NOT_CONFIGURED，且全新预览未选择即有GA4 page_view及_ga Cookie。需站主核对AdSense广告/数据分析用途同意模式，再复测网站默认状态与GTM联动；A3未完成，未修改Google后台、源码、资源或部署。证据见[最新核验](../search-quality/ANALYTICS-PRIVACY.md)，继续现有#222。

2026-12-20 A3站内修订已提交[草稿PR #222](https://github.com/forfreek/tgbox/pull/222)，实现c544b6e，依赖#221/fa691ae。恢复 C:/Users/123/.codex/worktrees/tgsearch-analytics-privacy/tgbox、codex/tgsearch-analytics-privacy，读该树docs/search-quality/ANALYTICS-PRIVACY.md、STATE.md、MEMORY.md。三语独立隐私与关于页说明，129项构建/繁体、8项共享回归、Web类型及6份产物核验通过；Google配置、CMP与同意四路径仍待授权验证，A3整体未完成，未合并部署、不等待CI。

2026-12-20 A3隐私复核入口：见[当前记录](../search-quality/ANALYTICS-PRIVACY.md)及[状态](../search-quality/STATE.md)，树tgsearch-analytics-privacy/tgbox、codex/tgsearch-analytics-privacy，依赖#221/fa691ae。复用既有采集，无运行时、开关、配额或生产资源改动；三语披露已修订，Google配置及CMP四路径尚待授权验证，不替代下方历史发布状态。

## 2026-11-28：阶段四

- 草稿PR #93依赖#92，实现3e41929；CI 46121763628状态查STATE，未合并/迁移/部署。
- 实现提交3e41929的Linux全仓CI 46121763628通过；共享69、Web450+8、Admin115、浏览器17项本地验收见PUBLICATION。后续仅文档收尾，下一节点阶段五Admin。

- 恢复tgbox-search-analytics-publication；先读STATE/PUBLICATION。基于阶段三76ca142，不将阶段四当生产。
- immutable KV key+fresh first-primary前后校验；不能复用bookmark会话冒充第二次主库读取。no-store和打开时清空客户端旧词是严格撤回边界，不回退静态词。
- D1指针与job ranking_json/published同batch；0003仅统计库列，后台可读原发布分数而非按新数据伪称历史榜单分数。
- jobs与publication独立；关闭公开榜仍可定时清理，关闭cron仍可人工调用同服务。新版Admin worker委派原TanStack fetch，独立daily scheduled，不动Bot任务。
- 清理每轮为续租+9表guarded DELETE的D1 batch；Paid D1每次调用1000 API限制，最多900轮为收尾留余量，另有90秒保护。批大小默认100可调10–500；积压失败须监控/人工排空，不宣称严格TTL。
- 本地26行身份夹具124读/9写为任务内成功SQL，不包括最终日志/释放锁、公开读取、核心推荐或失败SQL。public正常2主库singleton+1KV；边缘拒绝0D1/0KV。
- 回归及生产前P1门槛见PUBLICATION和DEBT；最终CI以STATE为准。

## 前期历史记录

## 2026-11-28：阶段三采集

- 草稿PR #92依赖#91，实现提交377f65e；CI状态查STATE。下一节点方案为PUBLICATION-PLAN.md，文档不是已实现功能。
- 实现377f65e的Linux CI 46118001213全量通过，关闭态可独立验收；未合并或部署。后续仅交付文档，不把文档提交CI等同于重新运行浏览器测试。

- 恢复工作树tgbox-search-analytics-collection，先读STATE和COLLECTION。固定网站/Mini路由鉴权，Bot只由可信webhook进入。无资源时关闭态兼容，不能补虚构资源ID自动provision。
- collector为浏览器纯模块，contracts仅类型导入；共享client-policy统一防抖/长度。compositionend即便输入值不变也用revision触发成功查询；Autocomplete item-press不当手输处理，避免选中标题覆盖待报查询。
- 网站event内限额签发Cookie，避免快速导航依赖先完成会话往返。Cookie Max-Age取签名exp；保持坏Cookie拒绝而非换身份。统计请求不进入公共缓存。
- 首事件1500ms，后续从统计响应接收debounceMs；无配置预读。keepalive只能尽力发送，不能宣传完整日志；静态构建开关及部署/D1开关三重限制。
- Mini App/Bot使用相同Telegram HMAC域；inlineQuery.id经独立HMAC域转换确定UUID防webhook重放。Bot复用已查结果、waitUntil，cache_time300保持。
- 类型11/11、共享55、Bot181、Web双D1 6、Edge专项5和既有浏览器14通过。Web449/450通过，一项Windows5秒遍历超时单独15秒重跑通过。证据和未验证范围见COLLECTION/STATE。
- 不把FTS结果验证3秒应用超时描述为查询取消；两字符LIKE无命中可能扫全表，生产启用前容量压测P1。用户付费口径不自动提高或降低实际配置。

## 阶段一/二历史记录

2026-11-28：新专题以最新确认生产 main d150e0d 建立独立 worktree，原工作区用户改动保留。生产版本证据见 STATE.md，易变信息行动前重核。

- 新统计D1迁移完全独立；KV只存派生榜，不是计数/锁。无DO/Queues/新Worker。
- 两项用户明确确认：D1审核版本gate优先于公开接口只读KV；客户端候选追加核心FTS复核。ADR-002/003是依据。
- 现有Mini App验签可复用纯函数，不能调用会引入核心业务DB依赖的authenticateApp作为统计强依赖。
- Admin认证和POST Origin检查分层，不能只加菜单就宣称权限完成。
- 经典KV不可CAS，D1租约不足以保证固定KV键的过期写者安全；采用不可变generation键+D1发布指针fence。
- Turnstile Siteverify token最大2048字符，正文1KB限制需使用受限独立头；官方重复检测存在传播窗口，还需本系统原子receipt。
- 独立身份8天与榜单7完整日匹配，30/90天不能冒称唯一用户。
- 实际测试及未验证项只在运行后写入STATE/阶段记录。

阶段一真实迁移测试发现SQLite CHECK遇到NULL可放行，已增加显式IS NOT NULL并通过回归。计费写入不能沿用简单UPSERT估算，后续必须测receipt/限额/维度累计的总meta。

阶段一PR #90：未发布提交推送受GitHub邮箱隐私保护拒绝，已仅对此新提交使用账号noreply重建作者信息后成功推送。基线snapshot用例5秒超时，独立放宽时限后通过；不通过修改无关业务修测试。

阶段一Linux CI 46097134175通过，Windows本地基线snapshot/Web测试存在5秒超时，不能将平台耗时差异当成功能失败；保留失败记录，以Linux及专项复核共同判断。

状态页顶部已纠正为阶段一PR交付，避免追加历史与顶部当前状态冲突。阶段二入口见STATE。

2026-11-28 阶段二：共享规范化/隐私/HMAC/会话、Telegram纯验签、D1原子receipt/配额/贡献与Turnstile防重放完成。51项统计测试、96项Telegram通过；类型/Lint/生成一致性通过。成功meta快照保存Bot首次58读19写、Web68读22写、重试/触限4读0写、签发11读6写、500规则2054读。用户付费确认后保留默认10000并允许后台至100000，不为免费额度降额。未接入口，不宣称KV/Cron/Admin完成。

阶段二最终补充：复核3秒截止测试通过（共51项），reserve在同一事务校验配置版本，Siteverify返回后再验版本。显式本地test配置dry-run成功，探针944.50KiB/gzip169.75KiB；自动配置发现曾失败，后续打包明确--config，未上传。

阶段二草稿PR #91（base=codex/search-analytics-stage1，依赖#90），代码62edf40；本地51项和打包通过，Linux CI需按head核验。上游许可文本仅清理末尾多余空行，保留许可内容。

阶段二最终约束加固：0002 partial UNIQUE保证跨维度全球日贡献，51项测试通过。实际成功写入基线由索引增加1行：Bot19、网站22、同身份重复11；回归snapshot按实测更新，重试与触限仍0写。上一代码d5f5ee5的Linux CI 46101482836通过，新增约束后的head需重新核验。

阶段二最终源码398462b的Linux CI 46102332989通过。交付保持独立共享包、独立统计迁移、单向依赖、默认关闭；不把后续入口/榜单/Admin验收套用到此阶段。

2026-11-28阶段四收尾：自动标记词即使人工approved也不能取得eligible贡献（writer p.review=0）；发布先过滤再Top6，候选上限rules+rankingSize，超限无法确定完整安全榜则失败。聚合留存需windowDays+1覆盖完整日窗口和今天，默认90天不变。共享69、Web集成8、榜单浏览器3及既有14通过；最终CI查STATE。

## 阶段五管理模块（2026-11-28）

基线0130d88 / #93，工作树tgbox-search-analytics-admin。访问层admin.ts、纯v1 admin-contracts、单一ranking.ts；CAS+审计同统计D1事务，HMAC审计复用SETTINGS_KEY用途隔离。后台精确Origin+既有adminMiddleware，错误只固定诊断，私有身份不返回浏览器。规则先撤回后后台重建，显式刷新await完成而不是误用HTTP waitUntil承诺90秒。

100词页分成80词组以守D1每SQL100参数；独立身份只在留存区间计，长期用身份日；当前资格分与已发布分分列，不将过滤列表语言冒称不同全球榜。批准不追补未具资格历史事实。83共享/136Admin/11Edge交互通过，最终构建/CI看STATE/ADMIN。生产未操作；恢复先总索引与STATE，阶段六按06约束。

收尾发现P1：SearchDialog.tsx visibleWords在publicationEnabled=false使用hotKeywords，启用审核后的编译关闭/旧前端回滚可能重新展示被隐藏词。阶段六必须去除未审核回退并验证关闭/回滚矩阵；本节点未改Web，生产未动，禁止忽略该门槛上线。最终Admin dry-run gzip1443.53KiB。

阶段五草稿PR #94已创建，base=codex/search-analytics-publication，代码8219088；Linux CI46124984114进行中，最终结论待记录。未合并或部署。

阶段五最终CI：8219088的Linux全仓CI46124984114全部通过；完整报告ADMIN.md，草稿PR #94。后续仅文档收尾，不合并main/不生产操作；下一阶段六先处理静态推荐回退P1并完成独立最终审查。

## 阶段六最终维护决策（2026-11-28）

工作树tgbox-search-analytics-verification，base4f6ffe4/#94。关闭和故障安全空榜，hotKeywords静态prop/构建计算已删，冷启动推荐必须走审核API，不能回滚到旧前端。NFKC后复查安全；ranking以MATERIALIZED逐词评分后审核，LIMIT仍在审核后。两路独立复核等价性，70万低词基数夹具读量51505645降1555745，高词基数仍大，不能万能外推。

minimumCleanupBatch=floor(max(4B,2(B+I+V+S),6B+2I+4V+16)/900)+1，保留探空余量。默认100合法，max2000，最高前三100k需1334；不自动改预算。旧实验高预算小批将fail-closed，先预检经授权CAS只改批；回滚须兼容新范围和静态撤回。

独立审查/测试见VERIFICATION、当前P0–P3见DEBT头部、资源与关闭/回滚见RELEASE、生产只读见PRODUCTION-SNAPSHOT。工具化安全扫描WindowsACL拒绝启动，没scanId/canonical/SARIF，不能说工具扫描成功。共享87+4容量/Web450+8+1容量/Bot181/Admin136、浏览器两构建28不同Web用例/Admin11、类型/Lint/脚本通过；本机并行内存失败已按串行重测，LinuxCI结论以STATE为准。生产未修改，等待操作单确认。

2026-11-28阶段六交付：草稿PR #95，base=codex/search-analytics-admin，implementation=4bfcaba；49文件、+1102/-37。Linux CI46145228889全部通过（全仓格式/类型、测试和脚本）；后续仅文档收尾。仍不执行生产操作。

2026-11-28生产发布授权：用户明确同意创建独立D1/KV/widget、新Secrets/绑定、0000–0003迁移并验收后启用。真实ID与进度见PRODUCTION-RELEASE；本机Wrangler过期，采用连接器资源管理+仓库CI凭证发布，不读取/导出生产Secrets。

生产发布复用现有仓库CI凭证成功：迁移只针对ANALYTICS_DB固定ID，实际0000–0003读回；Admin/Bot关闭态已发布，真实Access身份可读取统计。自动Web工作流已恢复。启用用独立PR+DB开关分步控制，不靠修改默认库预算。
