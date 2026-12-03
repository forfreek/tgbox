# 阶段1：升级前基线

核验日期2026-12-03。工作树`C:/Users/123/tgbox-security-baseline`，分支`codex/security-dependency-baseline`，来源`origin/main=ad1c54192f81fdb200dfc10e19b7c7cf295195d8`。阶段1仅建立基线和回退方案，没有依赖升级、运行时改动、漏洞修复、合并或部署。

## 固定输入

- 原工作树`C:/Users/123/tgbox`停留原分支和用户修改；没有切换或提交其业务改动。
- Node v24.14.0 / pnpm 11.11.0 / Windows；CI使用Node 26 / Ubuntu，两种环境不能等同。
- `pnpm install --frozen-lockfile`成功，0下载、沿用锁文件；`pnpm-lock.yaml`与`pnpm-workspace.yaml`无Git内容差异。
- Git blob锁文件SHA256：`915a18190cd3ff59eb5f91459d225fad9cc917e5bddd79bb5c7df10869035cdd`；Windows CRLF工作副本SHA256：`1a21455a05f2830ecf294fd4ab379d7d6b0b41d57f8d9b5b1b7a92a72a40043b`。两者换行不同，不代表依赖变化。
- 原main的[Linux CI 47038526731](https://github.com/forfreek/tgbox/actions/runs/47038526731)已成功，绑定上述SHA；不把后续PR状态或其他SHA套用到此基线。
- 重新读取GitHub Dependabot开放告警62条，15个包，Critical2/High23/Medium28/Low9。告警仍开放，没有忽略或修复。

## 实际检查

|检查|结果与限制|
|---|---|
|原锁安装|成功，约1分25秒，未升级依赖|
|`pnpm check`|失败：Biome检查893项格式错误，core.autocrlf=true，诊断展示CRLF→LF；3条警告。没有修改换行或格式，没有执行到后半段typecheck|
|`pnpm.cmd lint`|通过，3条原有警告；不声称全仓format/check通过|
|`pnpm.cmd exec turbo run typecheck --concurrency=1`|11/11通过，10任务共享工作树缓存、Web本次执行，Web 0错误/0警告/1提示；不是11包全部新跑|
|脚本类型|`pnpm.cmd exec tsc -p scripts`通过|
|脚本测试|`node --test "scripts/**/*.test.ts"`，21通过，0跳过|
|全仓测试首轮|10成功/11任务，10命中共享缓存；Web失败：458通过，8项因AI摘要构建beforeAll超时未执行；超时门槛180000ms未修改|
|非Web缓存细分|AI107/snapshot56/Admin142/search-analytics87(另4个原有opt-in跳过)/core187/hant6/db115/shared205/Telegram96/Bot196；缓存日志中的旧工作树路径和运行时刻不代表本次新执行|
|Admin构建|`TGBOX_LOCAL_ONLY=1 pnpm.cmd --filter @tgbox/admin build`成功，本地生产模式打包；未连接AI远端代理或部署|
|Bot/AI构建|`pnpm.cmd --filter @tgbox/bot --filter @tgbox/ai-summary build`成功，项目脚本均为`wrangler deploy --dry-run --outdir dist`，两个目标都输出dry-run退出；未上传Worker|

Web隔离补验结果在本文件后续小节记录；首轮失败保留，不能拼接成一次全仓命令成功。全仓命令中的额外参数只传给Web脚本第二段analytics命令，第一段仍存在文件并行；因此对失败文件直接执行Vitest串行补验。

PowerShell首轮`pnpm exec turbo ... -- --no-file-parallelism`因参数传递失败，未启动测试；改用原生`pnpm.cmd`执行。此为命令启动问题，不是产品测试失败。

## 日志与证据边界

本机完整日志保留于忽略目录`.data/security-baseline/`，不将机器路径、构建缓存或生产数据提交到仓库。`install/check/types/lint/script-types/script-tests/tests/admin-build/worker-build/web-summary-retry/web-analytics`对应命令日志；摘要与失败原因入本文。

Web构建测试使用项目自带合成SQLite/快照，涵盖三语页面和HTML契约及AI摘要显示开关、回退、Pagefind。它不代表生产全量D1/R2构建、真实后台登录、Telegram真机或供应商验证码验收。未执行远端导出、数据迁移、真实通知、Secret读取或生产回退。

## 下一阶段范围建议

先确认阶段2授权，仅处理TanStack Start配套和seroval。项目catalog中react-start 1.168.54、react-router 1.170.36；修复候选react-start 1.168.60固定依赖react-router 1.170.41/start-server-core 1.169.39。seroval锁定1.6.7，候选1.6.11。必须重新读最新main/告警，核查框架配套范围和24小时发布等待期，并在相同测试命令下比较前后。

依赖存在和后台函数中间件认证不能证明漏洞已阻断；不将本阶段基线当作漏洞修复证明。[GHSA-qx66-fv34-fjm8](https://github.com/advisories/GHSA-qx66-fv34-fjm8)与#22/#23对应。

Dependabot的[Create security update](https://docs.github.com/en/code-security/how-tos/manage-security-alerts/manage-dependabot-alerts/view-dependabot-alerts)可生成候选PR，本阶段未点击或启用自动合并。机器人PR仍须核对catalog/锁文件、配套依赖、CI和项目文档；生成PR不代表生产已更新。

## Web隔离补验最终结果

- `pnpm.cmd exec vitest run test/ai-summary-build.test.ts --no-file-parallelism`：1文件/8项通过，约99秒，原180秒hook门槛不变；三次构建的显示、关闭和回退路径均通过。
- `pnpm.cmd exec vitest run --config vitest.analytics.config.ts --no-file-parallelism`：39项通过/1项原有opt-in容量基准跳过。
- 首轮458通过与隔离8项共同覆盖默认Web 466项，再加analytics39项通过；这是分次补验，不是全仓首轮通过。
- 改动仅文档。Admin构建自动改写routeTree.gen.ts只有换行，无内容差异，已恢复该生成文件。

2026-12-03最终Linux验证：PR #129 的0ee1f9e全仓CI [47051037928](https://github.com/forfreek/tgbox/actions/runs/47051037928)成功，原锁安装/check/全仓测试/脚本类型及测试通过。此后提交仅补结果记录，不修改源码、依赖或检查门槛；不以此记录冒称任何其他SHA的CI结果。
