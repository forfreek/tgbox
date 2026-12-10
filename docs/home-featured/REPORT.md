# 首页精选资源交付对照

2026-12-11：关闭态生产发布见[RELEASE-DISABLED](RELEASE-DISABLED.md)，构建确认阻塞及未部署修补见[BUILD-PROOF](BUILD-PROOF.md)；当前结论以STATE为准，下文2026-12-10为历史开发快照。

核验日期：2026-12-10。按用户附件要求逐项列出；第6节以聊天指定的原生 HTMLRewriter 方案为准。当前结论为开发与本地集成/发布准备，生产验收尚未放行。最新工作树、PR、最终测试数见 [STATE](STATE.md)，操作单和实验细节见 [INTEGRATION](INTEGRATION.md)。既有节点的测试与截图是注明日期的历史证据，不套用于尚未执行的生产环境。

## 1. 实际架构与关键决策

保留 Astro 静态站、现有 Web/Admin Worker、主 D1 与 PUBLIC_CACHE。Admin/Cron 预计算三语聚合包，Web 仅在三个规范首页通过原生 HTMLRewriter 注入；浏览器原生 TypeScript 控制 CSS/WAAPI 动画。详情页真实构建 manifest 在成功部署及严格证明后写入 D1，KV 包与静态首页绑定同一构建 ID。没有全站 SSR、访客推荐计算或轮换重构建。详见 [架构](ARCHITECTURE.md)、[渲染](RENDERING.md) 与 INTEGRATION 的当前补充。

## 2. 新增与修改文件

本节点：`scripts/lib/featured-manifest.ts`（文件/卡片/部署证据/SQL）、`scripts/home-featured-confirm.ts`（显式本地/远端确认）、`scripts/home-featured-manifest.test.ts`；修改 `scripts/build-site.ts`、`scripts/build-workflow.test.ts`、`.github/workflows/build-deploy.yml`、`apps/web/test/build.test.ts`；新增 `apps/web/e2e/home-featured-performance.ts`，对齐 `apps/admin/wrangler.jsonc` 媒体源，并更新专题文档/总索引。

前序核心入口：shared `home-featured.ts` 契约；db 的控制/规则/发布模型与0035–0037；core 选择器/发布器；Admin server-function/后台页面/独立Cron；Web worker/HTMLRewriter、HomeFeatured.astro 与前端脚本；对应测试/说明分别见 DATA、SELECTION、PUBLICATION、RENDERING、INTERACTIONS、ADMIN/ADMIN-UI。本报告不把这些已有文件说成本节点新增。

## 3. 推荐算法与降级

先校验身份、approved、无明确失效（active/unknown）、无身份复核、频道非 activityTier0、简介至少20字、推广排除配置、禁止规则与已确认该语言详情卡片。人工不能绕过基础筛选。以确定性周期种子排序，人工、语言优先，并减少上轮重复/首页热门重叠，在近期与长尾间分配；类型最大余数法分配30个默认40/40/20，分类默认3个。配置允许时先放宽类型，再放宽分类补位，仍不放宽安全/语言/详情证明；不足可少于目标数。上轮与本周期成员分开持久化。

KV缺失/失败/非法/不兼容/过期/禁用/构建不符时隐藏模块；第一版没有无法证明安全的静态旧推荐备份。其他首页内容仍由静态资产正常返回。详见 [选择器](SELECTION.md) 与安全/故障集成测试。

## 4. 三语匹配

英文仅真实源语言 en/en-*，未知或未建立多语证据不作为通用工具。中文 zh 可供两个中文站；明确简繁语言优先对应站，允许时再中文互补。翻译简介和网站语言不是源资源语言证据。每语言独立合格列表、配额与去重，详情路径来自验证后的username与locale；没有对应真实文件不纳入清单。繁体卡片构建时预计算，访客与Admin计算不加载OpenCC。

## 5. D1 与 KV 职责

D1 是配置、人工/禁止规则、活动详情清单、稳定周期、发布租约/版本及确认状态唯一权威源。快照来自现有 D1 构建链，manifest补充“哪些文件确实生成并部署”的证明。KV只保存一个有界公开三语JSON，不含actor/租约/私有来源；Admin私有来源另存D1 0037列，与确认版本绑定。访客D1查询为0。

## 6. KV 发布、版本与缓存

固定key `home:discover:v1`，单聚合写避免三语逐key半成功。schema/config语义版本、revision/generation、构建ID、authorityCheckedAt、generatedAt与原始validUntil共同校验。D1 CAS/租约限制旧任务；KV本身无CAS，悬挂旧写可能短暂覆盖，按原期限与最新包修复兜底，不声称线性一致。

KV原生cacheTtl60秒，安全期限从D1检查起最长15分钟；默认24小时稳定成员，5分钟Cron复核续发。保存规则/禁用不是全球立即同步，需明确发布或等待Cron，旧响应最迟按原期限拒绝；已打开页面另本地隐藏，冻结/离线不能承诺立即执行。HTML响应no-store，不新增Cache API。

常规新构建确认会推进修订以隔离旧任务，但保留仍匹配配置的周期种子/已选身份/下次轮换，避免6小时站点构建提前打断24小时推荐周期；资源资格与新详情清单仍重新验证。配置/规则变更已经打断的周期不因构建恢复。

## 7. HTMLRewriter

明确采用 Workers 原生 HTMLRewriter。只匹配指定精选容器，服务端输出真实完整链接及展示参数，首屏不做客户端推荐API/替换。只有 `/`、`/zh-hant/`、`/en/` 为新增Worker优先路径；原 `/api/*`、`/r/*` 保留，其他页/索引/静态资源继续Static Assets。别名/斜杠、HEAD/条件头、异常隐藏及SEO标签边界有原生workerd与实际产物回归。

## 8. 后台管理

`/home-featured` 沿用原Admin导航/Coss样式与主题，三标签页支持完整配置/校验/默认草稿、字面搜索、三语人工/禁止管理、候选/超额/来源、三语/两端/明暗静态布局预览、发布确认与状态。预览只读、保存不发布，正式轮换种子独立；客户端锁加服务端revision/generation CAS防重复和旧页覆盖。沿用认证、no-store及严格同源POST；6b实际HTTP401/403和本地旁路操作已验，真实登录成功链未验。见 [ADMIN-UI](ADMIN-UI.md)。

## 9. 迁移与配置

0035基础控制/规则/部署清单，0036周期/公开卡片/发布状态，0037最后确认私有来源。均为加法；旧库迁移兼容、设置/业务记录保持已在本地测，生产未应用。本节点不新增迁移。manifest确认仓库变量默认0、Admin执行开关仍0；只将Admin源媒体域名对齐既有Web与只读核对的构建变量。配额、用户生产设置、资源绑定和真实仓库变量未修改。

## 10. 新增依赖

新增第三方npm依赖0、独立云Worker0、KV Namespace0。复用既有Playwright、Edge、Wrangler、Zod、OpenCC和Node标准库。Modern Web Guidance只作为外部开发指导工具运行，不写入项目依赖。锁文件无改动。

## 11. 请求与 KV 消耗

以规范首页有效请求H、成功续发/手动发布P、异常修复R估算：新增Worker请求约H，KV get至多H，聚合put约P+R；KV内部边缘命中仍算调用get，其他资产/页面不执行推荐读取。5分钟计划一天288次；执行开关0时任务不读写D1/KV，开启后正常续发约288次聚合写，加手动/异常；明确关闭包确认后可跳过重复。双行循环和已打开页面过期处理不联网。

这是调用量模型，非实际账单或价格承诺。本地原生测试与60次浏览器采样验证边界；真实生产调用量、CPU分位与KV费用尚未测，不能把本地Namespace读写当生产免费消耗。

清单导入另外产生与实际语言文件数N相关的D1暂存/清理操作，发生在站点构建确认阶段，与首页访问量无关；索引、失败重试和真实计费需上线前后测量，不能只计算KV就声称总费用不增加。

## 12. 前端体积与性能

本节点不修改首页生产HTML/CSS/TypeScript。当前本地实验构建的精选模块JS5633 bytes，Node本地gzip2248 bytes（压缩器结果不等于线上传输体积）。本地同产物对照中TTFB中位增加4.0–5.4ms，LCP中位增加24ms，CLS最大0，动画稳定窗口请求0。没有证据需要Cache API。完整两宽/三语、样本方法及EventTiming/浏览器CPU数值见INTEGRATION。

这些是loopback未限速的实验，不能代表真实手机网络或现场INP；生产Workers CPU与KV账单缺证据，最终生产验收仍未完成。

## 13. 实际效果截图

本节点已复跑全部21项浏览器专项并生成七宽/明暗截图，位置为 `C:/Users/123/AppData/Local/Temp/tgbox-featured-integration-qa/`；包括320/375/390/768/1024/1440/1920的14张精选区域图。节点6b后台桌面/移动截图见 [ADMIN-UI](ADMIN-UI.md)。没有以桌面模拟冒称真实iOS/Android点验，768px既有页头溢出边界见INTERACTIONS。图片保留在系统临时目录，不提交编译产物或截图。

## 14. 测试、限制与未验证项

本节点新增真实快照/静态文件manifest回归与清单/SQL/回执/原生本地D1测试，完成60次Edge性能实验；最终命令、通过数、重跑情况以STATE为准。项目相关types/build/lint与Web/脚本/后台按变更范围回归，不把不同节点的历史测试相加冒称本次全跑。

2026-12-10 后续已完成生产完整备份、本地独立恢复与真实备份副本的迁移/事务回滚演练，见[PREFLIGHT](PREFLIGHT.md)。生产Time Travel灾难恢复、真实Cloudflare deploy回执/传播、Access/Telegram成功登录、真实手机/非Chromium、生产规模与长期指标未验。768px既有页头约2px溢出在隐藏精选后仍存在，保留节点5基线；本节点不改变首页其他内容。

## 15. 安全与回滚

卡片/媒体/身份/配置运行时校验，文本和属性转义，URL限定既有HTTPS来源与头像路径，详情链接由安全字段生成。HTMLRewriter不接受任意HTML/CSS；Admin沿原权限，写操作拒缺失/恶意Origin与伪actor，预览无写入。manifest文件hash、完整D1读回与成功deploy/在线ID证明分离；部分失败/陈旧CAS不替代当前活动指针。CLI无默认远端模式，流水线默认不确认。

回滚保留加法表列与原始有效期，先关闭并发布明确禁用包，再按授权停任务/恢复代码。旧精选版本需旧真实文件/manifest、新成功回执和在线证明后重新CAS确认；没有证明保持隐藏，不能续期旧KV。Worker代码回滚不回滚D1/KV，详见INTEGRATION操作单。此次仅开发与本地测试，未执行生产回滚或资源操作；没有把源码审查冒称外部安全扫描。

## 16. 实际代码量

按Git staged numstat统计：当前节点相对 `187ca76`，9个代码/配置文件增加1244行、删除4行；专题相对最初 `5586c6636b2b438971a1aaf9c31d88650c9cda25`，68个代码/配置文件增加7198行、删除18行。代码范围计TS/TSX/Astro/HTML/CSS/SQL/JSON(C)/YAML/JS，包含测试与必要生成路由；本节点6个文档文件另行维护，不混入上述代码行数。后续仅追加交付元数据时不改变代码统计。
