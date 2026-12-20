# A3 网站端 Google 同意门禁

2026-12-21（Asia/Shanghai，核验窗口UTC 12月20日21:56起）：Google同意控制已正式发布。#225补丁合入main为ae8d02ca2ec7962df38fb25a4237ed21c708c4b6，Web部署50684824175成功，Worker版本6b8953dc-8071-405d-bc92-b2ff1fdbeda8；PR与main CI均成功。最终160项本地、23项线上HTTP及三语12个同意流程状态通过；5个普通地域/排除页的本站广告资格符合，但CMP广告拦截检测偶尔加载广告脚本，不能宣称排除页零供应商请求。CMP受控故障时保持拒绝且搜索可打开。后台三项自动采集关闭/GTM版本2已核验。非EEA官方预览不等于真实EEA/跨访问保存验证，A3主体工程已发布，探测请求和地区补验仍待，A3不整体完成，未提交AdSense复审。恢复树 C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox，最终记录分支codex/tgsearch-consent-release-record。下方“补丁发布中”及旧未部署段落为历史。 见[发布记录](CONSENT-RELEASE.md)。

2026-12-21（Asia/Shanghai）后台网站搜索、表单互动及用户提供数据已由站主关闭，GTM版本2发布已只读核验。#220/#221/#223/#224按序合入main，84b49dd部署50682886290及CI成功。真实SDK预览发现地区3早于弹窗的时序问题，补丁对显式GDPR预览禁用3放行、弹窗可见期间阻断迟到回调；普通非适用地区规则保留。160项/类型通过，真实SDK预检初始拒绝与同意通过。补丁正式发布及最终线上验收仍进行中，A3暂不整体完成。恢复 C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox、codex/tgsearch-consent-release。以下旧未发布/后台待办按日期保留。 见[发布记录](CONSENT-RELEASE.md)。

2026-12-20 网站端Google同意门禁已交付[草稿PR #224](https://github.com/forfreek/tgbox/pull/224)，实现3950cb0，依赖#223/870c042。恢复 C:/Users/123/.codex/worktrees/tgsearch-consent-gate/tgbox、codex/tgsearch-consent-gate，读该树docs/search-quality/CONSENT-GATE.md、STATE.md、MEMORY.md。158项、Web类型及最终本地Edge8场景通过；默认拒绝、按用途加载、撤回停用并刷新，保留A1广告资格。未合并部署，不等待CI；Google后台自动采集与实际发布核验仍待，A3未整体完成。

2026-12-20，树 `C:/Users/123/.codex/worktrees/tgsearch-consent-gate/tgbox`，分支 `codex/tgsearch-consent-gate`，依赖 #223 / 870c042。站主已完成Google CMP和Consent Mode设置，前次真实浏览器已确认GRANTED/DENIED双向信号；本节点修正本站加载行为，不修改Google后台。

## 变更

- `GoogleConsent.astro` / `google-consent.ts` 在任何Google网络标签前同步建立dataLayer与四项默认denied，沿用Google要求的Arguments命令格式。去掉BaseLayout中不等同意就加载的GTM和广告脚本。
- 单独加载本站已发布的Google CMP，适用于广告排除页面；CMP自身的必要请求不冒充统计或广告请求。只有正式CONSENT_MODE_DATA_READY到达，分析用途才决定GTM，广告存储用途才决定已通过A1资格的AdSense。
- 仅1（GRANTED）和3（NOT_APPLICABLE）可放行。0、2、4、缺失、异常均关闭；不把未配置视为同意。非适用地区的3沿用可加载策略，不要求广告与统计绑在一起同意。
- 同一文档各标签最多加载一次。Google会将初始callbackQueue数组换成实时处理器，后续始终读取当前queue，避免把撤回回调塞回废弃数组。
- 重新打开同意界面时先停用当前GA4、更新denied；正式结果撤回任何已授予用途后，立即停用GA4并刷新一次，卸载已经运行的容器。新文档从默认拒绝及已保存的CMP选择重新开始；不靠删除script节点伪称卸载，不重新请求刚被拒绝的标签。
- 默认页面地址只取本站canonical的origin+pathname，丢弃查询参数和片段；无有效本站canonical时回退本站根地址。来源最多保留origin。这只约束默认页面参数，不保证后台自动测量不会另采原始搜索、表单或用户数据。
- AdSense验证meta和ads.txt保留。原A1广告资格仍由adsenseEligible决定；详情、关于、分类、排行、跳转、404等不因同意而获得广告资格。沿用Google实际注入的重新选择入口，不添加重复弹窗或按钮。

## 入口与边界

BaseLayout在Seo之后、外部Google标签之前放置同步引导，确保canonical已解析。引导函数自包含，可安全序列化进head；不依赖构建模块的闭包。CMP加载失败、API缺失或状态未知时，统计和广告均不作超时放行。失败不阻断正文或搜索。

本节点不改变站主公告、推广配置、配额、Cloudflare防护、生产资源、机器摘要、独立站内搜索统计或Google账号设置。Mini App原布局没有Google标签，保留。此门禁不是“所有统计”的总开关，不把Google同意当作独立站内搜索统计授权。

Google后台的自动用户数据、搜索与表单测量尚未关闭。得到分析同意后仍会运行现有GTM容器，因此不能宣称已完成全部数据最小化或A3。对应后台设置仍需单独核对和授权；源文件未拦截或篡改fetch来伪造“不发送”的结果。

## 本轮验证

- 最终158项通过：新增门禁15项、既有AdSense资格24项、完整构建119项，146.17秒。覆盖默认顺序、未知/拒绝/未配置、不适用地区、独立授权、去重、撤回后不复活、SDK异常、实际队列替换及序列化执行。HTML回归改为验证门禁承载广告候选URL，不能再要求广告脚本无条件直载。
- Web类型383文件0错误/0警告，2条原有提示；四份新/修改运行时与单测文件Biome通过，diff检查通过。初次有Cloudflare全局DOM类型导致append参数冲突和空数组推断问题，分别用appendChild与明确队列类型修复，未放宽类型规则。
- 最终真实构建的本地Edge检查8场景通过，pageErrors为空：简繁英首页分别未选择/拒绝只请求CMP，同意后各1个分析/广告标签及模拟collect；撤回后刷新一次，新文档不重载被拒绝标签；关于、详情、go、404在同意后仍无广告；CMP模拟断网时搜索对话框正常打开。
- 浏览器使用真实HTML/脚本与模拟CMP/GTM/AdSense响应，不运行生产Google标签或发送真实统计、搜索和反馈。既有测试夹具的推广/媒体不证明线上运营状态。搜索可见性检查初次因先等懒加载再触发hover而超时，已按client:search的触发顺序修正并重跑全部8场景；没有修订产品搜索逻辑。
- 直接只读下载Google CMP SDK两次发生连接超时，不将其算为SDK线上可达证明；本地测试不能替代发布后的真实CMP加载、状态与网络核验。原始产物与模拟脚本在.scratch/consent，图片在output/playwright，不提交私有输出。

## 发布后验收与回退

本节点只交付代码，未合并部署。获得发布授权后，三语使用官方GDPR预览和独立会话，分别确认CMP真实加载、未选择/拒绝/同意/撤回、非适用地区、返回访问、CMP异常和广告排除页。检查实际GTM/GA4/广告请求与Cookie，不把本地模拟当作真实供应商结果，不向生产反馈或热搜发送测试内容。

首次应核对独立CMP SDK是否成功加载及是否与AdSense自动引导重复，失败时保留关闭门禁排查，不临时开放广告或绕过同意。回退可撤本节点文件并恢复前版本，但会恢复之前直载行为；发生同意控制问题时优先关闭相关Google标签，不能把不必要的自动用户数据采集恢复成补救方案。原A1资格和验证方式继续保留。

依据：[Google基础同意模式](https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic)、[Google CMP回调和TCF接口](https://developers.google.com/funding-choices/fc-api-docs)、[GA隐私控制](https://support.google.com/analytics/answer/9019185)。这些是技术依据，不等同于Google审核结果或所有地区的法律判断。
