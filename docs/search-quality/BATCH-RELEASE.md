# 本批内容、导航与广告资格发布

2026-12-20 发布记录 [PR #219](https://github.com/forfreek/tgbox/pull/219)，文档分支 codex/tgsearch-batch-release，恢复树 C:/Users/123/.codex/worktrees/tgsearch-batch-release/tgbox。本批 #210–#217 已合并上线，生产源码 ed2dcff，部署与 main CI 成功；42 项线上检查及 21 个浏览器场景通过。详见该树 docs/search-quality/BATCH-RELEASE.md、STATE.md、MEMORY.md。未提交 AdSense 复审；原工作树用户修改保留。

2026-12-20，本批已合并部署并通过线上核验。生产源码ed2dcffd23235c24aa999975ec50d0b9ebf99c10，Worker版本2121f79d-59cb-4062-9097-53dd715e20db，[最终Web发布50634509027](https://github.com/forfreek/tgbox/actions/runs/50634509027)与[main CI50634508920](https://github.com/forfreek/tgbox/actions/runs/50634508920)均成功。

用户明确授权范围为A1 #210及内容/导航#211–#217，沿用现有流程发布tgbox-web。未执行AdSense复审、C8/A2/A3、Admin/Bot发布、生产迁移、配额或防护调整。原任务树及原A1工作树用户修改保留。

## 合并记录

八个原PR head CI均成功。内容链依依赖关系逐个改base=main、标ready、使用普通merge并校验expected head，无squash或强制推送。

| PR | 合并提交 |
| --- | --- |
| #211 | 17fed7218f6b8abf1805a26af734fe2e13ff50c4 |
| #212 | 76b0f67dc8d7d9e60d9e56fe679320814e363015 |
| #213 | fbd827508d6da36c78dc84b42d95285695eef9a8 |
| #214 | f222a95d94ec8f4b8a4bf42c6baaafa7da120f8f |
| #215 | 7091f93536d754b4bba7768439769988e59be3fb |
| #216 | efb9cf8ed4a49718744dec2ef5f773947e2884c7 |
| #217 | 82e05ec6b34f50e95ab3c3709c5154e5f60582d5 |
| #210 | ed2dcffd23235c24aa999975ec50d0b9ebf99c10 |

内容链先合至82e05ec，独立A1最后合入，避免重复解决平行文档冲突。原A1树有未提交内容，在C:/Users/123/.codex/worktrees/tgsearch-ad-release-resolution/tgbox、codex/tgsearch-ad-release-resolution处理；最初只有INDEX/STATE冲突，保留双方记录，页面代码自动合并。最终记录工作树C:/Users/123/.codex/worktrees/tgsearch-batch-release/tgbox，codex/tgsearch-batch-release，以实际main快进恢复；本次记录仅文档，不再次部署应用。

## 合并后验证

广告资格/排行/繁中/完整构建173项通过（202.31秒），含C7实际两跳与三语回链。pnpm check 11项成功，Astro379文件零错误/警告、2条既有提示。预期合并tree247d8c04与已解决treeebd38d14的apps/packages/scripts无源码差异，仅文档合并方式不同。统一LF仅为Windows全仓检查，不提交无关换行修改。

## 部署回执

内容先由[50632593286](https://github.com/forfreek/tgbox/actions/runs/50632593286)成功发布，版本92dea7b0-ef05-4d80-966d-d8dddf3c3c22，13:46:11Z。A1合并后最终版本2121f79d-59cb-4062-9097-53dd715e20db于2026-12-20T14:03:24Z（北京时间22:03）部署，随后现有流程成功暂存可信精选candidate，不手动激活、不把暂存记成激活。最终任务所有必要步骤成功。

现有流程正常读取D1/R2并维护dirty/发布确认，未单独运行迁移、修改资源或触发摘要推理。排队发布由平台按原并发规则替换，未取消正在运行的部署。

## 线上核验与边界

- 匿名HTTP共42项检查通过，包含三语首页、四篇三语正文、分类/总览/排行/详情、工具/随机页、预期404与英文教程兼容回退，以及两个地图和ads.txt。规范地址自指，四篇正文各用正确原生locale和三语互返，英文首页第四任务为真实英文找频道指南。
- Google地图200/application/xml、440个唯一地址；指南地图26项，新增三篇各三语的9个地址存在，缺译英文教程跳转不入图。地图读取可用不等于已收录，未重新提交GSC或更改索引范围。
- 独立无扩展Edge线上21场景：6个允许场景（3首页/3正文）各1脚本、1次请求、200；15个普通详情/分类/排行/跳转/错误场景均0脚本、0加载请求。ads.txt保持发布商授权记录，验证meta保留。没有验证真实广告填充、收入或AdSense获批。
- 实际英文首页360/390/768/1024/1279/1280/1440无溢出；繁中首页四个任务键盘可聚焦且无遮挡；关闭JS后三语四项入口存在，搜索指南可直接访问。目视核对生产390繁中与1280英文截图，结果是桌面Edge模拟，不冒充真实手机或全部浏览器验收。
- 初次内容阶段有两次连接超时，以及验证器错误要求noindex工具页必须有canonical；按GoPage实际契约修正检查，最终A1发布后42项均通过。未改变防护或用挑战页面冒充正常HTML。

原始HTTP、矩阵和发布核验记录保留本树.scratch/release/，线上截图在output/playwright/，不把整页截图、账号资料或原始构建快照提交公开仓库。

## 并行变更与后续

期间main另合入并行#218（428f794，首页精选保持已打开页面显示），A1首次正常merge因新增INDEX冲突405。同步main并保留双方文档与并行功能；#218 CI50633862686成功，同步后2文件Biome及24项广告资格单测通过。173项本地/全仓结果对应同步前版本；最终main CI及真实生产构建均成功，另做上述线上验证，没有声称重跑并行功能全部浏览器端到端。

本批交付结束，C8标签分页、A2推广/反馈风险核查、A3统计隐私仍后续独立推进；没有提交AdSense复审，不把上线成功当作审核或排名保证。后续按每页首次新版抓取观察搜索结果。
