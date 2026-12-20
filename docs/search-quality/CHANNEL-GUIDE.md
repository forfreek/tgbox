# C6 现有找频道指南修订

[草稿PR #215](https://github.com/forfreek/tgbox/pull/215)，实现c81aac4，base=#214/066d660。提交推送完成，原入口补恢复位置；未合并或部署。

2026-12-20。工作树 C:/Users/123/.codex/worktrees/tgsearch-channel-guide/tgbox，分支codex/tgsearch-channel-guide，base=codex/tgsearch-group-admin-guide（C4 #214/066d660）。用户指出C5中文设置已经在指南内，明确跳过重复新增；没有将此视为C5实机验收通过。C5隔离树未修改文件、未提交。本节点只修订已有 /guides/find-telegram-channels/，不新增同主题URL，不覆盖条目摘要。

## 内容增量

- 简中与英文保留原指南主体，只更新两个旧例子及反馈办法；繁中增加独立台湾稿，替代旧文的字形转换回退。保留原发布日2026-09-15，实质修订日2026-12-20驱动HTML、Article与地图lastmod，不用构建时间。
- Telegram Tips：具体GIF/投票消息展示用途判断；20条目录样本跨2026年3月7日至10月16日，明确不是完整最新时间线，不能认定之后停更或据此估算最近一周频率。
- Cocoon：纠正旧文只说原始简介为空的表达，现在有编辑简介，但未展示单独原始简介。由目录样本提及项目站，再核项目站反向指向cocoon，展示实际来源检查路径。
- 一条样本无正文不等于原帖空白或垃圾；增长破折号不当零增长；776.1%是目录当次读数，不等于独立读者比例，不用来评分或指控刷量。
- 原有分类/排行/指南内链保留，增加AI频道分类及现有“报告失效/回報失效/Report unavailable”操作说明。其他问题选项按ui-report源码实际文案，不新建举报功能或发送报告。

## 可复核公开记录

两张详情由本机HTTP直接读取，均200；网页检索缓存telegramtips约两周前，数字已漂移，因此本文采用同一次本机读回的HTML，而非混用缓存统计。原始HTML暂存系统临时目录tgsearch-c6-vvehbl56，不作为运行依赖或将整页第三方内容提交仓库。

| 来源 | 本次记录 | 边界 |
| --- | --- | --- |
| [Telegram Tips本站详情](https://tgsearch.app/detail/telegramtips/) | 20条，post557–576；2026-03-07T03:30:45Z至2026-10-16T16:47:51Z；558为GIF说明、562为投票；存在原始简介展开区 | 记录说明来自目录采样，未声称已经照做或覆盖全部最新帖子 |
| [Cocoon本站详情](https://tgsearch.app/detail/cocoon/) | 编辑简介存在，无data-original-description；3条post10/11/12，2025-10-29至11-30，其中11没有正文；12提及cocoon.org | 未通过目录缺失推断原始频道真的没内容 |
| [Cocoon项目站](https://cocoon.org/) | Socials/Telegram指向t.me/cocoon，跟随打开匹配用户名 | 仅确认该次公开链接关系，不验证项目所有技术或商业承诺 |
| Cocoon同次目录统计 | 订阅168,325；三条views 1,720,000/1,750,000/449,000；平均1,306,333；除订阅人数并保留一位小数为776.1%；近30天增长破折号 | 只作读取样本示例，不动态硬编码到条目或排名 |
| [Telegram频道FAQ](https://telegram.org/faq_channels) | 公开用户名可搜索；阅读包含转发、近似且可重复计数 | 不把阅读数等同不重复人数或当前订阅者覆盖率 |
| [公开帖子搜索公告](https://telegram.org/blog/post-search-story-albums-and-more) | 2025-07-31最初向Premium开放 | 原文保持历史时间限定，不宣称当前所有用户可用 |

公开原帖网页只成功读到Telegram嵌入占位（558、12），s/与embed读取失败；不冒充已经独立读到原帖正文、当前最新贴文或确认教程操作有效。没有登录、订阅、发消息或执行任何Telegram账号操作。

## 源码审核与验收

DetailPage.astro区分approvedIntro和原始description，DetailPosts.astro列出实际posts；post-reach.ts按有views样本计算均值，至少3条，再除members。以上只读用于解释实际展示，未修改统计算法。ui-report.ts确认回报入口、其他问题选项；未提交反馈。

build.test.ts核对三份独立正文的语言标记、既有站内链接、日期与数据限制、真实项目出处、Article日期及三语地图lastmod、指南索引不重复。旧日期断言同步修订；缺译教程回退仍保留。没有新增生产数据或合成fixture。

繁中单元与完整构建127项通过（138.13秒），覆盖全部生成内链及指南语言/地图关系。Astro375文件零错误、零警告、2条既有提示。不重复运行与本文无关的排名单元。目标Biome通过（既有1警告/2信息）、diff通过、391个项目文档相对链接无缺失。提交前核对父#214仍为未合并草稿，远端066d660与本树父提交一致。没有真实手机或浏览器视觉验收，不等待CI、未合并部署，不承诺排名、收录或AdSense结果。
