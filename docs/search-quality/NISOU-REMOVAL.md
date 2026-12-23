# 搜索机器人文章移除你搜

2026-12-21 你搜文章删除已按授权发布：PR #228合入main，源码2ed6d88，Web部署50729425430成功，Worker版本e3f385ec-ce06-4657-82f6-b0e4a0e5c6bf。失败CI50728218513是旧head24eff2f的旧断言，修复head03fc509的CI50728686401成功。本地119项通过；正式三语文章及三语指南列表6项HTTP检查通过，含全文/SEO/FAQ结构化数据无你搜/nisou及原11.00%，其余数据、规范地址和语言入口保留。原用户修改保留，未动资源条目或Google后台。最新main CI仍后台运行，不等它继续。记录分支codex/tgsearch-nisou-removal-release，树C:/Users/123/.codex/worktrees/tgsearch-remove-nisou/tgbox；旧未部署段落为历史。

2026-12-21，站主要求从文章删除你搜相关内容，随后明确授权在最新CI通过后合并并部署三语文章。

## 范围与核验

三语 telegram-search-bots-review 正文移除你搜章节、开头推荐、准确度表格行、FAQ推荐和关键词；标题改为快搜、海搜与Argo，四工具计数与中文索引段的指代同步修订，更新时间改为12月21日。其余数据、文章slug、语言关系及资源条目不变，原始实测记录和历史项目文档保留。未删除站内nisou条目或修改生产数据。

首次本地构建118项通过、1项失败：原回归要求保留你搜的11.00%及详情链接。失败CI 50728218513对应旧head24eff2f，原因相同；03fc509已同步既有断言，验证三语生成HTML（含SEO和结构化数据）无你搜/nisou/11.00%，仍有其余五个比例与四个工具链接。完整构建119项通过（146.90秒）；首次生成的三份HTML独立检查亦通过。测试文件仅修改原有用例，不增加重复测试，不调低断言覆盖或超时。

2026-12-21站主指出CI失败时，最新CI50728686401仍在运行，随后在同一head03fc509成功；不是修复后同错重现。未重跑已通过测试或修改CI配置。

## 合并发布

[PR #228](https://github.com/forfreek/tgbox/pull/228)按授权普通merge，main源码2ed6d88ec14c7f8aa80bab8c60ab9b2a8bafacb3。现有Web流程[50729425430](https://github.com/forfreek/tgbox/actions/runs/50729425430)负责发布；源码和测试文件触发构建，不额外dispatch，不改D1数据、资源、配额、防护或Google后台。独立记录分支codex/tgsearch-nisou-removal-release，工作树C:/Users/123/.codex/worktrees/tgsearch-remove-nisou/tgbox。

本文首版记录时部署仍在运行，最终结果以下续记为准；原目录用户未提交修改保留。未提交AdSense复审，CMP/真实地区待办不因文章删除而完成。


正式核验原始结果在本树.scratch/live-removal-results.json。首版控制台中文显示因Windows输出编码乱码，核验实际以UTF-8解码页面并写入UTF-8 JSON，不把控制台显示当站点编码问题。六个地址均200；正文全HTML（含meta/FAQ JSON-LD）无删除对象。未复跑Telegram搜索、未删除原始证据，未发送生产搜索或反馈。
