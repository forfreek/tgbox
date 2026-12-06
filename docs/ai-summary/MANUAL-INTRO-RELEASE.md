# 人工三语正文发布记录

日期：2026-12-06，Asia/Shanghai。用户明确要求合并 PR 并部署所需后台及其他组件，本节点据此执行生产0034、顺序合并和Admin/Web发布。自动生成、翻译、发布配置及配额不调整。

## 合并与部署范围

- #158文档冲突修补已合并，SHA `3080ac8`；保留#157历史发布与#159后续变更，不回退欢迎语。
- #161计划合并 `f444a08` → #162数据 `a27483b` → #163后台 `c5b2d3b` → #164页面 `776e83d`。各PR原头CI均通过，最终代码main CI [47655125912](https://github.com/forfreek/tgbox/actions/runs/47655125912)成功。
- 既有主D1 `tgbox`（`426a1d23-bde7-42fc-a5ab-e76b3b408df5`）仅应用 `0034_manual_intro_versions.sql`。线上迁移记录读回、新表0行、外键检查通过。没有写入人工正文或测试业务数据。
- Admin发布 [47655141414](https://github.com/forfreek/tgbox/actions/runs/47655141414)成功，版本 `41ee9360-e321-431b-af31-6e268e59068b` 承接100%流量；线上包中草稿、历史恢复及长正文逻辑已确认。
- 网站最终main构建 [47655475032](https://github.com/forfreek/tgbox/actions/runs/47655475032)成功，版本 `52b06831-ab1b-476b-bfe9-9dd409221376`承接100%流量。中间#162网站构建47655052517成功但不作为最终页面上线依据；共用deploy并发组取消了待运行的#163/#164 push构建，Admin开始后另行触发最终main的workflow_dispatch，无取消运行中的部署。
- Bot和AI摘要服务不需部署，其版本分别保持 `c2516a46-7f47-4bf5-b12e-716ef68b63ef`、`e550d4c3-71b2-47a1-a513-650348a15c7a`。

## 备份与不变项

- 刷新Time Travel书签并完成完整SQL备份，私有目录 `C:/Users/123/tgbox-backups/2026-12-06-manual-intro/`，限制当前Windows用户及SYSTEM访问，不入库。普通Wrangler导出因FTS不支持而失败，改用官方 `sqlite3_cli_only` 导出并连续轮询后下载。
- SQL 15,063,876字节，SHA256 `43376435f3a7d8ce99ea96d122ce154dffda1754b54618d1bba167eb67859ded`。本地恢复完整性ok、外键零违规、51表；新增迁移在恢复副本上也通过完整性/外键检查。该FTS导出不能原样导回D1，生产恢复须另行授权，不能为新增表回滚而整库倒退。
- 发布前生产AI为 `enabled=0`、`auto_scan=0`；模型Gemma v8/params-v3；每日调用100、每日固定预留6000、单次预留100、尝试1。迁移后读回相同。固定预留不是供应商实际消耗。
- 发布前人工记录及公开投影各2104。草稿版本表初始为空，保留已有内容及人工稿保护。
- Admin及最终Web发布后的绑定（含变量值、secret名称及资源）、兼容性和日志配置与发布前逐项比较一致，Bot/AI也保持。最终D1读回AI配置全字段相同，人工记录及公开投影仍各2104，新版本表仍0行。未读取secret值，未改认证或额度。

## 线上验收与限制

最终网站11项HTTP验收通过：简/繁/英telegramtips详情200、正文各1次且位于简介标题后、机械模板各0、原简介展开入口存在、meta description与正文一致、canonical和Google-only noindex正确；三语scitech_fans无公开正文，旧模板各1且无AI段。三语首页及Pagefind脚本200，后台/ai-summary仍302到现有Access域名。验收脚本和JSON报告在工作树ignored `.data/manual-intro-live-check.*`，不提交业务页面内容。

受认证的后台真实保存/发布未在生产写入测试稿；该流程沿用本地隔离Edge验收，不冒称完成生产人工编辑操作。用户提供的真实长正文及翻译仍需实际供稿。

本次按条目渐进替换模板；整体清理仍只有 [MANUAL-INTRO](MANUAL-INTRO.md#后续统一清理入口仅文档待办) 的后续入口，没有清理API、开关或按钮。
