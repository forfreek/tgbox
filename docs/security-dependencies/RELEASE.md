# 阶段2发布记录与观察

2026-12-03（Asia/Shanghai）。用户确认今天仅推进阶段2修复、验收后上线观察；阶段3/4不推进。此记录仅补实际交付状态，不增加依赖升级或业务范围。

## 代码、验证与发布

- 阶段1 [#129](https://github.com/forfreek/tgbox/pull/129)在其最终头93af383的CI成功后合并，main=e178f38，仅文档未触发Web部署。
- 阶段2 [#130](https://github.com/forfreek/tgbox/pull/130)先以#129堆叠base交付；b6dcdcd的[Linux全仓CI47055425496](https://github.com/forfreek/tgbox/actions/runs/47055425496)成功，再retarget main并合并。
- 最终源码main=`fed82e7cabcf68a2911f0fbc5b1d7d26c488fb76`；[main CI47056007791](https://github.com/forfreek/tgbox/actions/runs/47056007791)安装/check/全仓测试/脚本检查全部成功；[Web发布47056007846](https://github.com/forfreek/tgbox/actions/runs/47056007846)导出、快照、Astro、Pagefind、部署和线上冒烟成功。没有改变这些工作流。
- 从上述最终main重新frozen安装并生产构建Admin成功，使用`wrangler deploy --config dist/server/wrangler.json --keep-vars`部署，不使用本地fixture配置，不上传.dev.vars。
- Admin于15:15:51发布deployment=`cf66ae96-087d-434a-b8b8-264d4142d57c`，version=`82c91cf1-2617-49b3-9ed4-66912a58f0b9`，读回100%流量。
- Web于15:14:28发布deployment=`378dae0e-5059-40a6-90bf-7cb5ee97e0cd`，version=`4522bd08-7f4d-4ac7-8df3-281a4a9242c4`，读回100%流量。
- Bot/AI未重新部署。未生产迁移、创建资源、更新Secret、调整额度或主动更改业务开关；Web既有发布流水线正常维护构建dirty标记，不能把发布说成没有任何系统台账写入。

## 配置与回退核对

发布前后API版本详情逐项比较，Admin/Web全部绑定（包括plain_text值与Secret名称）及runtime配置一致；没有读取Secret值。Admin cron仍为`5 16 * * *`，modified_on仍为2026-11-28。用户现有反馈和验证码公开配置于发布后读回均为enabled=true，未改为关闭。

回退锚点：Admin `ff0090af-07e7-4099-992e-4e3323decd44`；Web `c448713f-e311-4243-a524-f549cdbae2d6`。旧版本详情可读，资产按版本关联。按[ROLLBACK](ROLLBACK.md)操作时恢复对应旧版本100%流量，不回退D1；缓存页面与版本切换仍可能有偏差，未执行真实生产回退演练，不保证零中断。

原始版本/绑定、部署日志与RPC证据由Codex Security托管于本机target-bound集合tgbox-security-admin-critical；仓库只保留摘要，不提交Secret、生产快照数据或构建产物。主要证据摘要：production-before SHA256 `4db7a12d270a54408fa467f8234662f094cb4d3302007aed886cbc2578feb404`；production-after `20f587bb3d1670ad693382ac1581ec388e15ab080dc80bd2cfa2f15a267f85d4`；RPC23日志 `ec1c8abdc374a3833fd68f203892c24d7a29a06050c7de461a150542ba9bbdba`。

## 短时观察与限制

- 15:17发布后读回：三语首页均200、canonical正确；Pagefind脚本200；Admin域名仍进入原Cloudflare Access登录页。登录页200不等于Admin登录后页面验收。
- 约15:18：`/api/health`为200/ok=true；`/api/reports/config`为200，反馈和验证码保持启用。请求均为只读GET，不向生产提交反馈或执行恶意payload。
- 初次查询发布后Workers调用指标返回空数组。空样本不能当作0错误或长期稳定证据；指标有延迟，静态资产和Access拦截请求也不能代替业务Worker样本。
- GitHub SBOM已识别react-start1.168.60/server-core1.169.39/seroval1.6.11，另外有catalog:清单引用；告警API初次仍显示62条/2Critical，未手工忽略或关闭，数字刷新另复核。
- 本地145项Admin测试、17项安全/认证专项与23项真实RPC已通过；本地Telegram身份、合法POST保存读回及Access JWT单测不冒充生产三端登录。生产Access/Telegram真实正向登录、已打开页面的缓存切换、长时错误率与持续观察仍需后续用户点验/观察。

今天停在阶段2上线观察，不执行阶段3/4。若出现新增登录/保存/查询异常、5xx或资源缺失，按回退操作单处理，并保留旧漏洞风险的说明。

15:20补充：发布记录草稿PR #131 https://github.com/forfreek/tgbox/pull/131 。GraphQL从15:15:52开始观测到Admin7/Web2次调用，status均success，errors均0；这是9次短时小样本，不是长期稳定或真实三端验收。GitHub告警API此时仍62/2Critical，SBOM新版本已确认，未手工关闭。
