# 与main的隔离集成验证

2026-12-03，工作树C:/Users/123/tgbox-entry-report-integration，分支codex/entry-report-integration。基线#119文档头b746447，在此独立分支本地合入origin/main=7504dda，合并提交69a9ef8。没有更新main或前置分支，没有合并GitHub PR，没有生产操作。

## 组合范围与审查

- main已有Adsterra Social Bar/TinyAdz移除及对应页面/构建断言被保留；反馈分支已有ReportEntry按交互加载、SearchDialog以及首屏模块约束被保留，不恢复已删除广告。
- 自动合并涉及DetailPage.astro、build.test.ts和INDEX，无手工丢弃任一边内容。合并提交的两个父节点是b746447和7504dda；origin/main后续若变化，结论需重新核验。
- 本PR基于#119，所以差异会包含main已经发布的广告删除及其文档；这些来自main，非新增广告业务范围。依赖顺序仍保留#111—#119边界，不通过覆盖旧工作树完成集成。
- 迁移0029—0033、反馈默认关闭/身份/配额/原子审计/通知屏障不变；CI并行度修补保留。没有修改自动部署触发器或任何实际Secret/数据库/额度。

## 验证计划与结果口径

1. frozen-lockfile安装、全仓串行类型与测试，Linux完整CI；Windows全仓check既有换行差异按实际记录，不批量重排无关文件。
2. Web构建契约确认被移除广告不出现、反馈/搜索两岛仍按交互加载，静态分发与API边界保持。Admin本地生产构建。
3. 使用项目反馈Playwright夹具，在loopback、模拟供应商/Telegram下检查用户提交/规则开关/窄屏；Browser插件缺失，使用已安装Edge，不访问生产或安装新浏览器。
4. 每个结果绑定集成SHA；前置6135b44 CI不代替本分支验证。失败保留日志、修补再测，不通过改断言/跳过来放行。

当前具体运行结果见STATE，尚未据本文件作生产放行。真实CPU、互联网延迟、三端真机、CSP/widget、持续清理与通知积压、生产备份和迁移窗口仍留RELEASE/PREFLIGHT门槛。

最终本地验证（实现及测试修补b19c879）：非Web的10包全部成功、0缓存命中，hant6/Admin142/Bot196/Telegram96/db115/snapshot56/shared205/AI107/search-analytics87/core187项通过；搜索分析4项原有opt-in基准跳过。命令为Windows原生`pnpm.cmd exec turbo run test --concurrency=1 --filter=!@tgbox/web -- --no-file-parallelism`，约8分3秒。Web的369项原先成功与修补后构建90项共同覆盖本次Web套件，另analytics/API39通过/1原有跳过。前一条全仓命令失败历史保留，不写成同一次全仓命令通过。

类型11/11、Admin本地生产构建、反馈E2E15、脚本类型与21项测试、lint（3条既有警告）、修改文件Biome/diff检查均通过。Windows未执行成功的全仓format/check不冒称通过，不批量格式化无关CRLF文件。Linux CI仍须单独核验集成SHA，#120尚无run时不作成功结论。

## 已实际验证的集成结果

- 全仓类型11/11成功；Admin本地生产构建成功（TGBOX_LOCAL_ONLY=1，未部署）。部分未变化的依赖检查命中共享工作树缓存，其余在本工作树执行。
- 首轮Web测试458通过/1超时：全站内部链接逐页遍历对公共导航反复existsSync，Windows超过原5000ms。修补b19c879仅在本次不可变构建检查内缓存同目标存在性，保持全部页面/链接/缺失来源断言和原超时；修补后build.test.ts全90项通过。广告移除、反馈/搜索两岛、交互加载及首屏预算均通过该构建产物检查。
- 同轮其余Web测试369项已通过；补跑analytics配置39项通过/1项原有opt-in容量基准跳过，未新增跳过或以该跳过宣称容量通过。首轮全仓命令被中断，不将其写成成功；非Web包单独补跑的最终结果在STATE。
- 脚本tsc及21项脚本测试通过；lint通过（3条既有警告），修改测试Biome通过。
- 前置#118的Linux成功不代替此集成SHA；#120的当前检查另核验。

## 浏览器验收

Browser插件未提供，按frontend-testing-debugging使用现有Edge/项目Playwright。隔离URL=http://127.0.0.1:4329，1280×900桌面、320×740三语暗色、375×812 Mini App；SDK/Siteverify/API为fixture，其他外部网络由项目测试阻断，未实测供应商或Telegram真机。

|检查|结果|
|---|---|
|页面身份/非空渲染|开发者日报标题、条目用户名、原动作及表单可见|
|框架错误覆盖层|桌面用例无astro-dev-overlay，截图未见错误覆盖层|
|运行错误|桌面及三语窄屏用例pageerror为空；未把fixture阻断外部资源的console信息当真实供应商健康证据|
|截图|已查看桌面详情入口及英文320px暗色表单，未发现页面/弹层横向溢出；提交按钮可在面板内滚动到达|
|交互|15/15通过：冷点击、焦点/Escape、草稿与幂等重试、配置切换、验证码失败/过期、签名提交、Pagefind目标及BackButton|

命令：在apps/web设置TGBOX_E2E_BROWSER_CHANNEL=msedge、TGBOX_E2E_ARTIFACT_DIR后运行`pnpm exec playwright test e2e/entry-report.spec.ts --workers=1`。截图目录C:/Users/123/AppData/Local/Temp/tgbox-report-integration-e2e，含report-entry-desktop.png、report-desktop-light.png、report-mobile-zh.png、report-mobile-zh-hant.png、report-mobile-en.png、report-miniapp.png；未提交截图或测试缓存。真实软键盘和三端WebView仍未验证。

首轮本地全仓类型11/11和Admin构建通过；Web458通过/1项链接遍历超时导致全仓测试中止。测试已缓存同次构建内重复目标的existsSync，原5秒超时、每页链接和缺失列表断言保持；完整回归结果后续追加。

## 2026-12-03 最新Linux集成验收

#120集成提交0f0e982的Linux全仓CI47006467627全部通过：https://github.com/forfreek/tgbox/actions/runs/47006467627 。check、全仓测试、脚本类型/测试均成功，job约3分55秒。该提交包含main7504dda与反馈全链及链接检查缓存修补b19c879，不是套用前置#118的CI。重新触发PR检查事件后获得该运行；未修改运行时代码、工作流或扩大超时。随后仅同步文档，最新文档头检查另核验；一次成功不代表长期SLO。

已重新fetch确认main仍为7504dda，#117保持关闭。此前无run与首轮本地超时保留为历史；当前本地与Linux集成门槛已通过。未合并GitHub PR、生产迁移、修改资源/Secret/额度、部署或真实发送。下一步按PREFLIGHT/RELEASE准备经明确授权的关闭态发布，真实CPU/三端客户端/供应商/CSP/持续清理积压、备份与迁移窗口仍须实测。
