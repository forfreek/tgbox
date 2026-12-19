# 持续公开测试

2026-12-19，用户明确要求“先上线我慢慢测试”，取代此前短期窗口结束即关闭的约定。精选保持公开开启，不设置自动关闭时间；真实手机结果继续等待用户反馈，不能把上线视作实机验收通过。

- 沿用既有 Admin、Cron、D1、PUBLIC_CACHE 和 Web HTMLRewriter。仅将现有 Admin JOBS 从0改1，其他绑定继承后比较一致；CONFIRM1、诊断0保持。通过现有认证后台保存 enabled=true 至 revision23，并明确重新计算发布 generation12。
- 已独立读回：D1 config/published 均开启，三语各30；KV确认1797675239713，包期限1797676138205。既有五分钟 Cron 持续刷新安全期限，24小时轮换参数不变；安全期限到期隐藏规则保留，无需常驻本地浏览器。
- 当次活动构建 featured-0fa7d719-72eb-4269-ae5a-54260f1e861e，Web唯一100%版本e6907b2f-8109-4535-9e6c-26beff99facc，Admin设置版本db8e0290-f30d-4ad8-8791-160b526954fa。现有运营参数、五条人工规则及先前恢复的测试资源资格保持。
- 三次完整首页导航响应均HTTP200、同构建/generation12、未隐藏、各30张卡片，SJC节点。仅服务端HTML冒烟检查，没有复测性能、交互或全球传播。本次没有触发全站重建、迁移、新资源或修改WAF/AI配额。
- 源码同步 HOME_FEATURED_JOBS_ENABLED=1，避免后续正常 Admin 部署恢复为0导致公开测试中断。源码配置经检查，待本节点PR合并后进入正常部署；线上设置已经生效，不为这一行配置额外触发发布。

独立工作树 home-featured-public-test/tgbox，分支 codex/home-featured-public-test，依赖#202/bc02f13。回退仍使用后台关闭、保存并发布禁用包；需要停止调度时另将JOBS改0，不能仅保存关闭而不发布。该回退说明不是本次自动关停安排。

[开关、D1及完整HTTP脱敏证据](evidence/public-test-20261219.json)。必要验证限于这些实际读回、Wrangler JSONC/Biome、文档链接及diff，不重跑已通过整套源码测试。实机报告由用户逐步补充。
