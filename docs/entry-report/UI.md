# 节点 3：详情页、移动端与 Mini App 表单

核验日期：2026-12-02（Asia/Shanghai）。工作树 `C:/Users/123/tgbox-entry-report-ui`，分支 `codex/entry-report-ui`，依赖节点 2 PR #113。仅开发与离线验收，生产开关、资源和部署保持。

## 用户可见变化

- 三语详情卡片底部：左侧仍为“在 App 中打开 / 网页版 t.me”，右侧新增柔和警示色小旗及“报告失效”。窄屏允许换行；顶部直达/分享/复制/二维码保持，仅补 flex-wrap 修复原有英文 320px 操作组溢出。
- Mini App 列表和 Pagefind 搜索结果增加同样的小旗图标，复用 Button 和设计 token，仅 BrowseScreen 挂载当前选中条目的一份表单。模拟 Telegram BackButton 可关闭弹层，保持当前浏览/搜索页面。
- 网站和 Mini App 共用 ReportDialog，使用原生 dialog.showModal 管理 top layer、背景 inert、Esc/焦点恢复，不另造手写焦点陷阱；复用既有按钮、圆角/字体/色彩/边框/阴影。弹层有可访问名称、描述、关闭和取消，原因是原生必填 radio，说明选填、最多500字符、以纯文本处理。
- 简中/繁中/英文表单文案齐全；Mini App 继续现有简中/英文路由，没有擅自添加新的 Mini App 语言路由。320px 紧凑验证码及纵向滚动，桌面浅色、移动深色截图已检查。
- 普通浏览/表单输入不请求新 API，不加载 Turnstile。打开弹层后读取 no-store 配置，网站初始化签名会话，Mini App 有 launch data 时走认证接口；公开浏览 Mini App 没有 launch data 时使用网站会话，不伪造 Telegram 身份。对外仍按节点2规则验证来源及身份。
- 功能关闭：入口点击后说明暂未开放，提交禁用，可重试/通过机器人获取帮助。验证码关闭：无脚本/无 widget，仍执行服务端身份与限额。验证码开启：仅此时按需加载官方 script、显式渲染 action=entry_report，窄屏 compact，主题和语言匹配打开时的页面。
- 成功后移除提交表单、防止再次发送。网络/限额/验证/配置变更不清空原因和说明；未改变草稿重试沿用 requestId，改稿生成新 ID。服务端规则变化重新读取配置，等待新验证，不自动重发报告。错误/过期/超时 token 清空并可刷新；10秒客户端请求/脚本等待上限，不永久停在加载中。
- 机器人帮助是外部链接，不发送消息、不直接写入报告、不能绕过验证码。原生 dialog 不可用时提供可见帮助回退；服务端权限和配额不依赖前端。

## 静态目标契约与必要后端衔接

- 原 EntryView 刻意剥离内部 id/categoryId，不能假设详情和搜索已有 D1 ID。新增可选 allowlist 字段 `reportEntryId`，snapshot 从真实 D1 行导出；内部通用 id/categoryId 仍不出现在 EntryView。开发 fixture ID 仅用于本地/离线测试，不冒充生产数据。
- app-browse JSON 将 reportEntryId 映射为可选 id；详情 Pagefind meta 明确 entryId；Mini App 搜索读取该 meta。旧快照/旧索引缺 ID 时提示打开详情并提供机器人帮助，不猜测数字或按列表位置提交。正常页面展示保持兼容，正式发布需重新生成快照、页面及索引。
- 提交增加可选 expectedUsername（新 UI 始终发送）；API 预检、最终 INSERT SELECT、幂等重试均检查该绑定，避免过期静态页中的整数 ID 被改名/复用后误报另一个资源。仍不是权限凭证；旧内部调用不传时保留兼容。未增加 migration 或资源。
- ID只用于报告目标，不带管理员、收录审批或资源修改能力；仅 approved 资源接受反馈，报告不会自动下架、巡检、通知、推理或触发构建。

## QA 环境与结果

Browser 插件/对应技能不存在，按前端测试技能使用项目 Playwright。所需 Chromium revision 本机未安装，首轮未启动浏览器；随后使用已安装 Microsoft Edge（TGBOX_E2E_BROWSER_CHANNEL=msedge），没有安装浏览器依赖。

目标链路：构建后的三语详情页/静态 Mini App → 报告入口 → 原因、说明、可选人机验证 → 模拟 API 成功/失败/规则变化 → 保留草稿或显示成功。

页面使用 `http://127.0.0.1:4329` fixture 构建与静态服务器，API和验证码脚本为离线 mock。桌面1280×900、移动320×740与Mini App375×812，默认中英文、繁中文案逐一验证。原页面浏览器语言自动跳转是既有行为，测试固定 locale 偏好，不修改业务语言选择逻辑。

| 检查 | 结果/证据 |
| --- | --- |
| 页面身份 | 详情路由及开发者日报标题，Mini App浏览页和搜索结果 |
| 非空内容 | 条目/原因/说明/操作均存在，旧数据明确回退 |
| 框架报错层 | 未出现 Astro 错误覆盖层 |
| 控制台/运行时 | 正常桌面及三语移动流程无 pageerror；外部请求按既有离线规则阻断，故障用例主动模拟失败，不当作生产错误 |
| 视觉 | 已查看下方三个截图，桌面入口对齐底部链接行、表单一致圆角/色彩，移动无横向溢出、长表单提交可滚动到达 |
| 交互 | 15项 E2E 最终复跑全部通过（含冷启动点击），含 Esc恢复焦点、必填校验、幂等重试、验证码开关/过期/失败、三语、Mini App签名头/搜索/BackButton、旧ID回退 |

代码验证：客户端3项、API31项、core反馈17项、snapshot全量56项通过，修改代码19文件Biome和lint通过（lint有3条既有警告）；全仓类型检查、Linux CI最终状态见 STATE。E2E不是生产API验证，不能替代这些代码测试。

开发期曾修正 EntryView缺ID、loader类型及E2E参数元组类型。浏览器首轮发现语言自动跳转和测试脚本在隔离frame访问storage错误，已限定测试偏好/保护storage；原生dialog Tab到浏览器工具栏是正常行为，检查背景控件不获焦而非添加手工陷阱。英文320px原有顶部操作组溢出已最小修复，最终15项复跑通过。

主要命令：`pnpm --filter @tgbox/web exec playwright test entry-report.spec.ts --workers=1`（设置Edge channel和artifact目录），`pnpm --filter @tgbox/web exec vitest run src/lib/report-client.test.ts`，`pnpm --filter @tgbox/web exec vitest run --config vitest.analytics.config.ts test/entry-report.integration.ts`，`pnpm --filter @tgbox/core exec vitest run test/entry-reports.test.ts`，`pnpm --filter @tgbox/snapshot test -- --no-file-parallelism`。源测试为 `apps/web/e2e/entry-report.spec.ts`，截图在本专题 evidence。

## 未验证与下一步

- 未做 Telegram iOS/Android/Desktop 真机验证、真实 Turnstile 通过/真实网络/CSP/生产域名验收。验证码截图是本地 stub（Complete verification），不伪装为供应商真实挑战或真实审批。
- 真实手机软键盘、屏幕阅读器人工点验、打开过程中 Telegram 主题变化后的验证码重绘尚未专门验证；主题按弹层/widget打开时取值，不承诺动态主题切换。
- 没有新增生产资源、Secret、migration或部署；功能/验证码仍默认关闭，后台开关界面仍待节点4，清理调度/容量/发布仍为节点5/6。
- 回滚本节点：回退页面、客户端和snapshot改动，节点2后端可以保持；public reportEntryId为可选，旧快照不报错。没有破坏性数据库回滚。各PR仍按依赖顺序合并。

## 本地 fixture 截图

![桌面卡片底部入口](evidence/desktop-entry.png)
![桌面反馈表单](evidence/desktop-form.png)
![移动深色反馈表单，验证码为离线stub](evidence/mobile-form.png)

## 首轮 CI 后的加载策略修补

2026-12-02 CI46875972113的Web构建性能测试拒绝第二个React岛。反馈岛现改用client:report：只有悬停、聚焦或点击入口才加载React；滚动到入口不加载。冷点击写入pending标记，hydrate后打开表单；脚本加载失败提供静态机器人帮助链接，不旁路写入。构建测试明确两个允许岛及各自交互指令，仍保留首屏仅motion/sticky两个模块和原6KB/1KB gzip预算。修复后14项Edge及Web类型通过；新增冷启动测试及最终CI以STATE为准。此修补没有改变后端配额、资源或生产开关。

2026-12-02 最终：Edge15/15通过，Mini App末次签名读取路径定向2项通过；英文320px弹层回放控制台error/warn为空。实现头a290ef5的Linux全仓CI46877659792 attempt2通过：https://github.com/forfreek/tgbox/actions/runs/46877659792/attempts/2 。attempt1未修改的快照支付方式测试5000ms超时，保持配置复跑成功；保留两轮失败与修复记录，不把重试写成首次即通过。随后只同步文档。
