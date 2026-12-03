# 内容失效反馈状态

核验日期：2026-12-02（Asia/Shanghai）。

- 工作树：C:/Users/123/tgbox-entry-report-ui；分支 codex/entry-report-ui。
- 基线：节点2文档头7562753，依赖 #111 → #112 → #113；origin/main核验e281b1a。节点3独立草稿 [PR #114](https://github.com/forfreek/tgbox/pull/114)，base=codex/entry-report-api。
- 节点0—2已交付；节点3已完成三语详情入口、Mini App列表/搜索小旗、共用原生弹层、原因/说明、按需验证码、错误/成功/重试与规则切换、模拟BackButton关闭。详细说明和截图见 [UI](UI.md)。节点4—6未开始。
- 新增可选reportEntryId静态契约及Pagefind meta，不泄露内部id/categoryId；旧快照缺ID不猜测。提交expectedUsername，经预检及原子写入绑定，防止旧快照ID指向别的条目。
- 最终Edge/Playwright端到端15/15通过（含client:report冷启动首次点击），fixture构建、页面身份、正常流程运行时、无框架覆盖层和截图已检查；Browser插件不存在，原Chromium缺revision，改用已有Edge，无安装依赖。
- 本地代码：客户端3、API31、core反馈17、snapshot56项通过；19个修改代码文件Biome通过，lint通过（3条既有警告）。全仓类型11/11通过（串行）；首轮Linux CI46875972113因旧构建契约仅允许搜索岛失败；已改按交互加载并保留首屏模块/体积门槛，更新精确岛数量及延迟加载断言，修复实现头a290ef5的 [Linux CI46877659792 attempt2](https://github.com/forfreek/tgbox/actions/runs/46877659792/attempts/2) 全部通过，含全仓测试与脚本检查；attempt1既有快照支付方式测试5秒超时，未改超时/CI配置，按原配置复跑成功。随后只文档提交的头检查另核验；不宣称本地全仓check通过（既有CRLF条件，未批量改写）。
- 开发期类型/测试环境问题与英文320px顶部操作组溢出修复见UI报告；最终E2E复跑通过。并未用截图替代代码测试。
- 生产仍默认关闭；没有后台开关界面（节点4），没有真实Turnstile/Telegram真机/软键盘或生产域名CSP验收，模拟SDK与脚本不能当真机通过。
- 未合并、生产迁移、配置资源/Secret、部署或发送真实通知。节点3未新增migration；发布时仍需核对0029/0030及重建快照/索引。
- 原入口用户修改保持，只追加恢复索引；前置工作树保留各自历史边界。

## 下一步

节点3独立PR、源码审查、Edge15项及Linux全仓CI开发验收已完成；等待指示，再进入节点4后台开关/反馈列表及管理员处理闭环。性能、清理调度与生产发布仍按节点5/6授权执行。

恢复先读本文件；步骤 [PLAN](PLAN.md)，决策 [MEMORY](MEMORY.md)，当前UI/QA [UI](UI.md)，API [API](API.md)，数据 [DATA](DATA.md)，历史容量 [CAPACITY](CAPACITY.md)。
