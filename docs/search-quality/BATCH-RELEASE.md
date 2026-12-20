# 本批内容、导航与广告资格发布

2026-12-20。用户明确授权推送部署已完成部分，范围为A1 #210及内容/导航#211–#217，使用现有Build & deploy流程发布tgbox-web。未授权或执行AdSense复审、C8/A2/A3、Admin/Bot发布、生产迁移、配额或防护调整。原工作树用户修改保留。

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

内容链最终main=82e05ec6b34f50e95ab3c3709c5154e5f60582d5。A1保持独立最后合入，避免在各内容节点重复解决平行文档冲突。原A1树有未提交内容，改在C:/Users/123/.codex/worktrees/tgsearch-ad-release-resolution/tgbox、codex/tgsearch-ad-release-resolution处理，基于03aef7f合入已发布内容main；只有INDEX/STATE冲突，保留双方记录，页面代码自动合并。

## 合并后验证

广告资格/排行/繁中/完整构建173项通过（202.31秒），含C7实际两跳与三语回链。pnpm check 11项成功，Astro379文件零错误/警告、2条既有提示。预期合并tree247d8c04与已解决treeebd38d14的apps/packages/scripts无源码差异，仅文档合并方式不同。统一LF仅为Windows全仓检查，不提交无关换行修改。

## 已完成的内容部署

[Web发布50632593286](https://github.com/forfreek/tgbox/actions/runs/50632593286)成功，Worker版本92dea7b0-ef05-4d80-966d-d8dddf3c3c22，2026-12-20T13:46:11Z。13:46匿名读回首页200且有四项任务入口，Google地图200/application/xml、440个唯一地址，新增三篇指南各三语共9个地址已逐项确认；ads.txt200且发布商保留。这是内容批次发布证据，A1最终发布尚待记录。

现有流程正常读取D1/R2并维护dirty/发布确认，未单独运行迁移、修改资源或触发摘要推理。排队发布由平台按原并发规则替换，未取消正在运行的部署。

## 待完成

发布期间main另合入并行#218（428f794，首页精选保持已打开页面显示），导致#210第一次正常merge返回405文档冲突。同步最新main，只新增INDEX冲突并保留双方，不改并行功能。#218 head CI50633862686成功；同步后两文件Biome及24项广告资格单测通过。前述173项/全仓结果对应同步前的合并态，不冒称已重跑完整端到端。最终正常构建仍负责验证最新main全部页面。

A1已通过本地合并回归，待推送原#210、正常合并与Web最终发布。随后读取最终回执，核对三语内容、语言关联、地图、广告脚本资格和真实线上浏览器网络；当前不能把A1待发布写成已生效，不把脚本加载等同广告填充或获批。最终结果继续在本文件、STATE/MEMORY/PLAN/INDEX记录，C8/A2/A3后续独立推进。
