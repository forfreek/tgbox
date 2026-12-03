# 项目记忆：安全依赖

## 2026-12-03 阶段1

- 用户担心原站稳定性，采用基线→后台Critical→其他生产依赖→工具链的分批独立PR方案；本轮明确仅授权阶段1，不把“开始1”扩大为升级或部署授权。
- 基线main `ad1c541`，原目录旧分支及用户修改保留。独立工作树见STATE，锁文件Git blob SHA256与Windows工作副本SHA256因CRLF不同，固定证据见BASELINE。
- Windows `pnpm check`格式失败不能冒称通过；Linux同SHA CI成功，另跑类型与lint。Turbo共享工作树缓存须明确区分缓存回放和本次执行。
- PowerShell使用`pnpm.cmd`传递Turbo额外参数；Web复合test脚本只把末尾参数给第二段，第一段仍会文件并行。AI摘要3次构建首轮180秒超时，隔离同文件原门槛8项通过，不能将组合补验说成一次全仓成功。
- Admin构建使用TGBOX_LOCAL_ONLY=1，防止AI远端代理；Bot/AI脚本为Wrangler dry-run，不部署。三语及摘要构建使用合成快照，不能替代真实生产数据构建或三端验收。
- TanStack Critical是同一GHSA对应两个依赖包；后台函数中间件认证不足以证明传输层漏洞不可达。阶段2需验证框架配套、反序列化与认证边界，不能只把直接包版本号改过即宣称修复。
- Dependabot可生成候选PR，仍需项目catalog/锁文件配套审查、CI、文档与发布授权；本阶段未触发依赖安全更新或自动合并。
- 回退方案保留生产版本和静态资产的发布前核验门槛，未实测回退、未记录生产版本ID，不夸大恢复能力；漏洞版本回退仅恢复可用性，不代表安全修复。

证据入口：[BASELINE](BASELINE.md)、[PLAN](PLAN.md)、[ROLLBACK](ROLLBACK.md)、[STATE](STATE.md)。易变事实按上述核验日期理解，执行后续阶段前重查。

本节点补验最终结果：Web摘要8项及analytics39项通过，analytics另1个原有opt-in跳过；详见BASELINE。未修改依赖/源码/测试/工作流。

阶段1草稿PR：[#129](https://github.com/forfreek/tgbox/pull/129)，base=main；仅6个文档文件。初次push触发GH007邮件隐私保护，改为GitHub noreply提交身份后成功，未改变全局Git配置。PR的CI独立核验，不复用旧SHA结论。

2026-12-03最终Linux验证：PR #129 的0ee1f9e全仓CI [47051037928](https://github.com/forfreek/tgbox/actions/runs/47051037928)成功，原锁安装/check/全仓测试/脚本类型及测试通过。此后提交仅补结果记录，不修改源码、依赖或检查门槛；不以此记录冒称任何其他SHA的CI结果。

## 2026-12-03 阶段2本地修复

用户已确认阶段2验收后上线观察；不推进阶段3/4。新工作树和恢复入口见STATE。仅升级TanStack固定配套及四条父边seroval1.6.11；不能全局强制升级其他包。锁文件输入与版本矩阵、RPC23/单测145/类型/构建及旧HTTP对照失败限制见ADMIN-CRITICAL。RPC脚本独立手工执行，不在默认CI。部署应从合并后main重建，Admin使用生成config+keep-vars；发布前后读回配置/绑定/Secret名称，避免覆盖用户生产变量。当前尚未合并/部署，不称生产已修复。

阶段2独立草稿PR #130 https://github.com/forfreek/tgbox/pull/130 ，base=codex/security-dependency-baseline，依赖#129；实现abbe0d2，本地验证见ADMIN-CRITICAL，Linux CI另核验。Admin生成config keep-vars dry-run已通过，CLI身份与API读回同账号。

## 2026-12-03 阶段2上线

#129→#130已按序合并，最终代码fed82e7的CI47056007791及Web发布47056007846成功。Admin由最终main重建并keep-vars部署82c91cf1，Web4522bd08，均100%；API逐项比较绑定/变量/Secret名称/runtime完全一致，cron保持。回退锚点与失败/观察边界见RELEASE。生产Access登录入口可达不代表已登录UI；空指标不是0错误。GitHub SBOM新版本已识别，告警状态延迟时不手工忽略。阶段3/4没有授权，今天停在观察。

15:20补充：发布记录草稿PR #131 https://github.com/forfreek/tgbox/pull/131 。GraphQL从15:15:52开始观测到Admin7/Web2次调用，status均success，errors均0；这是9次短时小样本，不是长期稳定或真实三端验收。GitHub告警API此时仍62/2Critical，SBOM新版本已确认，未手工关闭。

2026-12-03用户明确授权合并发布记录#131：仅7个文档文件，无冲突，按最新head CI通过后合并。该合并不新增依赖升级或部署，阶段3/4继续等待指示。
