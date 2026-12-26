# 收录数量说明指南

日期：2026-12-26。基线 main ecafd4690a5f6d5f21cd56f7ea06ea844ba0f4d2。

## 内容与入口

用户直接提供三语正式稿，以站主对自身审核与维护实践的陈述为事实来源，不添加外部资料、统计数据、FAQ或搜索排名承诺。稿件保留原有段落、语气及结尾加粗说明；三个加粗章节标题改为H2，文章标题由现有模板输出唯一H1。

英文末句原为“quality should never come at the expense of growth targets”，与中文质量优先的本意相反，本次仅将其更正为“growth should never come at the expense of quality”，已在会话中说明。繁体使用用户提供的独立稿，不以简体机器转换稿替代。

统一slug为 `why-fewer-listings`，路径：

- `/guides/why-fewer-listings/`
- `/zh-hant/guides/why-fewer-listings/`
- `/en/guides/why-fewer-listings/`

沿用现有文章模板、Article结构化数据及内容集合，补齐三语title、description、keywords和2026-12-26发布日期。首页复用GuideLinks指南链接区，入口文案分别为“为什么收录的条目不多？”、“為什麼收錄的項目不多？”和“Why fewer listings?”；保留快搜原先优先位置。指南列表、语言切换、Google地图和指南地图沿用内容集合自动生成。不新建首页区块或修改推广、公告、广告/CMP配置。

## 验证

实际构建121项检查全部通过，包括新文章三语正文与入口、canonical、hreflang及双地图。修改文件Biome通过，保留构建测试文件原有1条warning和3条info；git diff --check通过。类型检查首轮发现新增测试数组需显式只读元组类型，已补as const（仅类型声明，不改变运行时逻辑），复核Web类型检查通过：383文件，0错误、0警告、2条既有hint。未重复运行全仓pnpm check，完整检查由CI执行。扩展现有构建测试覆盖三语独立正文、唯一H1、章节层级、首页与指南列表入口、自canonical、无noindex、三语hreflang及两张地图，更新首页入口列表与指南列表顺序断言。

## 初次交付边界（发布前历史快照）

工作树 C:/Users/123/.codex/worktrees/tgsearch-listing-quality/tgbox，分支codex/tgsearch-listing-quality。独立草稿[PR #251](https://github.com/forfreek/tgbox/pull/251)，未合并部署，未操作GSC或提交AdSense复审。生产HTML与浏览器验收待授权发布。本节点不涉及防诈骗指南修改，用户已明确保留其定稿。


## 发布记录（2026-12-26）

2026-12-26 PR #251已按用户“推送部署”授权合并，main源码2e36a7ffea7f0dea0e0bd6ba57548b0552d0b69c；PR CI51952638445成功，Web51952825664成功，Worker版本c7060443-944f-4e2f-9b2c-e2ce1b1b6251。11项标准HTTP检查全部通过：三语首页/指南列表入口、三语文章正文/唯一H1/Article结构化数据/自canonical/hreflang/无noindex及Google与指南地图保留新三语URL。发布记录分支codex/tgsearch-listing-quality-release，工作树C:/Users/123/.codex/worktrees/tgsearch-listing-quality/tgbox。

正式URL核验为生产HTTP与原始HTML检查，未新增浏览器交互或视口截图验收。英文结尾修正亦已在线验证。未操作GSC或申请AdSense复审，不将上线等同于Google已抓取或收录。main CI51952825601在记录时仍运行中，未等待；本PR CI及正式部署均成功。

发布记录草稿[PR #252](https://github.com/forfreek/tgbox/pull/252)，仅文档，尚未合并。
