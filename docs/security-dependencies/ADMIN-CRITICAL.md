# 阶段2：后台 Critical 修复与发布

2026-12-03。用户确认今天只推进至阶段2上线观察；如兼容性或验收失败则停在修复PR，不推进阶段3/4。阶段2工作树C:/Users/123/tgbox-security-admin-critical，分支codex/security-admin-critical，依赖阶段1 PR #129。

## 修复边界

- TanStack Start 1.168.54→1.168.60，Router 1.170.36→1.170.41；固定配套server-core 1.169.39、client-core 1.170.34及对应TanStack插件/存储链。
- seroval 1.6.7→1.6.11。仅四条TanStack父边定向override：router-core、start-client-core、start-plugin-core、start-server-core；各父声明均允许该版本。seroval-plugins peer同样解析1.6.11，锁文件没有残余1.6.7。不使用全局seroval override，也不升级其他告警包。
- 锁文件13个旧package条目移除、15个新条目新增，全部为配套TanStack链及seroval；Router要求的react-store范围由0.11.1迁至0.11.4，并引入store0.11.3。旧Table链仍保留原store，不强行统一。
- 原锁文件保留旧seroval，`pnpm update seroval@1.6.11 --recursive --depth Infinity --no-save`未刷新传递副本；因此采用可审计、满足声明范围的父边定向override。未来升级父包时重新核验是否可移除。
- 候选官方npm发布时间均早于24小时等待期，minimumReleaseAge=1440保持。未更改认证、业务配置、工作流、数据库、资源、Secret或额度。

## 漏洞路径与修复依据

GHSA-qx66-fv34-fjm8对应Dependabot #22/#23。旧server-functions-handler把GET/JSON解码对象整体交给action；createServerFn把opts整体带入内部中间件状态，客户端result/error可影响错误响应。新handler只传data/context/method，并限制非RPC直返必须是真Response或原始值；普通response-shaped对象通过序列化输出。后台业务认证不作为排除框架漏洞的证据。

seroval的旧版负向控制实际接受对象形状的数组节点，且typed-array自有constructor可生成攻击者控制的构造器名称；新测试要求拒绝该节点、使用真实Uint8Array类型，并转义RegExp中的HTML脚本边界。测试中的长度仅4，不运行无界分配或无限迭代payload。

## 本地验证

|检查|实际结果|
|---|---|
|修复后frozen-lockfile安装|成功，未改其他依赖版本|
|认证+序列化专项|17项通过；保留正常数据往返、Access JWT/Telegram正向及拒绝控制|
|Admin完整单测|18文件145项通过，非共享缓存回放|
|Admin类型|通过|
|Admin本地生产构建|通过，TGBOX_LOCAL_ONLY=1，不建立AI远端代理|
|实际RPC脚本|23请求通过；GET/JSON POST、带/不带RPC头、result/error/context注入、未认证/伪造/非管理员拒绝、正确签名会话、405、无效输入、跨站拒绝；本地关闭态配置同值保存1次并读回一致|
|独立源码复核|未发现阻断采用补丁的问题；确认四条父边覆盖、框架输入白名单与Response边界及正常控制|

命令入口：`pnpm --filter @tgbox/admin exec vitest run src/server/serialization-security.test.ts src/server/auth.test.ts --no-file-parallelism`、`pnpm --filter @tgbox/admin test -- --no-file-parallelism`、`pnpm --filter @tgbox/admin typecheck`、`TGBOX_LOCAL_ONLY=1 pnpm --filter @tgbox/admin build`。

RPC脚本为`node apps/admin/test/server-function-security.cjs`，只允许内置loopback 8796的隔离auth fixture；先运行现有prepare-entry-report-smoke.cjs并启动对应auth Vite config。该脚本不在默认Vitest/CI范围，CI成功不替代手工运行证据。fixture只使用本地D1与假令牌，未改生产数据。

首次本地fixture迁移遇Wrangler随机端口bad port，原命令重试后成功；没有改迁移。旧框架HTTP对照在正常未认证请求即返回500，未进入攻击断言，因此不声称完整HTTP攻击已在旧站复现。完整反射路径由上游源码前后对照和修复后实际RPC回归证明；旧seroval行为另有真实运行负向控制。

## 发布门槛与回退锚点

修复PR及最新main全仓Linux CI必须通过，先合并阶段1文档PR，再按依赖合并阶段2。main锁文件变动会触发Web构建部署；Admin须单独从合并后源码生产构建并部署。Bot/AI不因本轮改动重新发布。

读回的生产基线（时间快照，发布前重查）：Admin `ff0090af-07e7-4099-992e-4e3323decd44`，deployment `38d7cc2b-4235-4ba2-809c-c2330e5cfc44`，100%；Web `c448713f-e311-4243-a524-f549cdbae2d6`，deployment `ce0b8936-ac33-405e-a8de-04bab52a2857`，100%。API版本详情均可读，保留资产/runtime/绑定快照；不把源码SHA当Worker版本ID。

Admin本地生成配置与当前生产变量、D1/KV/R2绑定/AI、兼容日期及crons一致。部署使用生成的dist/server/wrangler.json、keep-vars，沿用现有Secret，不上传本地fixture或.dev.vars。发布后逐项读回绑定/变量/Secret名称，不能仅凭deploy成功认定保持不变。

回退按ROLLBACK.md：恢复相应旧版本100%流量，绑定/数据库不回退；静态资产随版本恢复，但已打开页面的旧/新资产请求仍需验证，不能保证瞬时无版本偏差。此处不宣称真实回退已演练。线上仅做只读/无效认证检查，不使用伪造真实管理员身份或执行破坏性payload。

生产真实Access/Telegram三端浏览器登录、缓存切换与长时观察未在本地验收中证明；发布后记录可执行的HTTP/资源/版本及错误观察，保留剩余人工点验限制。

## CI、发布与观察

待修复PR与CI/发布实际完成后追加，当前不把本地通过称为生产修复。

独立草稿[PR #130](https://github.com/forfreek/tgbox/pull/130)，实现abbe0d2，依赖#129。生成config keep-vars dry-run成功；当前仍未合并/部署，等待Linux CI。

2026-12-03发布完成：#129/#130依序合并，最终main fed82e7的CI及Web发布成功，Admin从最终main重建发布82c91cf1。具体部署/配置比较/HTTP结果及尚未验证事项以[RELEASE](RELEASE.md)和最新STATE为准；本文件之前未发布文字为发布前历史快照。
