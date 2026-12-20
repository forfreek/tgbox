# Google 同意控制发布与线上验收

2026-12-21 最终发布记录 [PR #226](https://github.com/forfreek/tgbox/pull/226)，分支codex/tgsearch-consent-release-record，工作树 C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox。#225生产源码ae8d02c已部署成功；160项本地、23项HTTP和三语12流程状态通过。CMP广告拦截检测的间歇脚本请求及真实EEA补验仍保留，A3不整体完成，未提交AdSense复审。

2026-12-21（Asia/Shanghai，核验窗口UTC 12月20日21:56起）：Google同意控制已正式发布。#225补丁合入main为ae8d02ca2ec7962df38fb25a4237ed21c708c4b6，Web部署50684824175成功，Worker版本6b8953dc-8071-405d-bc92-b2ff1fdbeda8；PR与main CI均成功。最终160项本地、23项线上HTTP及三语12个同意流程状态通过；5个普通地域/排除页的本站广告资格符合，但CMP广告拦截检测偶尔加载广告脚本，不能宣称排除页零供应商请求。CMP受控故障时保持拒绝且搜索可打开。后台三项自动采集关闭/GTM版本2已核验。非EEA官方预览不等于真实EEA/跨访问保存验证，A3主体工程已发布，探测请求和地区补验仍待，A3不整体完成，未提交AdSense复审。恢复树 C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox，最终记录分支codex/tgsearch-consent-release-record。下方“补丁发布中”及旧未部署段落为历史。

2026-12-21（Asia/Shanghai；部署 UTC 12 月 20 日）。用户授权合并发布并核验真实同意、拒绝和撤回。工作树 `C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox`，分支 `codex/tgsearch-consent-release`。

## 已核验与发布

- 站主手动关闭 GA4 网站搜索、表单互动，以及 Google 标签“允许包括用户提供的数据”。后台只读复核确认：G-W1HK1VPSV1 对应 tgsearch，GTM-5VXM285L 的版本 2 已发布，工作区无待提交更改。该事实证明配置关闭，不推断此前实际传输过个人信息。未改站主 AdSense CMP 设置。
- #220、#221、#223、#224 按顺序普通 merge 到 main；#222 已在 #221 父分支中，不重复合并。四个 head 检查均通过；最终源码 `84b49dd59efb6445d7c6b7d46242c51175aa8e21`，[Web 部署 50682886290](https://github.com/forfreek/tgbox/actions/runs/50682886290)及 main CI 50682886315 成功。
- 原工作树用户未提交修改保留。仅发布现有 Web，沿用已有构建对 D1/R2 的读取、dirty 维护和可信精选 candidate 暂存，不新增资源、迁移、摘要推理、配额或防护变更，不部署 Bot/Admin，不提交 AdSense 复审。

## 真实 SDK 发现的时序问题及补丁

初次正式发布后，独立无扩展 Edge 在非适用地区使用官方 `?fc=alwaysshow&fctype=gdpr` 预览，真实 CMP 在显示弹窗前先返回地区不适用（四项 3），旧门禁因而加载了 GTM/广告并产生一次 GA4 页面事件。随后 cmpuishown 才将 GA 停用。不能将这次预览记为“未选择时无采集”；也不能据此推断真实 EEA 用户的初始状态。

补丁只在显式 GDPR 预览中禁止用 3 放行；正式用户同意 1 才放行，普通非适用地区仍沿用 3 的既有规则。另外，弹窗可见期间的数据就绪回调保持拒绝，不改变已记录的先前授权，完成选择后再判断是否撤回和刷新。没有用固定延时推测地区，也没有拦截真实 Google 网络请求制造通过结果。

本地 160 项通过（门禁 17、广告资格 24、完整构建 119；183.63 秒）；Web 类型检查 383 文件 0 错误/0 警告、2 条既有提示；两份改动代码 Biome 通过。初次借用依赖目录时 pnpm 自动安装门禁拒绝非交互清理，随后直接使用已有工具；首次构建缺包，补齐工作区依赖链接后完整重跑通过。未修改 lockfile 或依赖版本。

真实供应商预检使用线上 HTML，仅在独立浏览器内将 bootstrap 替换为本地补丁，Google CMP/GTM/AdSense 均真实响应、无供应商 mock。确认未选择阶段只有 CMP、无 GA Cookie；同意后四项 1，GTM/广告各加载一次，GA4 page_view 的地址为去参数的根页面。它是发布前预检，不冒充补丁已部署。最终线上结果待补丁发布后另记。

## 验收限制及恢复

当前测试出口不在 EEA；官方预览可强制显示 UI，但不伪装真实地理位置。使用官方队列/撤回 API 的预览结果与真实地域页脚展示分开记录。不声明广告填充或 AdSense 获批。首次 HTTP 矩阵误用夹具 techdaily 地址返回真实 404，随后从首页选择真实条目；一次无浏览器 User-Agent 的请求被防护 403，未改防护、未把挑战页当正常内容。

证据保存在本树 `.scratch/` 和 `output/playwright/`，不公开 Cookie 值、账号邮箱或用户级分析。后续若出错优先保持拒绝，不能恢复不必要的自动采集作为回退。

技术依据：[Google Privacy & Messaging API](https://developers.google.com/funding-choices/fc-api-docs)，包括官方预览参数与受支持回调队列。

## 最终正式站点验收

[补丁 PR #225](https://github.com/forfreek/tgbox/pull/225)已合并，生产源码 ae8d02ca2ec7962df38fb25a4237ed21c708c4b6，[Web部署50684824175](https://github.com/forfreek/tgbox/actions/runs/50684824175)成功，2026-12-20T21:55:54Z发布Worker版本6b8953dc-8071-405d-bc92-b2ff1fdbeda8。补丁head CI50684789381及main CI50684824156成功。预检中的本地HTML替换已移除，以下结果来自实际生产HTML与真实Google响应。

- 简中、台湾繁中、英文首页各测未选择、默认拒绝、同意、撤回，共12个状态：未选择只有CMP及FCCDCF，无GA Cookie；在管理选项保留默认关闭的同意选项并确认，四项Consent Mode均2，无GTM/广告；重新选择同意后四项1，各一个GTM/广告请求，GA4页面事件204，页面地址分别为三语无参数canonical；撤回后刷新一次，新文档只加载CMP，无新增GTM/广告/GA4请求，GA停用。
- 非适用地区普通访问5场景：首页、关于、真实详情、go及不存在页面。四项3时分析可加载，只有合格首页由本站门禁加载广告；4个排除页面的本站广告入口均未开启，但Google CMP的广告拦截检测可自行请求adsbygoogle.js，严格零供应商广告脚本请求未满足。全部无页面JS异常。
- CMP受控网络失败1场景在首发84b49dd线上完成：只有CMP请求失败，无GTM/广告/GA4、无Cookie，GA停用；既有搜索懒加载首次点击触发初始化，再次点击可打开站内搜索对话框，没有发送测试搜索词或反馈。#225未修改故障分支，但未将此场景冒充最终补丁后的故障重跑。故障注入的ERR_FAILED不当成正常供应商可用性问题。
- 正式补丁HTML 23项HTTP检查通过，三语首页/隐私/关于/指南/分类/排行、首页真实详情、go、缺失页、ads.txt及Google地图。全部正常页面200，真正缺失地址404；literal /404.html是静态文件200，不将其错误当作缺失路由契约。所有页面有独立CMP、默认门禁及补丁标记，广告候选仅首页/正文指南，外部统计/广告没有静态直接src加载。Google地图437项，未重提GSC，也不据此声称收录。

初版浏览器自动化错误假定初始管理页有“不同意”按钮；按真实界面改为保留默认关闭选项并点击“确认已选择完毕”，实际回读四项2。撤回界面确有“不同意”按钮。修订的是验收操作，未为配合测试更改用户CMP配置。

撤回不删除之前同意期间已产生的GA Cookie；本轮证明停用及后续请求阻断，不能宣称清空或回溯删除数据。当前非适用出口的强制预览在刷新后又报告3并重新显示预览UI，门禁仍拒绝；这不等于真实EEA保存拒绝的返回访问。当前地区普通页面不会展示适用于EEA的自动页脚入口，本轮预览通过Google官方队列showRevocationMessage重开；此前真实自动入口观察作为历史，不将本轮API重开冒充页脚点击。真实EEA/英国/瑞士的初访、保存选择后返回及可见撤回入口仍需实际地区补验。

Google SDK对自定义data-google-consent-tag属性给出一条广告标签警告；脚本200、实际页面事件204、无页面JS异常，未验证真实广告填充或收入。该标记仅本站观测，不改变广告配置。

## CMP探测请求的未完成边界

最初复用页面的结果发现详情页有adsbygoogle.js请求而无本站advertising脚本，曾怀疑为前页延迟；后续每页新建浏览器上下文仍复现。CDP发起者堆栈明确来自Google CMP的ad_blocking_detection_executable（资源类型Script），不是本站load/refresh广告入口，也不能把它假称为零请求或仅fetch。一次独立详情追踪无该请求，说明它存在间歇性，不能用一次通过否定复现证据。最终5页新上下文中关于页出现此请求，其他排除样本未出现。

按Google官方controlledMessagingFunction仅抑制AD_BLOCKING消息的方案做过本地HTML替换实验；真实SDK在go与404等页面仍有检测请求，证实该接口不可靠阻止检测。实验源码及单测已全部撤销，未提交或部署；相应运行中的实验检查不算发布版本测试。生产仍为#225源码。A1“排除页无广告请求”的旧结论不能涵盖新独立CMP引入的检测，A3及复审清单不整体打勾。

保留CMP正常同意能力，不使用未公开参数或网络拦截伪造通过。若后续要求严格零请求，需单独确定独立CMP接入方式，或评估排除页面不加载Google组件对分析完整性的影响；本轮未擅自牺牲统计覆盖、改Google后台、禁用CMP或恢复直载。

证据：.scratch/final-matrix-result.txt、normal-matrix-result.txt、normal-patched-result.txt、excluded-trace.txt、final-initial.txt、http-results.json、offline-result.txt、offline-search-ready.yml。结果不包含Cookie值或Google账号邮箱。不等待新CI开展后续工作；本次既有结果已自然完成，未发布Admin/Bot、调整资源或配额。
