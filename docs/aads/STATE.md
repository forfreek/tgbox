# AADS 接入状态

核验日期：2026-12-01。

- 工作树 C:/Users/123/tgbox-aads；当前分支 codex/aads-inline-ad；基线 main d09d395（#98 已合并，07:45 UTC）。
- 最新用户要求替换顶部悬浮：删除共享布局 AadsSticky；普通 AadsAd 仅放首页热门榜/排行榜入口之后、新近收录之前，以及详情侧栏 DetailPromos 之后。三语言共用。
- 广告位 2463850 与 iframe 地址保留，按最新代码 display:block、70% 宽度；不再固定定位或包含关闭控件。
- 本节点草稿 PR #99 https://github.com/forfreek/tgbox/pull/99 ，代码 c5d903e；不自动合并部署，当前生产是否更新未核验。
- 实际验证：Biome 五文件通过（1 条原有 gtag arguments warning），git diff --check 通过；源码核对插入位置。按用户要求本次不跑完整构建/类型/浏览器流程。原静态构建断言已移除旧悬浮结构要求，本次未执行。
- 历史 #98 的 86/86 构建结果属于旧悬浮版本，不能当本次验收。广告填充和后台验证待上线后确认。

