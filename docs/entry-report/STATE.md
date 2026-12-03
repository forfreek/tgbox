# 内容失效反馈状态

核验日期：2026-12-02（Asia/Shanghai）。

- 工作树：C:/Users/123/tgbox-entry-report-api；分支 codex/entry-report-api。
- 基线：节点1文档头 ad62d4b；依赖 PR #111 → #112，origin/main核验 e281b1a。节点2独立草稿 [PR #113](https://github.com/forfreek/tgbox/pull/113)，base=codex/entry-report-data。
- 节点0、1已交付；节点2已实现独立设置存取、最小配置、网站签名会话和Mini App反馈接口、请求限流、配额预检、Siteverify与token重放保护、最终设置守卫。详细契约见 [API](API.md)。节点3—6未开始。
- 默认功能关闭、验证码关闭，limits/attempts为null；没有写入生产初值。只有完整显式配置及Secret后才能开启。
- 没有页面入口或后台开关界面，后台适配器鉴权留节点4；没有绕过验证码的机器人直接反馈写入路径。
- 本地验证：新增API集成30项通过；Web旧app-api63项通过；Web集成组合38项通过/1项容量测试按既有条件跳过；core串行178项通过；db全量114项及新增0030升级专项1项通过；全仓类型11/11通过（串行），lint通过（3条既有警告），本次17个代码文件Biome通过。
- 首次本地并行回归触发workerd/测试进程内存不足；core首轮仅165项且有池错误，不计通过。停止本任务Web重型测试后串行core178项与API30项通过；完整本地Web默认测试曾中止，完整回归交Linux CI核验。开发期修正了schema导入、测试参数及类型问题，最终检查结果如上。
- 实现头9292f2b的 [Linux CI 46867558312](https://github.com/forfreek/tgbox/actions/runs/46867558312) 全部通过，含完整全仓测试及脚本检查；后续仅文档记录提交的头检查另核验。Windows全仓格式check不宣称通过（既有CRLF条件未批量改写）。当前未做真实Siteverify/Telegram真机/CSP/域名验证或生产容量压测。
- 未执行生产0029/0030 migration、资源/Secret操作、部署、合并或真实通知。
- 原入口用户源码保持；仅追加恢复索引，原分支和节点1工作树保留各自历史边界。

## 下一步

节点2已完成独立PR、源码审查及Linux CI开发验收，停在节点2；等待指示再做节点3页面/移动/Mini App表单。管理员开关界面是节点4，清理调度/性能是节点5/6，尚未自动接入。

恢复先读本文件；步骤见 [PLAN](PLAN.md)，源码决策见 [MEMORY](MEMORY.md)，接口契约/风险/回滚见 [API](API.md)，节点1历史契约见 [DATA](DATA.md)，容量历史见 [CAPACITY](CAPACITY.md)。
