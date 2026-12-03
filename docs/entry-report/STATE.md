# 内容失效反馈集成验证状态

## 2026-12-03 10:47 验证码ready修补已上线

独立发布记录草稿[PR #125](https://github.com/forfreek/tgbox/pull/125)，base=main，首提交ecfc9c0，仅5份脱敏Markdown，209条相对链接及diff检查通过。代码/生产验证对应#124与main9959d63，不混用记录头CI；私有元数据证据不入PR。

#124已合并，修补670f54c的LinuxCI47021191436、main9959d63的CI47021814917及Web部署47021814853均成功。新Web版本dfff08df-3f4b-4e49-8c24-299da69cb739为100%，线上报告新资产.ready调用数0，配置200/no-store。用户反馈/验证码开关均true，完整settings JSON、普通变量、既有绑定及AI设置保持；报告/通知仍零。详见[发布记录](TURNSTILE-READY-RELEASE.md)。

最新记录分支codex/report-turnstile-ready-release复用C:/Users/123/tgbox-report-turnstile-ready，base=main9959d63；旧修补分支保留。只发布Web，未改密钥/额度/资源或迁移，未提交真实报告/发测试通知。真实供应商token/Telegram三端待用户刷新后点验；单IP每分钟1请求的独立限流风险已说明，未自行增加。以下“未合并/待CI”为此前开发快照。

## 2026-12-03 验证码ready报错修补

独立草稿[PR #124](https://github.com/forfreek/tgbox/pull/124)，base=main，首提交bc3f003。修补及回归共8文件，无配额/生产Secret或配置改动；LinuxCI运行状态按修补SHA核验，不套用旧发布记录。原入口及发布工作树只追加未提交恢复指针，不混入#123历史记录。

本地最终验证：加载器/客户端7项通过，Edge报告E2E15项通过（含三语/移动/Mini App/失败重试与过期），Web类型0错误/0警告/1既有hint，修改文件Biome/diff通过。初次测试类型5处可空访问已修正并复查，不掩去失败记录。LinuxCI与PR结果后续追加；真实供应商/线上渲染尚未验收。

当前修补入口C:/Users/123/tgbox-report-turnstile-ready，分支codex/report-turnstile-ready，base=main cd1c108。用户提供async/defer与turnstile.ready冲突错误，已复现并移除异步脚本后的ready调用；只在load/API存在后继续render。新增4项加载器回归、收紧E2E provider模拟，7项单测及修改文件Biome/diff通过，类型/E2E/修补SHA的CI结果后续追加。详见[TURNSTILE-READY](TURNSTILE-READY.md)。

当前只读核验：用户已自行开启反馈/验证码并绑定三项REPORT密钥，旧关闭态记录仅为发布时快照。本轮未修改线上设置/配额/Secret/widget，未合并部署或真实提交报告/发送消息；#123关闭态记录是独立交付，当前修补生产放行按项目授权边界。

## 2026-12-03 09:34 生产关闭态发布最新状态

独立发布记录草稿[PR #123](https://github.com/forfreek/tgbox/pull/123)，base=main，首提交ac59955；仅6份Markdown，207条本地相对链接及git diff检查通过。运行时验收对应已部署cd1c108，不将记录PR的CI状态混作生产验收。检查后再读回6张反馈台账仍零，entry_report设置仍不存在，AI设置保持。原入口/演练工作树INDEX只追加未提交恢复指针，不提交其已有改动。

用户明确“执行”授权后已完成刷新备份、0029—0033生产主库迁移、#111—#115/#118—#122按序合并、最终main cd1c108的Web/Admin/Bot部署。工作树C:/Users/123/tgbox-entry-report-release，分支codex/entry-report-release。具体版本、备份哈希、工作流和限制见[RELEASE-DISABLED](RELEASE-DISABLED.md)。#117仍关闭，无其他PR合并。

最终main全仓CI47011316141及Web47011797822/Admin47011705256/Bot47011335779均成功；11项真实HTTP检查通过。反馈与验证码均关闭，无反馈settings/任意配额/新Secret/widget写入，原有绑定/变量及AI设置保持。反馈台账读回为零，无真实测试通知或功能开启。

后台外部请求实际由Cloudflare Access302保护，应用401及Telegram后台可达性没有真实验证，未改Access。真实验证码/CSP、三端交互、配额与稳定密钥配置、CPU/持续峰值和通知链仍待单独推进。当前节点为关闭态生产发布完成，不能称反馈已对外开放。以下为备份/演练/集成历史。

## 2026-12-03 09:14 本地迁移演练最新状态

交付独立草稿[PR #122](https://github.com/forfreek/tgbox/pull/122)，base=codex/entry-report-backup（#121），首提交cf840ef。仅脱敏Markdown，运行时代码/迁移SQL未修改；两场景实际本地演练、文档链接及diff检查通过，不套用#120的LinuxCI。PREFLIGHT/RELEASE补充最新准备状态；原tgbox和备份工作树只追加未提交恢复入口，用户已有改动保留。

最新工作树C:/Users/123/tgbox-entry-report-rehearsal，分支codex/entry-report-rehearsal，base为#121的36fb31f。两份真实备份副本已演练0029—0033，43张旧业务/FTS表摘要、71个旧结构对象不变；新增26结构，台账28→33。无旧反馈/3条合成反馈回填两场景，以及事件、处理审计、汇总、删除级联、回滚、完整性、外键和FTS均通过。备份原件哈希保持，证据见[MIGRATION-REHEARSAL](MIGRATION-REHEARSAL.md)。

仅Windows本地SQLite兼容性检查，34.325/39.418毫秒不是生产D1耗时。未修改运行时代码，私有演练数据不入库。下一步为经明确授权的生产关闭态发布，按PREFLIGHT/RELEASE核对真实配置和部署影响；尚无生产迁移/恢复/合并/部署或真实消息。以下备份/集成记录保留各自历史边界。

## 2026-12-03 09:08 备份节点最新状态

独立草稿[PR #121](https://github.com/forfreek/tgbox/pull/121)，base=codex/entry-report-integration（#120），首提交ab9f818。193条本地相对链接、git diff及暂存范围检查通过；只有5份Markdown，无私有备份文件或运行时代码。未为文档节点重跑全仓运行时测试，不将#120的CI算作#121结果。原tgbox及#120工作树INDEX只追加未提交的恢复入口，保留各自历史边界及已有改动。

工作树C:/Users/123/tgbox-entry-report-backup，分支codex/entry-report-backup，基于#120的d0f728c。主D1完整SQL、对应Time Travel书签、SHA256及两次本地恢复验证完成，详见[BACKUP](BACKUP.md)。71个应用结构与线上一致；两次恢复45表内容摘要一致，完整性/外键/FTS通过。导出后两张健康表有新增写入，计数差异保留。

私有文件在仓库外C:/Users/123/tgbox-backups/2026-12-03-entry-report/，不上传GitHub；仅本机单份，未做异地备份。FTS完整导出不能直接导回D1，生产恢复未演练；发布前须刷新备份/书签并协调迁移窗口。没有生产迁移、恢复、合并、部署或资源/Secret/配额修改。后续发布仍按PREFLIGHT/RELEASE另行授权。以下为集成基线历史。

核验日期2026-12-03（Asia/Shanghai）。

- 工作树C:/Users/123/tgbox-entry-report-integration，分支codex/entry-report-integration，基线#119的b746447，本地合入main7504dda得到69a9ef8。独立草稿[PR #120](https://github.com/forfreek/tgbox/pull/120)，base=codex/entry-report-preflight，记录首提交49640d0。
- 用户授权隔离集成验证；没有合并GitHub PR、变更生产main、迁移、设置资源/Secret、部署或发送真实消息。#117仍关闭。
- main已有广告移除与反馈入口/交互加载契约已同时保留，详情/构建断言/索引自动合并无文本冲突。迁移0029—0033和CI稳定性修补保持；没有调高配额或增加容器。
- 本地验证已完成：全仓类型11/11、非Web10包全部成功（0缓存命中）、修补后Web构建90、Web analytics/API39、反馈E2E15、脚本21、Admin构建及lint/Biome通过。首次全仓命令因链接检查超时中止，修补b19c879及补跑记录详见INTEGRATION；搜索相关5项原有opt-in基准跳过不计通过。集成0f0e982已通过Linux全仓CI47006467627；后续仅文档头另核验，不套用前置6135b44。
- 集成范围与验证口径见[INTEGRATION](INTEGRATION.md)，操作边界见[PREFLIGHT](PREFLIGHT.md)和[RELEASE](RELEASE.md)。main合并会自动部署Web，因此本地集成通过仍不等于获得合并/部署授权。

## 下一步

集成SHA的本地验证及记录已完成，#120集成0f0e982已通过Linux全仓CI47006467627；本地与Linux集成门槛均通过。生产CPU/持续峰值清理和消息积压、真实widget/CSP、Telegram三端、备份/迁移窗口仍未放行；实际操作须有明确授权。

步骤[PLAN](PLAN.md)，决策[MEMORY](MEMORY.md)。

2026-12-03集成首轮：全仓类型11/11、Admin本地生产构建通过；全仓测试在Web检查阶段因全站内部链接用例5秒超时停止（其余Web458项通过），并非已发现断链。已将不可变构建产物的目标existsSync结果按路径缓存，仍逐页检查全部链接并保留原超时/断言；复跑与E2E进行中，后续包和Linux检查待补。

2026-12-03集成本地最终结果：b19c879的非Web10包（1197项/4原有跳过）、Web原369成功+构建90修补复跑成功、Web analytics/API39/1原有跳过、反馈E2E15、脚本21、全仓类型11/11、Admin构建、lint/修改文件Biome通过；首轮中断与补跑未抹去。#120仍无Linux记录，生产未放行。

## 2026-12-03 最新Linux集成验收

#120集成提交0f0e982的Linux全仓CI47006467627全部通过：https://github.com/forfreek/tgbox/actions/runs/47006467627 。check、全仓测试、脚本类型/测试均成功，job约3分55秒。该提交包含main7504dda与反馈全链及链接检查缓存修补b19c879，不是套用前置#118的CI。重新触发PR检查事件后获得该运行；未修改运行时代码、工作流或扩大超时。随后仅同步文档，最新文档头检查另核验；一次成功不代表长期SLO。

已重新fetch确认main仍为7504dda，#117保持关闭。此前无run与首轮本地超时保留为历史；当前本地与Linux集成门槛已通过。未合并GitHub PR、生产迁移、修改资源/Secret/额度、部署或真实发送。下一步按PREFLIGHT/RELEASE准备经明确授权的关闭态发布，真实CPU/三端客户端/供应商/CSP/持续清理积压、备份与迁移窗口仍须实测。

2026-12-03 合并核对：#123 的关闭态仅为 09:34 发布时快照；后续用户自行开启反馈/验证码，#124 已合并，后续上线记录见 #125。此次仅整合文档冲突，保留两个阶段的证据，不修改线上设置。

2026-12-03 合并准备：用户授权按 #123、#125、#126 顺序合并；本分支整合 #123 文档冲突修订，保留关闭态历史和后续启用/修补记录。此次无运行时代码或生产设置变化，diff检查通过，整合头Linux CI另核验。
