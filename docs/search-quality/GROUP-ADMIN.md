# C4 群管理机器人使用指南

[草稿PR #214](https://github.com/forfreek/tgbox/pull/214)，实现93a6f28，依赖#213。2026-12-20已提交推送，未合并或部署；原工作树索引补恢复入口，已有修改保留。

2026-12-20。工作树 C:/Users/123/.codex/worktrees/tgsearch-group-admin-guide/tgbox，分支 codex/tgsearch-group-admin-guide，base=codex/tgsearch-rank-review（C3 #213/89f0764）。独立草稿PR沿#211→#212→#213顺序堆叠。未合并、未部署。

## 内容位置与增量

新增 /guides/telegram-group-admin-bots/，不是覆盖条目摘要。简体、台湾繁中、英文各有 apps/web/src/content/guides/{zh,zh-hant,en}/telegram-group-admin-bots.md 独立源。群管分类默认排序第一页增加入口；latest、其他分类不显示。指南索引、地图及语言关联由现有内容系统生成。

用户提醒摘要已经编辑过，已重新查看公开详情：Rose介绍验证、防刷屏、警告与自动回复，Shieldy已有防垃圾信息简介。本次保留这些摘要及其数据，不再次生成或更新。指南简述选择差异，主要补充权限用途、启用前提、重复入群的验证误判、试用和停用检查。机器人链接本站详情，外链只作官方资料出处。

## 授权与事实边界

没有授权测试群。之前搜索查询授权不延伸至建群、添加机器人、授予管理权或发群消息。按[计划](PLAN.md)C4允许的文档对照分支交付。没有最低权限实测清单，不报告拦截率、误拦率或长期体验，不以用户数评价效果。

| 2026-12-20核对来源 | 已确认的文档内容 | 正文边界 |
| --- | --- | --- |
| [Rose详情](https://tgsearch.app/detail/missrose_bot/)与[Shieldy详情](https://tgsearch.app/detail/shieldy_bot/) | 站内条目、已有简介 | 不修改摘要或语言标签，不当作实测证据 |
| [Rose入门](https://missrose.org/docs/getting-started/) | 功能范围、用户名、建议全部管理员权限 | 忠实保留权限建议，不声称只开删除/限制就够 |
| [Rose CAPTCHA](https://missrose.org/docs/anti-spam/captchas/) | captcha on/off、欢迎消息前提、同群已验证账号通常不必重复 | 说明设置与测试误判，不指导绕过验证 |
| [Shieldy项目](https://github.com/1inch/shieldy)及[帮助文本](https://github.com/1inch/shieldy/blob/master/src/helpers/localizations.ts) | 对应shieldy_bot，help/captcha/timeLimit/viewConfig/lock用途 | 参数按当前提示，没有声称已发送命令或托管版本一致 |
| [Telegram权限](https://core.telegram.org/bots/api#chatadministratorrights) | 删除、限制/封禁/解除、置顶、添加管理员分别授权 | 只作能力映射，不当作具体机器人的最低配置 |
| [Telegram隐私模式](https://core.telegram.org/bots/features#privacy-mode) | 管理员机器人可接收普通群消息 | 不推断厂商收集范围、保存期限或隐私行为 |

新Bot Features与旧FAQ的机器人间消息描述有时序差异，本稿不写“机器人永远看不到其他机器人的消息”。未推荐全踢、账号年龄封禁等规则，不为凑数增加未核验工具。

## 编辑审核

- 搜索意图为群管理工具选择、权限与入群验证设置。公开文档与编辑建议分清，不包装成实测排名。
- 台湾繁中使用群組、訊息、設定、帳號、指令、一般成員身分等当地词汇语序；三语事实边界一致，复用原生繁中保护机制。
- 检查列表是读者可执行的建议，不是本次结果。正常消息误拦、超时处理、缩减权限可用性、当前界面与命令响应尚未验证。
- 停用不声称自动恢复成员、找回删除消息或删除厂商保存数据。captcha off仅关闭CAPTCHA。
- 无虚构个人经历或截图；FAQ由frontmatter统一渲染。后续有测试群授权时可补实际权限页、普通成员验证、配置与停用检查截图，遮掉身份及群链接；当前不添加假图片或ALT。

## 实现及验证

- ui-bot-directory.ts增加可选入口词条，CategoryPage只在群管默认第一页显示，不改排序、推广、分页、DTO、筛选或索引资格。
- build.test.ts增加Rose/Shieldy合成条目用于内部链接验证，不能当作生产统计；覆盖原生三语正文、规范地址、互链、地图、索引去重及分类隔离。
- 排行/繁中单元与完整构建共146项通过（156.36秒）。全站内部链接与既有排行兼容通过。
- Astro检查375文件：零错误、零警告、两条既有提示。
- 目标Biome及diff检查通过，保留build.test.ts中既有一条警告及两条信息，不改无关代码。384个项目文档相对链接无缺失。提交前实时核对#213仍为未合并草稿，远端父分支仍89f0764。

没有真实浏览器/手机视觉或群内交互验收。不等待CI，不执行生产资源修改、摘要生成、配额调整或部署。下一节点C5中文设置教程，收到后续指示后单独交付。
