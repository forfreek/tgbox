# 列表卡片使用当前语言正文

核验日期：2026-12-06。用户反馈clipsaverhubbot详情页已显示简体改写正文，但卡片仍是英文Telegram简介。

## 原因与修补

`EntryCardCompact.astro`只调用`localizedDescription`，没有消费公开`aiSummary`；不是详情页正文被回退。详情页展开的“Telegram原始简介与译文”是来源对照，原文为英文且没有旧译文时仍可显示英文，不替代主正文。

卡片改为与详情页共用`approvedSummaryText`，遵守既有展示开关及三语完整性校验：有效公开正文按页面locale选择zh/hant/en，绝不因旧简介缺译文而跳过已有当前语言正文；无有效公开正文时才使用原有简介译文/原文回退。草稿、撤回和无效投影不作为公开内容。

覆盖复用此组件的首页、分类/标签/目录和详情页相关推荐。卡片只截取当前语言正文的开头（简繁120字符、英文240字符展示预算），不限制存储的完整人工正文；详情页仍显示全文。繁体卡片片段独立保护，不再OpenCC改写人工稿，也不阻止所在目录页标题、meta等正常繁体转换。原始数据字段、API/Mini App无简介卡片、Pagefind摘要策略不扩改。

## 验证与交付

三语构建回归覆盖首页/分类卡片、正确locale及lang、HTML转义、长度边界、展示关闭回退、详情页和原文对照、其他页面SEO及Pagefind。繁体单测检查卡片保护不会冻结整页metadata转换。浏览器检查使用本地Edge Playwright（Browser plugin not available），核对桌面/手机卡片、详情跳转及三语片段。

本节点独立PR，工作树`C:/Users/123/.codex/worktrees/manual-intro/tgbox`，分支`codex/manual-intro-card-language`，基线main `07182ac`。实际测试结果和PR/上线状态见STATE。修补只需网站构建发布，不需迁移、Admin、Bot、AI服务部署，不改变AI开关/额度，不生成或编辑生产业务正文。

2026-12-06 本地结果：31项专项、94项原构建及Web类型通过，Edge三语桌面/390px卡片、当前语言链接点击及截图验收通过。快速跳转有既有ViewTransition中断提示，卡片渲染无新增异常。独立PR #166，最新CI/发布状态以STATE及GitHub为准。
