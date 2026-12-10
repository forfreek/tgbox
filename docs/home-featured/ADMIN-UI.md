# 首页精选后台：6b 页面、预览与发布

核验日期：2026-12-10。工作树 `C:/Users/123/.codex/worktrees/home-featured-admin-ui/tgbox`，分支 `codex/home-featured-admin-ui`，基线节点 6a / #174 `596feaf`。用户确认上游 CI 通过，本节点不等待或轮询 CI。交付链接及最终测试数见 [STATE](STATE.md)。

## 页面与原有风格

入口 `/home-featured`，沿用原 Admin 的 PageHeader、导航与移动端更多菜单、Coss Card/Tabs/Field/Input/Table/Badge/Avatar、已有 SwitchRow/OptionSelect 和全局 toast。没有新组件库、第三方依赖或全局样式改造。虽然仓库 components.json 保留 radix 元数据，实际 Coss 组件使用 Base UI；按现有源码接口接入，未重新安装组件。参考 [Coss Tabs](https://coss.com/ui/docs/components/tabs)、[Card](https://coss.com/ui/docs/components/card)、[Field](https://coss.com/ui/docs/components/field)。

- 展示设置：完整配置、配额、两端双行速度和恢复延迟。恢复默认值只改草稿；保存只更新 D1，不发布或触发构建。共享 Zod 校验在提交/预览时触发，字段关联标签与错误状态，状态文本可聚焦并播报。应用 Modern Web Guidance 的交互后表单校验建议。
- 资源管理：字面名称/username 搜索、三语人工/禁止规则、删除/恢复与有界分页。未保存展示草稿时仍可搜索，规则写入暂停；查询未完成时禁用对应操作，避免用旧页结果修改。修正 6a 搜索 SQL：entries 通过 category_id JOIN categories，分类取 slug；真实本地 D1 用例覆盖，非仅 mock SQL。
- 预览与发布：三语、桌面/移动、局部明暗主题，双行原生横向浏览与真实公开详情链接；显示合格候选、人工超额、补位及推荐来源。这里是明确标注的静态布局预览；不复制首页动画引擎，动画仍按节点 5 / 7 验收。设备预览不等于真实手机验收。
- 最近确认结果与草稿预览分别标明；改动草稿后显示预览过时提示。配置 revision、生成/最后确认版本、生成/权威检查/确认写入/下次轮换时间分别展示，时间固定北京时间。KV 写入确认始终提示等待各地传播。

源码入口：`apps/admin/src/features/home-featured/page.tsx` / `form.ts`、`apps/admin/src/routes/home-featured.tsx`、`apps/admin/src/functions/home-featured.ts`、`apps/admin/src/server/home-featured-operations.ts`。

## 权限、预览与发布边界

预览/发布复用现有 adminMiddleware、no-store 及严格同源 POST；请求不得指定 actor。预览只读 D1 权威快照，复用 core 的候选解码与选择器，复用公开包安全校验；不获取租约、不保存草稿或周期、不写 KV、不触发构建。预览采用独立确定性种子，正式轮换成员可能不同，页面直接说明。

重算并发布保留当前有效周期，立即轮换并发布建立新周期，均复用现有发布器与运行开关。客户端 pending/ref 锁和确认栏防连击，服务端 expectedRevision + expectedGeneration 与租约在 D1 CAS 竞争；重复或旧页面请求不能再获取一代。手动租约获取与 `home_featured.publish` 审计在同一 batch，审计失败整体回滚。该审计表示已接受发布请求，不是 KV 成功记录；成功以 fenced 确认状态为准。Cron 不携带手动 generation/actor 门禁，保留原调用方式。

页面只在无未保存草稿且运行开关允许时开放发布；后端仍独立验证运行开关，不能靠浏览器绕过。保存冲突保留本地草稿和明确提示，不静默覆盖。模块禁用仍须发布关闭包；运行开关 0 时不会为了关闭 UI 而暗中启用任务。

## 私有来源记录与迁移

新增加法迁移 `0037_home_featured_sources.sql`，仅给现有 control 表增加 nullable JSON `published_sources_json`。来源按资源 ID、username、kind、locale 绑定，和最后确认公开包在同一次 fenced 提交中记录。Admin 校验 generation、deploymentId 与完整卡片键集合，旧数据/不匹配/损坏元数据统一显示“历史来源未记录”。后续规则变化不会篡改已发布来源。

公开 schema、selection_json、published_json 和 KV 内容不增加私有字段，也不根据当前人工规则猜历史来源。旧程序可忽略新列；旧 publisher 写入新代后遗留来源代数不匹配，会安全降级为未知。保留 nullable 列即可回退代码，不执行破坏性删列。新发布器在 KV 写入前检查 0037 已存在，缺迁移会 authority 阶段失败。上线顺序应为备份与迁移 0035–0037 → 新代码 → 真实部署清单/回执 → 验证 → 按授权开启；本次只对隔离本地库迁移。

## 实际构建启动问题与修正

Vite dev 可用及 build 命令成功仍不足以证明 Worker 可启动。真实构建的 wrangler.json/index.js 在原生 workerd 中初次启动出现 `TypeError: ZodLiteral is not a constructor`。产物存在双向 SSR chunk 引用，其中 schema 初始化先于共享 Zod 构造器初始化。

仅为 Admin 的 `ssr` build 配置 Rolldown `output.strictExecutionOrder: true`，保留模块执行顺序；没有更换 Zod/Vite 或修改客户端/Web 构建配置。参考 [Rolldown 输出选项](https://rolldown.rs/reference/Interface.OutputOptions)。修正后重新构建，再以该真实构建的 index.js、静态资产及 server-function manifest 启动原生 workerd，页面/实际 RPC/开关/未认证检查通过。测试使用删除云绑定的临时本地 Wrangler 配置，源配置开关保持 0，没有启动远程 AI 代理。

## 本地验证与证据

完整命令与最终计数见 STATE。可复用自动测试：Admin `form.test.ts` / `home-featured-operations.test.ts`，core `test/home-featured-publication.test.ts`，db `src/home-featured.test.ts`，scripts 两个 home-featured migration 测试。覆盖只读预览、共享安全规则、真实 SQL、人工来源固化与旧数据降级、缺迁移写前拒绝、并发代数门禁/原子审计及旧库兼容。

浏览器使用现有 Web 包 Playwright 与系统 Edge 158.0.4370.61；本次未提供 Browser 插件，因此采用仓库已有工具，不安装新 npm 依赖或浏览器。启动实际 Admin 构建的原生 workerd，127.0.0.1:8789，隔离 .data/wrangler、本地 QA 条目和三语部署清单；正向操作使用原有 localhost dev auth。检查分组：

1. 原风格桌面入口、非空、无横向溢出。
2. 配额错误在 RPC 前显示，aria-invalid 正确。
3. 恢复默认/未保存草稿预览不改变配置或 generation，草稿阻止发布。
4. 三语实际详情 href、移动布局和局部暗色。
5. 保存只更新配置，不发布。
6. 真实 SQL 搜索与指定语言人工规则。
7. 预览人工来源正确且不发布。
8. 禁止、恢复与移除规则。
9. 本地实际 KV 发布、审计、重复 POST 不增加 generation、缺失/跨源 Origin 403、GET no-store。
10. 两浏览器页面保存冲突保留草稿。
11. 移动页、原 Tabs 键盘手动激活（方向键后 Space）。
12. 320/375/390/768/1024/1440/1920px × 两种 Admin 主题无页面横向溢出；无应用 console/page errors。

另外两组：运行开关 0 时 UI 禁用发布，直接重放 RPC 返回 disabled；关闭 dev auth 后真实 GET/POST 均 401。修正 SSR 构建后，原有 `/settings` 与 `/entries` 实际浏览器加载均 200、标题正确、无 page errors。真实 Access/Telegram 成功登录链没有凭证，未验证；不能把本地认证旁路当作生产认证验收。

临时测试脚本和日志在 `C:/Users/123/AppData/Local/Temp/featured-admin-{qa,gates}.mjs`、`featured-admin-native.log`；截图在同目录 `featured-admin-qa/desktop-settings.png`、`desktop-preview.png`、`mobile-settings.png`、`mobile-preview.png`、`runtime-off.png`。截图及编译产物不提交。临时 RPC 捕获只用于本地参数重放，不作为公开 API。

未完成事项：真实 iOS/Android、Access/Telegram 成功登录、生产清单/部署回执和回滚演练、实际 TTFB/LCP/CLS/INP/Workers CPU/KV 费用。沿用节点 7 门槛；本节点不是生产或性能验收。Admin 与 Web 的媒体 origin 配置应在节点 7 对齐核验，本次不改生产变量。无生产迁移、远端 KV 写入、资源修改、开关启用、合并或部署。
