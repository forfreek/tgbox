# A3 统计、隐私披露与同意管理复核

2026-12-21（Asia/Shanghai，核验窗口UTC 12月20日21:56起）：Google同意控制已正式发布。#225补丁合入main为ae8d02ca2ec7962df38fb25a4237ed21c708c4b6，Web部署50684824175成功，Worker版本6b8953dc-8071-405d-bc92-b2ff1fdbeda8；PR与main CI均成功。最终160项本地、23项线上HTTP及三语12个同意流程状态通过；5个普通地域/排除页的本站广告资格符合，但CMP广告拦截检测偶尔加载广告脚本，不能宣称排除页零供应商请求。CMP受控故障时保持拒绝且搜索可打开。后台三项自动采集关闭/GTM版本2已核验。非EEA官方预览不等于真实EEA/跨访问保存验证，A3主体工程已发布，探测请求和地区补验仍待，A3不整体完成，未提交AdSense复审。恢复树 C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox，最终记录分支codex/tgsearch-consent-release-record。下方“补丁发布中”及旧未部署段落为历史。 见[发布记录](CONSENT-RELEASE.md)。

2026-12-21（Asia/Shanghai）后台网站搜索、表单互动及用户提供数据已由站主关闭，GTM版本2发布已只读核验。#220/#221/#223/#224按序合入main，84b49dd部署50682886290及CI成功。真实SDK预览发现地区3早于弹窗的时序问题，补丁对显式GDPR预览禁用3放行、弹窗可见期间阻断迟到回调；普通非适用地区规则保留。160项/类型通过，真实SDK预检初始拒绝与同意通过。补丁正式发布及最终线上验收仍进行中，A3暂不整体完成。恢复 C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox、codex/tgsearch-consent-release。以下旧未发布/后台待办按日期保留。 见[发布记录](CONSENT-RELEASE.md)。

2026-12-20 Consent Mode双向映射复测交付[草稿PR #223](https://github.com/forfreek/tgbox/pull/223)，依赖父分支d4483b4（#222已合入该父分支，尚非main发布）。恢复 C:/Users/123/.codex/worktrees/tgsearch-consent-retest/tgbox、codex/tgsearch-consent-retest，读docs/search-quality/ANALYTICS-PRIVACY.md与STATE.md；同意四项GRANTED、撤回/不同意四项DENIED。网站默认状态与GTM自动采集仍待办，A3整体未完，未部署。原始证据在前核验树tgsearch-analytics-privacy/tgbox的.scratch/a3/cmp2-*。

## 2026-12-20 20:37–20:41 UTC · Consent Mode设置后复测

站主完成广告/分析用途同意模式设置后，新的独立Edge会话使用官方GDPR预览实测：同意后正式API四项均为1（GRANTED），TCF用途1–11为true；从Google页脚入口重新打开消息并点不同意后，四项均为2（DENIED），TCF用途1–11为false。Google标签内部对应四项update也由true转false，仅作辅助证据。之前“四项未配置”的阻塞已解除，不再要求站主重复配置这两个开关。

第一次加载Google CMP脚本出现ERR_BLOCKED_BY_ORB，TCF不可用；正常重载后消息与API恢复，最终双向信号核验成功，保留首次异常。该首次未选择阶段仍写入_ga Cookie并有GA4请求，不能据后续映射成功宣称默认状态/加载顺序也已修好。撤回后既有Cookie存在不等于有新写入，不从Cookie是否删除单独判断拒绝成败。

本轮确认的是Google同意信号的双向映射；并非真实EEA网络线路或“拒绝后零请求”验证。网站端GTM默认状态、加载顺序及自动搜索/表单/用户数据采集仍为独立待办，A3整体仍进行中。未改Google后台、网站源码或生产配置，未部署；原始状态与请求在.scratch/a3/cmp2-*，不公开Cookie值。会话核验后关闭。


## 2026-12-20 · 站主完成CMP配置后的真实浏览器复核

站主明确AdSense同意管理由其配置，现已完成。未进入或修改其Google后台；仅使用两个独立系统Edge会话核验浏览器端选择。没有使用日常浏览器Cookie，不点广告、不向生产提交搜索/反馈或发消息。

普通首页在本环境未自动弹窗，不据此推断真实地区或配置失败。使用[Google官方预览参数](https://support.google.com/adsense/answer/10924669?hl=en-GB) `?fc=alwaysshow&fctype=gdpr` 后，已发布的TGSearch同意窗口实际出现，API显示gdprApplies=true、CMP loaded。预览忽略地区，不冒充真实EEA线路测试。

| 实际操作 | 浏览器证据 | 结果边界 |
| --- | --- | --- |
| 全新会话、未选择 | CMP为cmpuishown；GA4已有page_view，写入_ga及_ga_W1HK1VPSV1 | 显示CMP不等于Google统计已等候选择 |
| 点击同意 | TCF为useractioncomplete，可同意用途1–11全部true，FCCDCF存在 | 同意选择生效，不宣称所有供应商后续处理都已审计 |
| 管理选项后不授权并确认 | 独立会话TCF用途1–11全部false | 验证拒绝同意，不把合法权益和必要处理统一称为全部停用 |
| 同意后点击页脚“隐私和Cookie设置”，再选不同意 | 实际重新打开窗口，TCF用途1–11由true转false | 撤回入口及状态变化生效；Google自动注入该入口，不能另造重复按钮 |

四个阶段读取Google正式callbackQueue/getGoogleConsentModeValues，ad storage、ad user data、ad personalization、analytics storage全部返回4。官方定义4为[NOT_CONFIGURED](https://developers.google.com/funding-choices/fc-api-docs)，不是拒绝或已同意。内部google_tag_data只作辅助，结论依据正式API与实际请求/Cookie，不从未文档化字段推断授权。

全新会话尚未选择时，实际GA4请求包含page_view及本次官方预览URL（包括fc/fctype参数）；没有输入或发送敏感测试内容。没有把既有Cookie仍存在直接当作拒绝后的新写入，也没有伪称捕获了拒绝后的新page_view。当前证实的是未选择时已发送统计和写Cookie，Consent Mode映射仍显示未配置。

下一步请站主在AdSense“隐私权和消息→欧洲法规→设置”核对“为广告用途启用意见征求模式”和“为数据分析用途启用意见征求模式”。后者在前者勾选后才显示；这些设置会同步作用于同账号已配置消息的网站/应用，保留账号范围检查。[Google官方设置说明](https://support.google.com/adsense/answer/16053245?hl=zh-Hans)

开启映射后仍需复测默认状态与GTM加载先后、Google统计Cookie/参数、拒绝及撤回后的行为；网站默认同意/数据最小化待办未因此自动完成。GTM自动采集调整也未获得新的生产操作授权，本轮不改。A3整体仍进行中。

实测时间2026-12-20约15:26–15:39 UTC。原始浏览器快照、请求与仅含Cookie名称的状态读回在本树.playwright-cli及.scratch/a3/cmp-*；脱敏汇总cmp-verification-summary.json保留本地，不公开会话标识或Cookie值。CLI旧network命令已变更为requests，按实际帮助修正；最终两会话检查完成并关闭。此次仅补记录，不重跑未变动源码的旧构建测试，文档链接及diff另验。


2026-12-20 A3站内修订已提交[草稿PR #222](https://github.com/forfreek/tgbox/pull/222)，实现c544b6e，依赖#221/fa691ae。恢复 C:/Users/123/.codex/worktrees/tgsearch-analytics-privacy/tgbox、codex/tgsearch-analytics-privacy，读该树docs/search-quality/ANALYTICS-PRIVACY.md、STATE.md、MEMORY.md。三语独立隐私与关于页说明，129项构建/繁体、8项共享回归、Web类型及6份产物核验通过；Google配置、CMP与同意四路径仍待授权验证，A3整体未完成，未合并部署、不等待CI。

2026-12-20，工作树 `C:/Users/123/.codex/worktrees/tgsearch-analytics-privacy/tgbox`，分支 `codex/tgsearch-analytics-privacy`，依赖 A2 [PR #221](https://github.com/forfreek/tgbox/pull/221) 的 `fa691ae`。站内披露修订与已有采集核对已完成；Google后台配置、同意管理接入及完整四路径验证尚未完成，**A3整体保持进行中**。

## 本轮已完成的改动

- `views/PrivacyPage.astro` 使用 `i18n/ui-privacy.ts` 中的简中、台湾繁中、英文独立稿。日期更新为2026-12-20，补全Google统计/广告、站内搜索、反馈、浏览器存储、小程序会话、公开条目、服务商和删除联系渠道。
- 去掉“以后投放广告才更新”“只用无Cookie统计”及inline查询不产生关联记录的误导表述；区分搜索台账不存明文身份与基础设施仍处理IP，派生标识不宣称完全匿名。
- 关于页补充搜索统计与Google浏览统计的区别，以及反馈交由管理员核查的说明。没有把GA4用户数写成真实用户或网站受欢迎程度。
- 本轮未改BaseLayout、GTM加载、AdSense资格、统计采集器、服务端记录、配额或生产配置，也没有新增事件。仅准确披露，不把文案更新当作已解决Google侧配置。

## 实际数据流与证据

| 环节 | 已核对事实 | 入口及限制 |
| --- | --- | --- |
| Google标签 | BaseLayout直接异步加载GTM；公开容器对应GA4 G-W1HK1VPSV1 | `BaseLayout.astro`；[公开GTM](https://www.googletagmanager.com/gtm.js?id=GTM-5VXM285L)，仅下载读取、未执行或提交表单 |
| 自动测量 | 公开配置包含站内搜索参数q/s/search/query/keyword、表单测量，以及开启的自动邮箱/电话/地址用户数据能力 | 原始JS及脱敏配置摘要保留`.scratch/a3/`；说明能力和设置存在，不等于已观察到这些数据实际发出 |
| 站内搜索 | 独立采集器发送eventId、keyword、trigger、locale、reportedResult；独立防抖并合并快速选择，同事件不重复上报 | `use-search-analytics.ts`、共享`client.ts`；没有向dataLayer追加本站搜索词 |
| 服务端搜索 | 服务端校验、规范化、身份派生、限流、幂等、规则和结果复核；搜索台账不存明文IP或Telegram ID | `search-analytics-api.ts`与共享`writer.ts`、`normalize.ts`；不代表基础设施不处理原始请求 |
| Cookie | 网页搜索会话Cookie为Secure/HttpOnly/SameSite=Lax；反馈另有独立会话 | 沿用原实现，不调整有效期、Secret或配额 |
| Bot/Mini App | 通过已认证Telegram请求处理身份；inline-search开启时将词及派生身份用于独立统计 | `apps/bot/src/bot/inline-search.ts`、共享`bot.ts`；不再描述为绝不保存搜索统计 |
| 本机存储 | theme、locale、公告关闭状态，以及Mini App的短期登录/账户会话缓存 | `BaseLayout.astro`、app/telegram.ts、app/use-me.ts；清除浏览器不等于删除服务器记录 |
| 生产旧隐私页 | 正常GET最终200/完整HTML，仍有“日后如投放广告”和inline查询旧表述，且包含GTM | `.scratch/a3/live-privacy.html`；首次超时取得的部分HTML未作为有效核验 |

公开GTM文件SHA256：`a4e49206aa957e95511a1d615267bb7dc945494488aa18fdc232ffe7c93b35e4`。公开资源的内部schema version不是GTM后台发布版本，不据此编造版本号。账号内部GA4属性设置、实际网络事件与CMP发布状态未核验。

## 爬虫与使用口径

沿用站主已确认的Cloudflare AI机器人峰值归因及已完成防护，保留一个公告，不重复调查、改WAF或开关。

原GA4文件的2026-11-21至12-18汇总为20,282活跃用户、20,089新用户、128,340事件。这些是报表原值，不能当作真人规模。文件没有可将已知爬虫逐行剔除的请求明细/分类维度，也不能用总用户数减去某天约7,000直接得到去重真人数。没有修改原文件或生成虚构的净化后流量。

本轮将“已由站主归因的峰值”和“其余未能确定性质的访问”分开描述，后者不自动算真人。没有已验证的逐会话比较到直达转化数据，不编造该指标。评估产品使用优先观察既有服务端接受/复核/去重搜索记录、公开搜索展示及明确的实际测试；各自保留其匿名身份和缓存漏采等限制，不新增重复采集。

## 同意四路径目前的状态

用户答复AdSense欧洲法规消息“尚未配置或不确定”。源码及已下载的GTM资源没有可验证的统一同意门禁；账户状态仍需读回。

| 路径 | 本轮结果 |
| --- | --- |
| 拒绝统计/广告 | 未完成真实CMP接入与网络验证，不记通过 |
| 明确同意 | 未完成真实CMP信号及Cookie验证，不记通过 |
| 撤回 | 未核得真实可用的重新选择入口，不把浏览器删除Cookie冒充撤回同意 |
| 关闭站内搜索统计 | 共享采集器已有disabled不发送回归通过；未修改生产开关，也不能据此声称GA4同时关闭 |

Google提供的Consent Mode不是同意界面本身，默认denied的高级模式也可能发送无Cookie信号。后续应明确采用的模式和门禁，再分别验收CMP、Google统计、广告与本站搜索，不把它们混为一个开关。[Consent Mode设置](https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic)

## 待授权的Google生产配置及配套步骤

以下是待实施清单，不是已执行结果。先读回已有设置、保存可回退版本，仅处理本站；若账号级选项同时影响其他站点，应先列出影响范围再确认。

1. 核对GTM-5VXM285L、GA4 G-W1HK1VPSV1及本站数据流归属，保留页面浏览等必要产品统计。关闭站内搜索、表单自动测量，并在Google标签和GA4属性两个位置关闭自动用户数据采集，不新增同类GA4搜索事件。
2. 预览并检查页面地址、来源和外链事件参数。页面地址使用本站已知规范地址，去掉查询参数和片段；没有规范地址的工具/错误页使用固定安全路径。来源最多保留来源站点；关闭或同样清理可能携带原始目标参数的自动外链/下载事件。未经网络确认不宣称已经杜绝敏感参数。
3. 使用AdSense自带的Google认证CMP准备本站欧洲法规消息，目标网站为tgsearch.app，隐私链接用本站有效三语页面；按后台可用语言配置，不虚构支持范围。先检查是否已有消息和发布范围，避免重复CMP。实际消息和账号级影响范围准备好后再发布。
4. 按需启用Google CMP的广告与analytics consent mode关联，默认信号和地区行为显式设置；在站内加载顺序中接入同意信号。Google统计采用同意后才加载的门禁，拒绝与未选择时不把高级模式信号误记成“零请求”。广告的CMP加载与广告投放脚本保持分离，保留A1的无内容页禁投规则。
5. 取得后台实际提供的CMP集成方式后，在适用页面提供可访问的“隐私与Cookie设置”重新选择入口，通过Google正式callbackQueue/API调用；不先放一个无效按钮。本站独立搜索统计的选择应单独说明及接入，不自动视同Google授权。
6. 在独立浏览器验证未选择、拒绝、同意、撤回、返回访问及关闭统计。保存GA4/广告实际请求参数、Cookie和存储变化；只用非敏感夹具，不向真实报告链路发通知，不用合成词污染公开热搜。出现不符暂停发布或关闭对应新配置，不恢复不必要的用户数据采集。

官方依据：[关闭用户提供的数据收集](https://support.google.com/analytics/answer/14077171?hl=en)、[Google标签设置](https://support.google.com/analytics/answer/12131703?hl=en)、[认证CMP要求](https://support.google.com/adsense/answer/13554116)、[AdSense同意模式设置](https://support.google.com/adsense/answer/16053245?hl=en)、[撤回API](https://developers.google.com/funding-choices/fc-api-docs)。这些设置与修正文案是不同工作，未以Google未收录或AdSense低价值反馈推断其具体拒绝原因。

## 本轮验证与交付边界

- 实际构建与繁体处理129项回归通过，202.68秒；共享统计已有8项回归通过，7.11秒。不是四条CMP路径验收。
- Web类型380文件，0错误/0警告，2条原有提示；三份改动文件Biome通过。
- 已取得并核验简繁英隐私页和关于页共6份实际构建HTML：规范地址自指，隐私正文locale正确，服务商和邮箱链接有效，旧广告与inline说法已移除。产物保留`.scratch/a3/rendered/`。
- 未增加镜像文案测试；复用真实构建、既有索引/语言/广告资格回归，页面仍使用原PageLayout。没有运行时采集、广告资格或Google默认行为的变化。
- 原始附件、公开JS、页面和摘要均在本地私有目录；不公开完整GA4导出。不向生产提交搜索或反馈，不发消息，不改账号、资源或配额，不合并部署或提交AdSense复审。

下一步为获取Google生产配置授权及核验账号范围，实施上述同意管理与数据最小化后，补齐四路径证据并再次审阅三语政策；现阶段不能宣称A3或整站复审准备全部完成。
