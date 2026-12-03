# 内容失效反馈项目记忆

## 2026-12-03 10:47 ready修补生产核验

独立发布记录草稿[PR #125](https://github.com/forfreek/tgbox/pull/125)，base=main9959d63，首提交ecfc9c0，仅5份脱敏Markdown；209条相对链接及diff检查通过。记录CI与已部署运行时分开核验，原入口/发布工作树只追加未提交恢复指针，不混入其用户改动。

#124合并后main9959d63已部署Web，修补CI47021191436/mainCI47021814917/部署47021814853均成功；版本dfff08df-3f4b-4e49-8c24-299da69cb739为100%。真实页面新资产ReportEntry.Dbnlde2w.js无.ready调用，配置200/no-store。发布前后反馈settings原始JSON与AI设置一致，旧绑定无缺失、plain_text变量无变化，报告/通知零。证据见[发布记录](TURNSTILE-READY-RELEASE.md)及仓库外2026-12-03-turnstile-ready-fix目录。

记录节点复用同工作树但另起codex/report-turnstile-ready-release分支、base=main9959d63，独立文档PR。此处仅验证线上资产及配置，不能宣称真实token/防重放或三端通过；不自动操作验证码。用户单IP每分钟请求1会同时预算会话与提交，可能遇429，已提示且不调额。Web实际部署命令未带keep-vars，发布前已核对vars与线上一致、后读回确认保留，不能沿用#123“全部keep-vars”的笼统描述。

## 2026-12-03 异步Turnstile ready契约

交付独立草稿[PR #124](https://github.com/forfreek/tgbox/pull/124)，base=main，首提交bc3f003，共8文件。只改前端loader/回归及专题记录，当前没有生产合并部署；原入口/发布工作树仅追加未提交恢复指针，不提交其已有变更或混入#123。

本地最终7项加载器/客户端、15项Edge报告E2E、Web类型（0错误/0警告/1原有hint）及修改文件Biome/diff通过；类型首轮发现测试数组可空访问，显式守卫后复查通过。E2E严格模拟ready抛错，不代表真实供应商token/提交验收。LinuxCI需按修补头另核验。

用户报告弹窗验证码不显示并提供真实ready/async错误。按需async api.js的load之后不能再调用turnstile.ready；确认API已存在后直接交给组件render。保留共享脚本、缓存/超时/重试及服务端验证，不能用换Secret或关闭验证码解决代码错误。旧模拟ready永远成功遗漏了供应商约束；本次统一改为ready抛错，另补4项加载器单测。修补前定向回归复现，修补后加载器/客户端7项及Biome/diff通过，其他结果查STATE和[TURNSTILE-READY](TURNSTILE-READY.md)。

独立tgbox-report-turnstile-ready/codex/report-turnstile-ready，base=main cd1c108，#123仅为另一个发布文档PR。本轮已观察到用户手动配置三项密钥且反馈/验证码开启，不继续把旧“关闭态”当实时状态，不覆盖限额或更换Secret。模拟验证不冒充真实供应商/三端验收，生产合并部署仍须明确授权。

## 2026-12-03 关闭态生产发布

独立脱敏发布记录草稿[PR #123](https://github.com/forfreek/tgbox/pull/123)，base=main，首提交ac59955。仅6份Markdown，207条相对链接及diff检查通过；所有SQL/SQLite/完整元数据证据保留仓库外。冒烟后再读回报告/事件/汇总/通知/请求/proof均零，未开启功能或触发真实测试通知。原入口和演练工作树仅追加未提交恢复指针。

用户明确授权“执行”刷新备份/合并/主库迁移/相关部署且保持关闭。tgbox-entry-report-release/codex/entry-report-release基于最终main cd1c108，按序合并#111—115/118—122，#117保持关闭。新备份在仓库外2026-12-03-release-disabled目录，恢复校验通过后用已认证项目Wrangler4.132.0对DB执行0029—0033，生产读回26新对象、无报告/外键异常。操作证据及版本见[RELEASE-DISABLED](RELEASE-DISABLED.md)。

最终main CI47011316141/Web47011797822/Admin47011705256/Bot47011335779全部成功，三Worker100%新版本，旧绑定及plain_text变量保持。线上AI设置实际为enabled0/calls100/daily预留6000/reservation100/max_attempts1，全程保持，不拿历史设置覆盖。entry_report行不存在按默认关闭，不自行填配额/域名/sitekey或新Secret。11项HTTP检查通过，页面HTML用entryId元数据而非reportEntryId属性名。

GitHub deploy并发组虽cancel-in-progress=false，新的待运行任务仍会替换旧pending；因此Admin初次任务被替换后顺序重发，最后明确调度最终main Web，不将中间成功版本当最终发布。后台实际返回Cloudflare Access302，与配置注释假设不同；没有绕过或修改Access，也未验证Telegram后台和应用层401。反馈关闭态完成不等于可开启：三端/widget/CSP/密钥配额/实际CPU及持续负载/真实消息待后续授权。私有数据和元数据证据不入PR。

## 2026-12-03 本地真实备份迁移演练

独立草稿[PR #122](https://github.com/forfreek/tgbox/pull/122)，base=#121分支，首提交cf840ef；本节点仅Markdown。两场景实际演练通过，文档链接和diff检查通过；未重跑运行时全仓或沿用别的SHA的CI。同步PREFLIGHT/RELEASE的备份及本地迁移进展；原入口/备份工作树只追加未提交恢复指针，不改其历史边界。

用户“下一步”后在独立tgbox-entry-report-rehearsal（codex/entry-report-rehearsal，base=#121的36fb31f）完成两份备份副本迁移演练，详见[MIGRATION-REHEARSAL](MIGRATION-REHEARSAL.md)。原始SQL与恢复库哈希不变。应用0029—0033后43张旧业务/FTS表内容、71个旧结构不变；迁移台账按预期28→33，新增26结构。0旧反馈与0030后合成3条反馈两场景均通过回填/事件/状态审计/删除级联/汇总及回滚检查，完整性/外键/FTS通过。

本地SQLite事务/台账模拟不等于Wrangler或远端D1；本地单次34.325/39.418毫秒不能外推生产CPU/延迟或大规模回填。演练脚本、数据库、JSON留仓库外，不提交私有数据。下一步涉及main合并自动Web部署、生产迁移与Bot/Admin部署，仍需明确授权；不新增容器、不调额度、不自动创建云测试资源。

## 2026-12-03 主库备份节点

交付独立草稿[PR #121](https://github.com/forfreek/tgbox/pull/121)，首提交ab9f818，base为#120分支。193条文档相对链接与git diff检查通过，备份恢复验证见本机证据；仅Markdown入库，未重跑运行时全仓测试。原入口/集成工作树只追加未提交恢复指针，没有提交其用户修改或追加原#120 PR。

用户授权“补齐”备份，独立工作树tgbox-entry-report-backup/分支codex/entry-report-backup基于#120的d0f728c。官方已于2026-11-12新增sqlite3_cli_only导出支持，不能继续沿用“含FTS无法完整导出”的旧判断；该格式不能直接导回D1。保留Time Travel书签和离线全量SQL两种恢复依据，详见[BACKUP](BACKUP.md)。所有私有行数据、SQL/SQLite及本机验证脚本保存在仓库外，不提交到PR。

09:04快照包含44导出表/71应用结构，另含sqlite_sequence；官方排除内部_cf_KV。两次独立本地恢复45表摘要一致，integrity_check、外键与FTS通过；线上结构逐项SQL一致。09:07读回时两个健康表已增长，当前行数差异不等于快照损坏；comparison退出1如实保留。仅有本机副本，未做异地或隔离D1恢复演练；发布前刷新备份书签，不用过期快照覆盖新业务写入。没有生产恢复/迁移/合并/部署或新增云资源。

## 2026-12-03 节点5集成与发布准备

工作树C:/Users/123/tgbox-entry-report-verification，基于6965f66，依赖#115；当前进度查STATE。新增0032清理时间索引、0033事务汇总，通知/后台不再每次GROUP BY原始报告。两个subject、10,000旧报告的隔离样本：通知rows_read 30065→4，后台60124→2；正常core写入多3行左右，成本口径见PERFORMANCE。没有把少subject样本外推成所有负载的固定成本。

Bot5分钟tick在预算内加入4个清理语句，每表1000条，上限1000/5分钟不是实际保证。请求限额schema上限远超清理吞吐，发布须先选定并验证配置和积压，不能自行改限额或自动开启。通知只在无保留报告且旧于30天时清理，防止抹掉去重屏障；events随reports FK清理，totals触发器同步。CPU尚未取得，wall time不可替代；真实三端/供应商/持续峰值/备份与迁移窗口仍阻止放行。详见PERFORMANCE/RELEASE。

## 2026-12-02 节点4后台与管理员通知

当前入口C:/Users/123/tgbox-entry-report-admin / codex/entry-report-admin，基线a5b2a98、依赖#114。完整契约及验证限制见[ADMIN](ADMIN.md)，易变进度以STATE为准。

- 管理页面复用既有认证及Coss组件；5个新增server functions均adminMiddleware，两项POST另校验同源Origin/JSON。只返回校验后公开配置、SHA256版本及就绪布尔值；避免原始异常JSON或密钥回传。管理端需要与Web一致的REPORT_*就绪绑定，但不能代替Web实测。
- 保存带版本，后端重读并以expectedRaw原子守卫；设置+审计D1 batch。0031将报告插入映射到AUTOINCREMENT事件序号，支持固定批次上界和保留清理后的单调性；处理pending CAS最多100条，审计触发器与转换一起提交。D1 meta.changes含触发器写入，必须用RETURNING行数展示处理数量。
- 报告本身是持久通知队列，Web不发送消息；Bot已有cron预算内最多2份/9子请求，失败扣全额，私人副本轮换。按subject/接收人合并、1小时冷却、独立er回调，实时鉴权/接收chat/token/7天期检查；不自动改条目发布、健康检查或AI状态。
- 明确429拒绝最多3次重试；网络模糊标uncertain、崩溃残留sending，禁止自动重发。发送与D1确认无跨系统事务，不能承诺exactly-once。管理员人工处理旧批次后新报告可形成新事件，失败记录不能靠删除重发。详情提示需人工核查，保留数据供后台处理。
- 本地core25/Bot21/Admin20/API31、最终全仓串行类型11/11、Admin本地生产构建、修改代码21文件Biome及lint已通过；Edge Admin+D1六组及独立无绕过权限实例检查通过，最终浏览器复核/PR/Linux结果在STATE追加。Browser插件缺失，使用已安装Edge，无新增依赖。没有真实供应商/真机/生产消息验收。
- 不把LIMIT/9子请求上界叫SQL扫描或CPU上界；节点5仍需实测和清理调度，不添加新容器或队列。前置工作树保留历史，原用户修改不得混入本节点。

2026-12-02最终源码收敛后的Edge真实D1六组与独立无绕过权限实例复跑通过，异常历史配置的未知字段不回传；审计故障注入证实报告处理及设置事务回滚，103条批次只处理100。专题本地链接22项通过，实现b401861已交付独立草稿[PR #115](https://github.com/forfreek/tgbox/pull/115)，base=codex/entry-report-ui，生产未变更。

2026-12-02实现及文档头f38427b的[Linux全仓CI46887301705](https://github.com/forfreek/tgbox/actions/runs/46887301705)全部通过（check/全仓测试/脚本检查）；b401861首轮46887027485仅因文档推送取消。随后只补文档，最新头CI需另核验。本节点4完成，节点5等待指示；原任务入口补恢复链接，前置工作树不改历史STATE。

日期：2026-12-02。进度以 [STATE](STATE.md) 为准，步骤和验收见 [PLAN](PLAN.md)。

## 决策与原因

1. 网站/Mini App 报告由 `tgbox-web` 接口接收，Bot 负责机器人交互/回调，Admin 管设置与处理。共享 core/db；复用基础能力不等于直接复用收录审批业务。
2. 反馈独立数据、限额、状态和回调。次数只提示核查，不自动下线或触发巡检/构建，避免滥用扩大数据库、外部请求与通知开销。
3. 验证码可手动开关，后端决定实际要求；关闭时保留防滥用。缺密钥或服务故障不能隐式放行。新增密钥、widget 等资源留至明确授权发布节点。
4. Mini App 的 initData 验证与 Turnstile 各有作用；WebView 技术可行不等于所有 Telegram 客户端已通过。iOS/Android/Desktop 真实验证列为独立验收，不伪造已测结果。
5. 网站存在匿名访问，不能直接套 Mini App 的 Telegram 身份；匿名会话不等于独立用户，IP 只作辅助。节点 1 固化身份、数据保留和限额契约。
6. 入口放详情卡片底部；沿用设计系统，仅警示色及标识区分。Mini App 列表空间有限，使用紧凑图标及可访问名称。
7. 不新增 Containers：现有负载与工作类型未提供容器化必要性。缓存、去重、SQL、异步削峰优先；当前不增加队列资源。证据及限制见 CAPACITY。

## 源码入口（2026-12-02，行动前重查）

- Web：`apps/web/wrangler.jsonc`、`src/views/DetailPage.astro`、`src/components/app/entry-card.tsx`、`src/lib/app-auth.ts`、`src/pages/api/app/submit.ts`。
- Core：`packages/core/src/submissions.ts`、`review-notify.ts`；现有通知接收人/发送模式可复用，收录 approve/reject 动作不可直接套用。
- Bot：`apps/bot/src/bot/submit.ts`、`support.ts`；聊天不能直接嵌验证码，可引导同一表单。
- 设置：`packages/shared/src/settings.ts`、`apps/admin/src/features/settings/`；反馈参数独立于 submitDailyLimit。

## 验证与限制

本节点只写计划，未实现接口/数据库/前台/后台；没有功能测试、真机验证或容量压测结果。上线开关、生产初值和最大并发尚未确认。实际文档检查与 PR/CI 结果在 STATE 记录，不能将历史负载窗口或旧构建测量作为当前容量保证。

2026-12-02 文档交付检查：9 个本地相对链接存在、git diff --check 通过；只提交专题文档和索引，不包含原入口用户修改。
2026-12-02 已交付草稿 PR #111 https://github.com/forfreek/tgbox/pull/111 ，base=main；计划提交 eba897e，后续记录提交只同步交付状态。GitHub 首次推送因作者邮箱隐私保护拒绝，改用该账户现有 noreply 邮箱重建未推送提交后成功，未更改账户或仓库邮箱设置。CI 结果行动前重查。

## 2026-12-02 节点 1 数据服务

实施位于 C:/Users/123/tgbox-entry-report-data / codex/entry-report-data，依赖计划 PR #111；仅开发，未上线。完整身份、配额、保留、SQL 成本和 API 接入边界见 [DATA](DATA.md)。

- entries 整数 ID 可能被 SQLite 复用；新增 subject UUID 映射、删除级联映射但保留报告快照，避免旧报告污染新条目。改名不改变当前 subject。
- 去重/配额在同条 INSERT SELECT 内判断，subject 创建和报告写入在 D1 batch 事务内。不能用先查询计数再插入替代；外部验证码去重不能替代业务幂等。
- daily 固定为滑动 24 小时；policy 显式输入，无默认生产值。匿名会话与 Telegram 命名空间分开，IP 只作辅助限额，另有全局有效报告上限。
- 报告身份/IP 用 HMAC，不存原始标识。密钥需高熵且稳定；认证、IP 规范化及无效请求限流留至节点 2。保留目标 30 天，本节点只交付最多删 100 条的清理函数，不含调度，不能说已自动清理。
- 提交服务不发通知、不抓 URL、不运行巡检/AI/构建、不改条目可见性。处理字段为仓储 CAS，管理员鉴权须在节点 4 接入。
- 测试文件 packages/core/test/entry-reports.test.ts 与 packages/db/src/entry-reports-migration.test.ts；最终验证结果以 STATE 为准。曾出现 ID 复用回归测试 fixture 缺 updated_at，补齐 fixture 后通过，非运行时缺陷。
2026-12-02 验证：core178/db114，全仓类型11/11与lint通过；最终专项17项复跑通过。全仓check受未修改文件CRLF影响，仅本节点9个代码文件Biome通过；Linux CI待核验。
2026-12-02 节点1实现 dacf40f 已提交独立草稿 PR #112 https://github.com/forfreek/tgbox/pull/112 ，依赖 #111/base=codex/entry-report-plan；Linux CI结果另核验，未合并部署。
2026-12-02 实现头8e4beb6的Linux CI46861478341全部通过：https://github.com/forfreek/tgbox/actions/runs/46861478341 ，包含lint/全仓类型/测试/脚本检查；Windows CRLF未通过不冒充本地check通过。文档相对链接11项、diff检查通过，源码审查复核身份边界、SQL原子守卫、整数ID复用与无公开入口。后续只文档记录提交，最新头CI须单独查。

## 2026-12-02 节点2 API与验证码

最新入口 C:/Users/123/tgbox-entry-report-api / codex/entry-report-api，base=节点1 codex/entry-report-data / ad62d4b，按 #111 → #112 → 本节点依赖合并。接口、SQL预算和限制见 [API](API.md)，实际结果以 STATE 为准。

- 设置复用D1 settings但使用独立entry_report键；默认off/null，不复用或写入收录/搜索配额。每次读主库且no-store，最后SQL比对原始设置值，配置变化409要求刷新表单，解决跨Worker旧配置绕过。
- 身份复用Telegram签名函数及黑名单；匿名另签HttpOnly会话，不把可清Cookie的会话数说成人数。CF连接IP规范化且只在实际Pseudo IPv4时使用IPv6备用头。
- identity/session Secret配对HMAC标记固定，意外漂移503，避免静默重置配额。没有在线轮换功能，不能删标记强行放行。
- 请求尝试预算固定分钟，真实报告配额滑动24小时；先预算/身份/幂等/报告预检，再验证，最后重复原子守卫。token哈希先占用补足供应商重放检测传播延迟；网络失败需新token，成功报告重试可返旧结果且不写入。
- 节点2新增0030仅两个独立台账，不新增Cloudflare服务；clear函数有界但未调度。页面入口/后台权限/真实验证码成功验证不属于已完成项。
- 本地API30、旧app-api63、Web集成38通过/容量1跳过，core串行178、db114及0030迁移1通过，全仓类型11/11和lint通过。首次并行运行内存不足及开发期修正保留STATE记录；未将中止的本地完整Web回归写为通过，Linux CI另核验。
2026-12-02 节点2实现 d913469 已提交独立草稿 PR #113 https://github.com/forfreek/tgbox/pull/113 ，base=codex/entry-report-data，依赖 #111/#112。文档链接15项通过，源码审查复核默认关闭、来源/会话/黑名单、限流、token重放、设置SQL守卫及密钥漂移；Linux CI待核验，生产未变更。
2026-12-02 实现头9292f2b的Linux全仓CI46867558312全部通过：https://github.com/forfreek/tgbox/actions/runs/46867558312 ，覆盖完整Web/core/db等测试与脚本检查，弥补本地Web全量中止的验证缺口；不抹去本地内存不足记录。后续仅同步文档，最新头检查另核验；节点3等待指示，生产未变更。

## 2026-12-02 节点3页面与Mini App

入口 C:/Users/123/tgbox-entry-report-ui / codex/entry-report-ui，基线7562753，依赖#113/#112/#111。详细实现与QA见 [UI](UI.md)，当前进度以STATE为准。

- 页面/小程序共用ReportDialog，原生showModal负责inert/Esc/焦点；用既有Button、设计token，桌面底部右侧warning色旗标，Mini列表仅挂一份表单。后台开关界面留节点4。
- 浏览不发反馈API/第三方请求；打开才读取no-store配置，开验证码才加载官方script；模块复用provider避免重复插入，组件卸载仅移除自身widget。失败/规则变化保留草稿，内容未改保持requestId，成功不留重复提交入口。
- EntryView不含内部ID，新增可选reportEntryId白名单字段、snapshot真实D1来源、app-browse和Pagefind metadata贯通；旧快照缺ID有帮助回退，不能猜列表位置ID。ID不是权限，原始id/categoryId仍剥离。
- UI始终发送expectedUsername；API预检/INSERT守卫/幂等比对均核对显示目标，减少旧静态数据误报改名或复用ID资源；兼容未传的旧内部调用，不新增migration。
- Edge/Playwright最终14项通过，客户端3/API31/core反馈17/snapshot56通过，Biome19文件和lint通过；全仓类型及Linux结果补STATE。原Chromium未装匹配revision，使用已有Edge；原生Tab到浏览器工具栏不是背景控件泄漏，不加手动焦点陷阱。
- 已查看桌面入口/表单、移动深色截图；验证及SDK是本地stub，无真实Telegram/供应商/CSP通过结论。当前生产关闭、无资源/密钥/部署操作。
2026-12-02 全仓类型11/11通过；文档本地相对链接21项、diff检查通过。启动串行检查避免重现前节点并行内存不足；Linux CI待核验。读取Mini App launch时优先URL/已加载SDK，避免sessionStorage写入异常丢失可用的签名串。
2026-12-02 节点3实现2af8034已交付独立草稿PR #114 https://github.com/forfreek/tgbox/pull/114 ，base=codex/entry-report-api，按#111→#112→#113→#114合并。Linux CI待核验；当前仅开发，不将后台界面或真实验证码写为完成。
2026-12-02 首轮Linux CI46875972113只有Web构建断言失败：原约束详情仅一个SearchDialog岛，新ReportEntry成第二个。修复不放弃性能边界：新增client:report按hover/focus/press加载，保留未就绪的首次点击；没有交互时不加载React。构建契约精确允许SearchDialog/ReportEntry两岛且分别client:search/client:report，仍保留2个首屏外部模块、非React和原体积门槛。修复后原14项Edge及Web类型再次通过，新增冷点击专项和Linux复核待补。
2026-12-02 最终实现a290ef5的Linux全仓CI46877659792 attempt2全部通过：https://github.com/forfreek/tgbox/actions/runs/46877659792/attempts/2 。attempt1既有快照支付方式测试5000ms超时，保持超时/CI原配置复跑成功；未抹去首轮岛数量失败。Edge最终15项（含冷点击）及定向Mini App2项通过，英文320px弹层交互console error/warn为空。节点3完成，节点4待指示，生产不变。

2026-12-03节点5本地core26/API31/Bot21、最终类型11/11、Admin本地生产构建、lint通过，源码审查完成；独立PR及Linux CI待登记。开发期类型失败已修复，未改变超时或跳过检查。

2026-12-03实现885134c已提交独立草稿PR #118 https://github.com/forfreek/tgbox/pull/118 ，base=codex/entry-report-admin，Linux CI待核验；不放行生产。

2026-12-03当前main迁移最高0028，0032/0033须跟随本专题0029—0031。PR #118初始Actions事件尚无run，先记录并通过本次文档同步再触发，不伪造Linux验证结果。相对文档链接23项通过。

2026-12-03核验CI外部异常：本PR创建/同步/重开均无run，repo Actions开启、CI active、PR clean。官方状态事件121bhnw0ptrb报告Actions/Webhooks异常（UTC12-02 16:34），只记可能相关，不臆断PR根因；保留Linux补验门禁，禁止称全仓CI通过。

2026-12-03最终本地回归：core187（含反馈26）、db115、shared205、Admin142、Bot专项21、反馈API31通过；全仓类型11/11、Admin生产构建及修改文件Biome/lint通过（3条既有警告）。最终Actions查询仍为空，不改写为Linux通过。

2026-12-03CI排查记录见CI.md：不同Bot/snapshot用例5秒超时提示资源竞争，但尚未证明唯一根因；按包及相关文件串行作为修补，保留超时/断言，不自动重试。Cloudflare503属于旧部署API失败，后续main成功；#118无run不是测试失败。GitHub实时状态Actions major_outage、Webhooks延迟，生产未操作。

2026-12-03本次修补本地验收：CI=true下snapshot全量56/56、Bot刷新36/36通过，Bot/snapshot类型检查及修改文件Biome/diff检查通过；原超时保持。GitHub Linux执行仍待恢复，不能称已验证CI稳定。

## 2026-12-03 最新Linux验收（覆盖此前无run门禁）

修补SHA6135b44的Linux全仓CI46931322084已成功：https://github.com/forfreek/tgbox/actions/runs/46931322084 。北京时间01:05:09—01:09:00，job约3分51秒，测试步骤2分35秒；check、全仓测试与脚本类型/测试均通过，无修改超时、断言或自动重试。仅说明此SHA本次通过，不能据一次成功保证长期无波动。先前无run记录保留为历史，不再是当前阻塞；随后只同步文档，最新头CI另核验。节点5开发与Linux验收完成，真实CPU/持续清理/客户端/生产备份与迁移仍按RELEASE门槛执行，未合并、部署或调整额度。

2026-12-03依赖预审：工作树tgbox-entry-report-preflight，分支codex/entry-report-preflight，基于#118的7e85185。#111—#115当前头及#118实现修补有成功CI，文档头分开核验。merge-tree与main7504dda无冲突但未集成测试。重要操作约束：main代码push会自动Web部署，因此合并须视作生产影响；analytics-migrations仅限分析库，不能用于反馈主库。PREFLIGHT/RELEASE已补协调顺序；未合并部署。

2026-12-03依赖预审文档首提交fbf16ad交付草稿PR #119 https://github.com/forfreek/tgbox/pull/119 ，base=#118分支。23项本地相对链接及diff检查通过，无运行时代码修改，无生产操作。

2026-12-03最终交付修正STATE额外EOF空行并重新检查diff；没有代码或生产变更。

2026-12-03隔离集成工作树tgbox-entry-report-integration/分支codex/entry-report-integration，基于#119的b746447，本地合入main7504dda得到69a9ef8。main广告移除与反馈两岛/按交互加载都保留，无GitHub PR合并或生产操作；集成测试及CI见STATE/INTEGRATION，不能沿用前置CI。

2026-12-03集成记录首提交49640d0交付独立草稿PR #120 https://github.com/forfreek/tgbox/pull/120 ，base=#119分支；测试仍按集成SHA核验，生产未操作。

2026-12-03集成Web内部链接检查重复对相同导航目标做磁盘existsSync，在Windows超过5秒。仅对本次不可变构建检查缓存存在性，保留每个来源页面的错误归属和全部链接覆盖，不改变断言或超时。类型11/11/Admin构建已过，复跑及后续验证见STATE。

2026-12-03集成本地最终结果：b19c879的非Web10包（1197项/4原有跳过）、Web原369成功+构建90修补复跑成功、Web analytics/API39/1原有跳过、反馈E2E15、脚本21、全仓类型11/11、Admin构建、lint/修改文件Biome通过；首轮中断与补跑未抹去。#120仍无Linux记录，生产未放行。

## 2026-12-03 最新Linux集成验收

#120集成提交0f0e982的Linux全仓CI47006467627全部通过：https://github.com/forfreek/tgbox/actions/runs/47006467627 。check、全仓测试、脚本类型/测试均成功，job约3分55秒。该提交包含main7504dda与反馈全链及链接检查缓存修补b19c879，不是套用前置#118的CI。重新触发PR检查事件后获得该运行；未修改运行时代码、工作流或扩大超时。随后仅同步文档，最新文档头检查另核验；一次成功不代表长期SLO。

已重新fetch确认main仍为7504dda，#117保持关闭。此前无run与首轮本地超时保留为历史；当前本地与Linux集成门槛已通过。未合并GitHub PR、生产迁移、修改资源/Secret/额度、部署或真实发送。下一步按PREFLIGHT/RELEASE准备经明确授权的关闭态发布，真实CPU/三端客户端/供应商/CSP/持续清理积压、备份与迁移窗口仍须实测。

2026-12-03 合并核对：#123 的关闭态仅为 09:34 发布时快照；后续用户自行开启反馈/验证码，#124 已合并，后续上线记录见 #125。此次仅整合文档冲突，保留两个阶段的证据，不修改线上设置。

2026-12-03 合并准备：用户授权按 #123、#125、#126 顺序合并；本分支整合 #123 文档冲突修订，保留关闭态历史和后续启用/修补记录。此次无运行时代码或生产设置变化，diff检查通过，整合头Linux CI另核验。
