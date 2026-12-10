# 首页精选循环与交互

核验日期：2026-12-10；节点 5，依赖节点 4 / PR #172。只消费服务端已有卡片和公开参数，不改变推荐发布链或生产开关。

## 实现边界

- `HomeFeatured.astro` 保留隐藏空容器，构建打包一个原生 TypeScript 客户端模块；`home-featured.ts` 的 HTMLRewriter 模板输出真实卡片、两个 viewport/belt/list 和本地化暂停按钮。无客户端推荐请求、数据替换或二次渲染卡片。
- 无脚本时原始列表是普通横向滚动区域，按钮隐藏。JS 只增强已有 DOM；减少动态效果时取消动画、移除循环副本，恢复同一原始列表的原生横向浏览，暂停按钮隐藏。始终保留可访问的服务端链接。
- 每行一个原生 Web Animations API transform 动画，线性匀速、相反方向；没有逐帧 DOM 查询、rAF 循环或第二套动画驱动。布局/媒体变化时才测量周期宽度并重建动画，保留周期相位。
- 每组列表包含尾部 gap，副本重复完整一组；按 viewport 实测宽度补足数量，资源不足时也覆盖宽屏。副本设置 aria-hidden、链接 tabindex=-1 并移除 ID，原始列表保持语义和键盘顺序。副本仍可被指针点击导航，不用 inert 禁止其链接。
- 附件明确要求连续双行及动画副本；因此采用连续跑马灯，不套用有限分页轮播的 marker/prev/next/aria-live。没有额外关键词列表或爬虫差异。应用 Modern Web Guidance 的 transform、减少动态效果、明确暂停、原生静态回退、语义及焦点规则。
- 原始头像固定尺寸，在开始对应行动画前等待加载/解码完成；副本使用相同已加载 URL。没有动画请求循环；浏览器实验网络断言使用无头像的隔离推荐数据，不能把它当作真实用户网络或缓存测量。

## 交互与清理

- 鼠标悬停只暂停当前行，离开即恢复；键盘聚焦暂停并将原始链接移入可视范围。普通指针产生的焦点不永久阻塞拖动后的恢复。
- 顶部按钮手动暂停/继续两行，文案由既有三语 i18n 提供；变化的动作文案不同时使用 aria-pressed。手动状态独立于悬停、焦点、触摸、可见性和恢复计时，页面生命周期重建也保留此选择。
- Pointer Events 先以 8px 阈值区分横向/纵向；横向确认后才 capture、阻止默认并更新动画位置，跨周期取模。touch-action 保留 pan-y 和 pinch-zoom，纵向滚动交还浏览器。拖动后的 pointer click 被抑制，键盘激活不受影响。
- pointerup、pointercancel、lostpointercapture、窗口失焦及尺寸变化结束当前手势，默认 2 秒后从当前相位恢复；人工暂停、键盘焦点、后台或离屏仍优先阻止恢复。
- IntersectionObserver 管理离屏暂停，visibilitychange 管理后台暂停并重新检查有效期。定时器按原始 validUntil 最迟每分钟唤醒，精确到期时隐藏；恢复可见/pageshow 也复核。不联网续期，不改有效期。
- 到期隐藏、直接移除容器、Astro before-swap 和 pagehide 取消动画、释放 capture、清除计时器、abort 事件、断开 Resize/Intersection/Mutation observers 并删除副本。冻结/离线浏览器不承诺立即执行脚本。
- 没有新增依赖、Worker、KV Namespace 或访客 D1；KV 读取和 HTMLRewriter 路由边界沿用节点 4。

## 本地验证方式

- `playwright.home-featured.config.ts` / `e2e/home-featured-setup.ts`：实际 Astro 构建、自定义 Web Worker、Static Assets、原生 HTMLRewriter、本地 KV。生成临时配置仅绑定全零测试 KV/ASSETS，`wrangler --local`，没有 D1/AI/R2 或生产资源绑定。
- 测试数据固定 30 项、三语真实已构建详情页及相同 build ID；两张卡片的专用测试只裁剪本地响应 HTML 作为几何输入，没有生产测试接口或客户端推荐 API。
- 命令：Windows 使用已有 Edge，`$env:TGBOX_E2E_BROWSER_CHANNEL='msedge'; pnpm --filter @tgbox/web exec playwright test --config playwright.home-featured.config.ts`。截图输出系统临时目录 `tgbox-home-featured-qa`，不提交产物。
- Browser plugin not available：会话没有列出 Browser 插件及其 skill，按前端测试技能使用现有 Playwright。Playwright 对应 Chromium 缓存缺失，使用系统已有 Edge，没有下载浏览器或添加依赖。
- 覆盖三语首页与详情链接、七种宽度 320/375/390/768/1024/1440/1920px、明暗主题、两行反向、跨边界/模拟第 1000 周期、暂停、键盘、副本、拖动恢复、中断、旋转宽度变化、减少动态效果、可见性/过期、生命周期及清理、无 JS 和稀疏列表。
- 本地 CDP 触摸事件覆盖横向拖动和原生纵向页面滚动；这是 Edge/Chromium 触摸模拟，不能替代真实 iOS/Android。后台 document.hidden 和页面生命周期事件也有模拟，不声称完成真实 BFCache/后台设备验收。
- 现有 GTM 和 AdSense 外链在离线测试中按项目策略阻断，控制台仅允许这两个明确来源的网络失败；应用脚本错误仍使测试失败。网络稳定后观察窗口断言没有新增请求，不作为生产 LCP/INP/CPU/费用结论。

最终 Edge `158.0.4370.61` 的 21 项浏览器测试通过；默认静态 e2e 列表仍为 80 项，不混入需要 Worker/KV 的新用例。本次精选客户端编译文件 5633 bytes，本地 gzip 2252 bytes；这只是打包体积，不代表线上传输编码或性能指标。

最终常规回归 Web 529、分析 workerd 39（原有容量 1 项按开关跳过）、精选原生 workerd 26 全部通过；连同 Edge 专项共 615 项通过/1 项跳过。Web 类型 0 errors/0 warnings/2 hints、scripts 类型、9 个变更文件 Biome 与专题链接/差异检查通过。未执行默认静态 e2e 的全部 80 项，不将列表核对当作执行成功。

| 检查 | 证据与结果 |
| --- | --- |
| 页面身份及非空 | 三语首页 heading、30 个原始链接、实际语言详情 URL/h1 通过 |
| 错误覆盖层与控制台 | 截图无框架错误层；pageerror 和应用 console error 为空，仅允许上述两个既有外链离线失败 |
| 截图与布局 | 七宽 × 明暗共 14 张区域截图；容器边界、卡片尺寸和隐藏前后溢出基线通过 |
| 交互 | hover/键盘/手动、拖动延迟、pointercancel、原生横/纵触摸模拟、减少动态效果、resize 相位通过 |
| 安全期限与生命周期 | 过期隐藏、可见性、模拟 pagehide/pageshow 保留手动暂停、移除后旧动画 idle/副本清理通过 |
| 静态回退与稀疏数据 | 无 JavaScript 仍有三语真实链接可浏览；两张卡片的宽屏铺满通过 |

截图位于系统临时目录的 `tgbox-home-featured-qa/home-featured-layout-themes-and-wrap-coverage-at-<width>px/<width>-<theme>.png`；已人工查看桌面浅色与手机宽度深色等代表截图，自动几何断言覆盖全部七宽。

## 已知限制与下一步

- 768px 下现有 header 右侧控件超出约 2px；独立诊断在隐藏精选后仍得 scrollWidth=770、innerWidth=768。精选容器及轨道未扩大页面宽度，测试同时比较隐藏前后的基线。遵守节点 4 的首页其他内容边界，没有修改页头，也不声称所有既有页面布局问题已修复。
- 本地指标/总测试结果与草稿 PR 以 STATE 为准。尚未实测真实 iOS Safari/Android Chrome、Firefox/Safari，也没有长时间真实设备帧率或生产 TTFB/LCP/CLS/INP、Workers CPU、KV 消耗结论。
- 后台管理继续节点 6；真实静态详情清单、成功部署回执/回滚、端到端性能及费用验收留节点 7。当前生产执行开关仍关闭，未迁移、写生产 KV、合并或部署。
