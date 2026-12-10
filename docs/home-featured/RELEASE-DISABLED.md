# 首页精选关闭态生产发布

核验日期：2026-12-11（Asia/Shanghai）。工作树 `C:/Users/123/.codex/worktrees/home-featured-release/tgbox`，分支 `codex/home-featured-release`。本节点依据用户“下一步”授权，执行上一节点已说明的关闭态迁移、依赖合并及 Web/Admin 发布。精选模块、执行任务和部署清单确认均不启用；不部署 Bot，不修改 AI 配额。

## 代码与生产迁移

- #168–#177 已按依赖顺序合并；每次先核对 PR head，再确认合并树等于已验证候选树，使用普通合并并保留恢复分支。最终 main 为 `32ddbc03aab87ed756367a56a0f21dd502407d2c`，文件内容与候选 `e10b55d6568e7f82151c65657916c74dd1cacc03` 完全一致。代码节点已通过的检查及生产输入 verify_only 构建 [48580732542](https://github.com/forfreek/tgbox/actions/runs/48580732542) 在执行前核验成功。
- 主库 `tgbox` / `426a1d23-bde7-42fc-a5ab-e76b3b408df5` 仅应用尚缺的 0035、0036、0037，Wrangler 4.132.0 返回全部成功。分析库不在本次操作范围。
- 生产读回最新迁移 0037；原99个结构对象逐项保持，AI 设置与迁移前逐字段相同。entries 与 entries_fts 均2354，FTS `MATCH 'Telegram'` 为98，外键违规为0。
- 控制记录 enabled=false、revision/generation=0、active_deployment=null，无 pending、已发布结果或租约。本次没有运行推荐计算或手动写入精选 KV。
- 当前源码上的三个 SQLite 迁移回归测试重新运行，3项全部通过；不将上一节点820项运行时测试称作本次重跑。

## 当日备份与副本恢复

生产写入前刷新完整备份，私有目录 `C:/Users/123/tgbox-backups/2026-12-11-home-featured-release/` 关闭权限继承，仅当前用户和 SYSTEM 可访问。SQL、SQLite、业务行、私有配置及辅助脚本未进入 Git。

书签 `000028ef-00000000-0000513d-ca67173ab3ec1106400ff3142eb44d2c`；下载完成时间 2026-12-11 00:16:42。完整 SQL 20,912,702 字节，SHA-256 `1c4ffcc776851e98c0f155d25c790b00be193560d0ed5066a178e505866893a4`；恢复 SQLite 22,364,160 字节，SHA-256 `88c4900248480225796de1a530d16c0086f909ac4ef0eb0db821976f4e6c8a49`。

两次独立恢复53表摘要一致，完整性检查通过、外键违规0。clean 和故障恢复副本均完成0035–0037；0036事务内注入故障能回滚，重试成功，原51张业务/FTS表、99个结构对象及旧台账保持。原始备份哈希未变。完整导出为 sqlite3_cli_only 格式，含FTS，不能直接原样导回D1；本次没有生产 Time Travel 恢复。恢复与保留期限制沿用 [PREFLIGHT](PREFLIGHT.md)。

## 部署与线上检查

Web 使用现有 build-deploy 工作流，Admin 使用现有 runtime-deploy 的 admin 目标；共享 deploy 并发组顺序执行，不新建 Worker 或命名空间。

| 目标 | 成功工作流 | 实际100%版本 | 部署时间（北京时间） |
| --- | --- | --- | --- |
| Web | [48592125842](https://github.com/forfreek/tgbox/actions/runs/48592125842)，代码69f61af，与最终main产品代码相同 | 595942bd-95ab-4a2f-a67f-e489735ef6cc | 2026-12-11 00:26:45 |
| Admin | [48592328665](https://github.com/forfreek/tgbox/actions/runs/48592328665)，代码32ddbc0 | 15fe37ad-9e78-465e-8d08-c601091419e9 | 2026-12-11 00:27:37 |

- 实际配置读回：Admin HOME_FEATURED_JOBS_ENABLED=0、ADMIN_DEV_BYPASS为空、R2_PUBLIC_URL=https://media.tgsearch.app。Web/Admin共享原DB、PUBLIC_CACHE与MEDIA；compatibility_date仍2026-09-15。原绑定名称没有丢失，仅Admin增加执行开关；未读取或更换Secret值。
- Admin保留每日 `5 16 * * *`，新增 `*/5 * * * *` 已读回；新增分支开关0，不执行精选数据库/KV/模型操作，仍产生288次/日计划调用。SEARCH_JOBS_ENABLED保持1，不改原搜索任务。部署后再次读回AI设置与迁移前完全相同。
- Bot仍为原部署704b8cad-6f5a-4aa3-b8e3-8eedbdea479d / 版本c2516a46-7f47-4bf5-b12e-716ef68b63ef；未重新发布。
- 14项完整HTTP响应检查通过：三语首页200、对应canonical/hreflang/JSON-LD存在且无精选模块；无斜杠语言路径及三个index.html别名均307到规范路径；分类、详情、Pagefind、sitemap-index和实际CSS资产均200；Admin精选路径302到现有认证入口。未完成真实登录或生产后台操作。Node fetch及curl初次尝试有连接/接收超时，未计通过；最终使用Invoke-WebRequest完整响应进行断言，私有live-check.json保存汇总。

## 线上核验发现的启用阻塞

后续本地修补及串联回归见[BUILD-PROOF](BUILD-PROOF.md)；修补尚未部署，下面描述的生产阻塞仍存在。

当前HTMLRewriter在无KV结果时删除整个精选section，部署确认脚本却依赖其中data-featured-build/locale来证明三语首页属于本次构建。关闭态线上响应确实不含该容器；因此首次确认及后续构建切换会无法完成。关闭态页面仍正常，但必须先修复这一契约，再放行清单确认。修复应保留安全的空隐藏容器、清除所有备用卡片，继续只改指定容器、不新增访客查询，不允许按User-Agent提供特殊结果。修复将独立PR交付，不把本次关闭态部署描述成已解决该阻塞。

## 后续门槛

本节点仅完成关闭态发布，不能视作整项功能已经开放或生产性能验收完成。后续仍需明确放行部署清单确认和推荐执行/模块开关，再验证实际三语完整 HTML、真实认证操作及移动设备交互，并测量实际 Workers CPU、KV 用量、TTFB/LCP/CLS/INP。当前不增加 Cache API；不提高、恢复或覆盖用户的 AI 配额、预算、单次预留或重试上限。
