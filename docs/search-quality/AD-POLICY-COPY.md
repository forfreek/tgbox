# 广告候选与首页文案调整

核验日期：2026-12-26。基线 main cab7a4af0750e7679cbcc97824975013f3474236。

## 范围与依据

收录规则页提供平台投稿与管理规则，具有独立用途。本次作为广告范围的保守调整，将 `/guides/listing-requirements/` 及英文、繁体版本移出本站广告候选；不将该页认定为已证实的政策违规页面。正文、索引设置、canonical、语言关系及地图逻辑不变。保留 AdSense 站点验证元数据和 ads.txt。

首页三语说明可按关键词或分类浏览公开目录，通过自动检测与人工复核维护资料，并引导从详情页反馈问题。移除简体原有“确保收录内容的质量与可用性”等过强承诺，繁体采用台湾读者常用表达。依据现有目录、检测维护及详情反馈功能，不新增产品能力声明。

未修改推广、公告、CMP、其他指南、摘要或云资源。关闭本站广告候选不等于保证第三方同意管理系统不会请求广告相关服务。

## 实现与验收

- `apps/web/src/lib/adsense.ts`：规范化语言路径后排除收录规则页。
- `apps/web/src/lib/adsense.test.ts`：三语排除覆盖；正向样本使用仍存在的指南。
- `apps/web/test/build.test.ts`：三语生成HTML中无本站 adsbygoogle 脚本地址，同时保留验证元数据；原有收录规则正文、canonical、地图断言继续执行。
- `apps/web/src/i18n/ui-home.ts`：简体、英文、繁体首页简介同步调整。

已完成：修改的3个源文件Biome通过，构建测试文件按现有CRLF换行检查通过（1条既有warning、3条既有info）；git diff --check通过。pnpm typecheck的11个任务全部通过，Web为0错误、0警告、2条既有hint。

全仓pnpm check受Windows检出CRLF格式影响，在Biome阶段失败；未批量改动无关文件。首次复用旧工作树依赖时出现旧接口类型错误，已移除本树依赖junction并通过离线锁定安装建立本地依赖，纠正后完整typecheck通过；不属于源码故障。

首轮147项检查中146项通过，1项因既有测试仍匹配旧繁体首页简介而失败；已同步为新简介，完整重跑147项全部通过（27项广告资格单测、120项构建检查，2个测试文件通过）。广告排除、规则页正文与既有地图断言首轮均通过。

## 交付边界

工作树 `C:/Users/123/.codex/worktrees/tgsearch-ad-policy-copy/tgbox`，分支 `codex/tgsearch-ad-policy-copy`，草稿 [PR #249](https://github.com/forfreek/tgbox/pull/249)。未合并、未部署，不申请AdSense复审。上线浏览器和生产HTML核验待授权发布。下一项为防诈骗指南来源核查，尚未实施；真实欧洲地区CMP验证继续保留待办。
