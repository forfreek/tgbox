# 内容失效反馈发布操作单（待单独授权）

2026-12-03 09:34最新：用户明确“执行”后关闭态生产发布已完成，实际结果与未完成开启门槛见[RELEASE-DISABLED](RELEASE-DISABLED.md)。以下保留原操作单；不再将已完成备份/迁移/部署描述为当前未执行。反馈/验证码仍关闭，真实启用及测试通知未授权。

2026-12-03 09:14准备进展：主库完整备份及本地恢复已完成（#121），真实备份副本上的0029—0033演练通过，见[MIGRATION-REHEARSAL](MIGRATION-REHEARSAL.md)。这些仅解除本地备份/迁移兼容性准备项；实际迁移前须刷新书签/备份，真实D1耗时、CPU、持续负载、widget/CSP、Telegram三端与消息仍未验收，生产发布授权边界不变。

2026-12-03编制。本文件不是生产执行授权；未合并、迁移、创建widget、设置Secret、部署或发真实消息。当前仍有未完成门槛，不标记可直接开启。

## 发布前确认

1. 复核#111→#112→#113→#114→#115→节点5草稿的实际状态与顺序，核对最终SHA和Linux CI；不得部署未包含依赖的main快照。
2. 核对实际Web/Bot/Admin Worker、共同D1绑定及当前迁移编号，先导出备份并记录恢复方式和保留位置，避免日志暴露凭据。0029报告与subject、0030请求/proof、0031事件/审计/通知、0032通知时间索引、0033汇总及触发器按顺序执行。0031/0033回填可能随已有数据增长，先用规模相当夹具验证维护窗口，不能直接套本地空库耗时。
3. 明确功能初始关闭、验证码初始选择、独立配额和允许来源。配置不自动扩额。核对PERFORMANCE中的清理吞吐约束，模拟持续峰值与忙碌cron并确认无积压；超过已测规模时继续隔离验收。
4. Web和Admin配置相同的REPORT_IDENTITY_SECRET、REPORT_SESSION_SECRET（至少32字符且不同），Turnstile启用时配置相同REPORT_TURNSTILE_SECRET；BOT_TOKEN复用既有身份校验与通知。Bot不需新增反馈Secret。不要删除entry_report_secret_binding绕过漂移检查；轮换需另拟保留配额的方案。
5. 创建/核对Turnstile widget允许的真实网站及Mini App主机名，公开sitekey与Secret配对；精确HTTPS origins不带路径或末尾斜线。Siteverify action必须entry_report且hostname匹配。不要把搜索widget配置直接当反馈确认值。
6. 检查真实响应CSP：[官方要求](https://developers.cloudflare.com/turnstile/reference/content-security-policy/)允许challenges.cloudflare.com的script-src/frame-src；预清除时还需connect-src self。保持项目既有CSP保护；不要通过删除CSP解决widget加载。核对代理、WAF、Telegram WebView、Cookie、SameSite及域名切换行为。

## 关闭态部署与验收

**自动化约束（2026-12-03审查）**：main代码push会自动构建并部署Web，合并代码PR本身有生产影响。下面“Bot/Admin先于Web”的理想顺序不能无条件保证；实际协调顺序及未放行项以[PREFLIGHT](PREFLIGHT.md)为准。不得未经授权合并来“只整理代码”，不得误用仅针对ANALYTICS_DB的迁移工作流执行主库反馈迁移。

- 获授权后先核对/保存当前配置与版本，再保持entry_report.enabled=false应用迁移。旧Web写入会经触发器创建事件/汇总；后台通知消费者需0031/0033后才能上线。先部署兼容Bot/Admin，再部署Web/API与含reportEntryId的静态快照和Pagefind索引，核对旧快照帮助回退。
- 全关闭时验证配置no-store、页面静态分发、后台无权访问401、写跨源403，查看D1/Worker错误日志且不泄漏token/IP/身份哈希。
- 使用获授权的隔离测试条目和管理员接收通道进行真实冒烟：提交一次→后台累计→通知→处理→审计；重复请求不增计数，普通用户/转发/过期按钮被拒，条目发布状态不变。真实发送必须另含明确授权，不能为验收自动向所有管理员广播。
- 分别在Telegram iOS/Android/Desktop与外部浏览器验证captcha成功/过期/不可达、软键盘、BackButton、Cookie/身份变化，记录客户端版本及时间。模拟测试不能替代这些门槛。
- 明确配额后才获授权开启反馈/验证码。记录受控样本CPU P50/P95/P99、响应端到端分位、429与5xx、验证调用/失败率、通知量、D1读取/写入、cron预算与各保留表积压；与开启前相同流量窗口比较，区分静态请求与API请求。任何配额触限按原规则处理，不扩额完成验收。

## 回滚

优先关闭反馈功能并读回，等待在途操作排空；仅关闭验证码不能停止反馈。保留报告、汇总、通知屏障、审计和密钥绑定。必要时回退兼容版本并暂停新通知调度，不能删除通知表强行重发。迁移保持向后兼容，不执行破坏性降库；数据恢复仅按事先确认的备份方案且单独授权。恢复后先验证计数、幂等、配额和通知屏障，再决定是否重新开启。

## 放行状态

未放行：生产CPU/网络/实际负载、持续峰值清理能力、真实widget/CSP和三端真机、真实管理员消息、实际备份与迁移窗口尚未验证。下一步先由用户决定是否授权受控预发布验证；不能把“下一步”自动解释成全部生产资源/额度变更授权。
