# 首页精选：集成、回执与发布准备

2026-12-11：关闭态实际发布见[RELEASE-DISABLED](RELEASE-DISABLED.md)，构建标识降级删除导致的确认阻塞及修补见[BUILD-PROOF](BUILD-PROOF.md)。修补未上线，启用仍有后续门槛；本页保留历史开发证据。

核验日期：2026-12-10。工作树 `C:/Users/123/.codex/worktrees/home-featured-integration/tgbox`，分支 `codex/home-featured-integration`，依赖 #175 / `187ca76`（上游测试由用户确认通过）。本节点只做开发、本地验证与发布准备；生产迁移、开关启用、合并和部署均未执行。最终结果和 PR 见 [STATE](STATE.md)，16 项交付对照见 [REPORT](REPORT.md)。

后续已补生产完整备份、独立本地恢复及真实备份副本迁移演练，最新恢复入口见 [PREFLIGHT](PREFLIGHT.md)。下方保留节点7实现与操作单；生产Time Travel恢复、迁移部署及真实验收仍未执行。

## 实际清单与确认协议

`scripts/build-site.ts` 给每次构建分配独立 ID，传给原 Astro 隐藏精选容器。Pagefind 完成后，`scripts/lib/featured-manifest.ts` 从同一份真实快照与 `dist/client` 的实际文件生成 `.data/home-featured-manifest.json`。只纳入带真实 D1 `reportEntryId` 且对应语言详情文件存在的资源；校验三语首页构建 ID、详情 canonical、身份、媒体来源、重复路由与总量。清单记录每页 SHA-256，卡片在构建时预计算繁体，OpenCC 不进入 Worker。

清单仅表示“这些文件已生成”，不能直接作为部署成功证明。现有 Build & deploy 工作流新增的确认步骤默认关闭（仓库变量 `HOME_FEATURED_MANIFEST_ENABLED` 默认 `0`），只有真实部署、原有 smoke 成功且非 verify_only 才可能运行。没有新部署触发器、云资源或访客接口，推荐轮换不会调用构建流程。

Wrangler 部署使用全新的 NDJSON 输出文件；确认脚本仅接受唯一 `type=deploy`、正确 Worker 名称、版本 UUID、构建之后的成功时间。`version-upload`、过期或多重回执均拒绝。实现以安装版本 Wrangler 4.132.0 的输出字段为依据；参考 [结构化输出](https://developers.cloudflare.com/workers/wrangler/system-environment-variables/)。

`scripts/home-featured-confirm.ts` 执行以下流程：

1. 强制明确 `--local` 或 `--remote`。远端另须仓库开关为 1、HTTPS 及成功部署输出；本地须显式持久化目录。校验本地文件哈希与首页 ID。
2. 严格探测三语规范首页：200 HTML、正确 canonical、同一构建 ID。重定向、WAF 挑战、错误页面或过大响应均失败，且在任何 D1 写入前停止。不能沿用普通 smoke 的“挑战时跳过即成功”逻辑。
3. 读取 D1 当前 revision/active，要求 0037 字段已存在；清理旧非活动记录并暂存不可变清单。逐项读回比对 metadata、数量与完整卡片数据，不以条数相同代替内容相同。暂存失败不更改活动指针。
4. 激活前再次核验三语在线版本，再通过单条 revision+active CAS 更新活动指针，同时清除旧租约/pending 并推进 revision。如果旧周期与原配置修订仍匹配，同步推进cycle_revision，保留周期种子、既选身份及下次轮换时间；普通构建不提前轮换，下一次发布仍重新校验当前资格和新清单。已被配置/规则变更打断的周期不恢复。确认 deployment 本身不令它公开，只有 control 的活动指针使发布器消费它。分步失败可以留下非活动记录；冲突不会覆盖当前活动指针。确认响应丢失时可能已提交，应查询D1并用同一清单幂等复核，不断言所有失败都未生效。重复确认同一版本不推进 revision。
5. 保留当前活动构建与另外两份最近确认清单，下一次暂存前再清理；串行部署下暂存期间最多四份、成功后最多三份。旧活动回滚即使时间较早也受保护。输出带 manifest hash、构建版本、Worker version、确认时间与 revision 的回执。没有 KV 写入、推荐计算或默认启用。

CLI 把相同阶段的 SQL 合并执行，减少 Windows 本地反复启动 Wrangler 的开销；没有放宽演练超时。部署工作流按现有 `deploy` concurrency group 串行；人工回滚/发布也应串行。Cloudflare 多地区部署与 KV 都不是瞬时全局切换，旧/新地区的构建 ID 不符时首页隐藏模块，而非渲染别的版本的资源。

构建清单和成功回执由 Actions 保存为 30 天公开数据 artifact，只包含公开卡片与已有公开 entry ID，不包含快照全库、管理身份或密钥。需要长期回滚的发布须另外保存受控构建产物。连续失败暂存会在下一次确认尝试中清理；不得将其他业务表或生产数据当作清理目标。

## 配置与兼容性

- 本节点无新增迁移；依赖 0035、0036、0037。无自动生产 migration。
- Admin 源配置 `R2_PUBLIC_URL` 从旧 r2.dev 域名对齐至现有 Web 的 `https://media.tgsearch.app`。2026-12-10 只读核对 GitHub 构建变量也是该来源，两端 MEDIA 都绑定既有 tgbox-media；没有修改仓库变量或生产 Worker 配置。否则已发布头像可能被另一端的严格来源校验拒绝。Admin types 已重新生成核对，无语义类型变化；生成的纯行尾变动不提交。
- `HOME_FEATURED_JOBS_ENABLED` 仍为 `0`；manifest 确认开关与推荐执行开关是独立门禁。没有增加依赖、Namespace、独立云 Worker、访客 D1、客户端推荐请求或 Cache API。
- 保存配置/规则本身不发布。管理员可明确发布，运行开关启用后的 Cron 周期复核；撤销以原始有效期最长 15 分钟兜底，不能解释成保存后全球立即移除。

## 本地演练与测试

`scripts/home-featured-manifest.test.ts` 覆盖：真实文件/语言缺失、繁体展示、重复/恶意媒体/哈希、成功部署证据过滤、三语探测/WAF/限流体积、旧库 0034→0037、暂存/陈旧 CAS/回滚 fencing、不完整清单拒绝、SQL 引号注入、保留数量，以及实际 localhost HTTP + Wrangler 原生本地 D1 的 CLI 确认与重放。旧库迁移与配置哨兵使用 Node SQLite；原生 D1 测试一次导入相同迁移 SQL，不将本地全新数据库冒称生产副本演练。

`apps/web/test/build.test.ts` 新增真实 snapshot→Astro 产物→manifest→文件哈希校验；原有构建检查同时回归。Node/Edge 只能证明本地测试路径，不能证明真实 Access/Telegram 登录、真实 iOS/Android、远端账单或全球传播。最终测试命令、计数与首次失败情况记在 STATE。

本地性能脚本 `apps/web/e2e/home-featured-performance.ts` 使用原生 Worker 的同一份真实 Astro 产物与本地 KV。对照端仅将首页交给 Static Assets；实验端执行已有 HTMLRewriter。系统 Edge，390/1440 × 三语 × 两模式 × 5 次，共 60 次；顺序交替、每次新浏览器上下文、无 CPU/网络限速，外链图等量替代。观测 LCP、CLS session window、Event Timing 及浏览器 CPU；动画稳定后继续计数 1 秒请求。采用 Modern Web Guidance 的性能测量建议，没有因此加入缓存或全局样式调整。

| 宽度/模式 | 样本 | TTFB 中位 ms | LCP 中位 ms | CLS 最大 | 脚本交互最大 ms | 稳定动画新增请求 |
| --- | --- | --- | --- | --- | --- | --- |
| 390 静态对照 | 15 | 18.4 | 188 | 0 | 168 | 0 |
| 390 动态精选 | 15 | 23.8 | 212 | 0 | 160 | 0 |
| 1440 静态对照 | 15 | 18.1 | 200 | 0 | 88 | 0 |
| 1440 动态精选 | 15 | 22.1 | 224 | 0 | 128 | 0 |

实验 LCP/CLS 在参考良好范围，但这是短期本地实验，不能宣布生产 Core Web Vitals 通过。脚本交互由主题切换及精选暂停/恢复组成，是 Event Timing 延迟样本，不是全生命周期真实用户 INP；低于观察阈值未采集时用 null，不伪称 0。浏览器 ScriptDuration 中位：390 静态38.024ms/精选51.258ms，1440 静态37.507ms/精选48.992ms；它不是 Workers CPU。参考 [Web Vitals](https://web.dev/articles/vitals) / [INP](https://web.dev/articles/inp)。

没有实测证据支持新增 Cache API。未提供 DevTools trace MCP/Browser 插件，使用现有 Playwright+CDP；原始数据在系统临时目录 `tgbox-featured-performance/samples.json` / `summary.json`。脚本用于按需实验，不作为 CI 性能阈值；不依赖新增包，不将本机延迟当生产 SLO。

## 发布与回滚操作单（尚未执行）

发布前：按堆叠依赖合并顺序核对最终 CI 与授权；记录主 D1 当前迁移、关闭配置/执行开关、现有部署版本、媒体来源和数据库备份。完整备份须保留 FTS 恢复策略、私有数据权限和校验，不能用公开构建导出代替。先在受控环境恢复备份再演练 0035–0037，核对现有条目/设置/AI 配额哨兵与回滚可读性。真实 Access/Telegram 与手机点验、生产基线指标另行完成。

1. 按明确授权执行既有主库迁移流程，只应用尚未存在的 0035–0037；保留模块配置 false、执行开关0。发布准备好的 Admin/Web 源码，两端媒体来源一致。
2. 经授权启用 manifest 确认仓库变量，运行现有 Build & deploy。要求真实 `deploy` 记录与严格三语探测成功，检查 D1 活动 ID、清单数量和 artifact 回执一致。遇 WAF 必须修正可验证路径/运行环境后重试；不能关闭 WAF、伪造通过或跳过严格确认来放行。
3. 在成功清单、认证、手机和回滚证据就绪后，经授权开启任务/模块并明确发布。核对三语 HTML 已含真实链接、原路由/SEO、禁用/失效/过期路径、已有页面过期隐藏；不向爬虫提供特殊数据。
4. 同条件采集生产 TTFB/LCP/CLS、真实 INP、Workers CPU 分位、实际请求/异常和 KV 读写消耗。按移动/桌面区分，保留样本量/窗口。缺少任一关键证据不得在状态中改成“生产验收完成”。

回滚：能运行时先通过现有后台关闭并发布明确禁用包，核对写入并等待原始期限/传播；随后按授权停执行开关。恢复保留的 Web/Admin 代码与静态资产，保留所有加法表列，不做破坏性逆迁移。若回滚到带精选构建 ID 的旧版本，需要旧产物/manifest、新的真实部署成功回执和在线探测，再以当前 revision/active CAS 重新确认；超过三份保留窗口时从受控 artifact 重新导入，绝不直接把旧 KV 包续期或复制为新包。没有详情页证明的版本保持隐藏。

数据库和 KV 不会随 Worker 代码回滚，必须分别核对；参见 [Cloudflare 回滚限制](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)。悬挂旧写即使短暂覆盖 KV，也只可保留其原始 validUntil；构建 ID 校验与期限兜底继续生效。不能承诺冻结/离线浏览器立即执行隐藏脚本。

当前结论：本地开发与发布准备可独立审查；生产开关、真实回执、备份恢复、登录/手机及生产 CPU/账单/CWV 的门槛仍待实际授权与验证，不属于本次已完成结果。
