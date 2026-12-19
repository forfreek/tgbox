# 日常发布持续确认已启用

2026-12-19。用户在明确说明“长期启用CI候选暂存和Admin严格确认、推荐任务和展示保持关闭”后答复“好的”，授权本次持续运行。独立工作树 home-featured-confirm-always/tgbox，分支 codex/home-featured-confirm-always，基线main ba1dfea；#197/#198已普通合并。

## 实际开关操作

开启前：GitHub CANDIDATES=0/MANIFEST=0，Admin确认/诊断/推荐任务均0；D1 revision12、generation2、enabled=false、活动f2bf5ed7。Admin最新上传版本与唯一100%服务版本均7d65a6cd。

09:00:24 UTC通过现有Worker settings PATCH只覆盖HOME_FEATURED_CONFIRM_ENABLED=1，其他绑定按latest继承；开启前验证latest即当前100%版本，开启后其他绑定元数据规范化比较一致，未读取secret值。新Admin版本a944a733-8c7c-4ae3-b008-e5d8fae86b14，09:00:26读回确认1/诊断0/任务0。随后GitHub HOME_FEATURED_CANDIDATES_ENABLED设1并独立读回，旧HOME_FEATURED_MANIFEST_ENABLED保持0。

09:01:34再次独立GET及D1读回：确认1/诊断0/推荐任务0，D1 revision12/generation2/活动f2bf5ed7/精选false保持。没有推荐计算、KV写入或模块开放操作，不涉及AI配额、WAF、迁移、资源创建或额外Worker。确认后没有恢复这两个持续开关为0，因为本次授权是长期运行。

源码apps/admin/wrangler.jsonc同步确认默认值1，推荐任务/诊断仍0，避免后续部署从旧声明恢复关闭。此源码固化仍待本PR合并，线上settings已开启；不能把未合并配置说成已经发布的源码。Worker运行时对缺少/非1变量的默认拒绝逻辑和所有严格证明守卫未改。

## 触发与实际边界

后续正常Build & deploy在开启后的任务环境中读取CANDIDATES=1，校验同次静态产物/真实部署回执后暂存；现有五分钟Cron严格确认再CAS激活。缺少pending时只做原有有界查询；待确认构建不匹配时首页隐藏精选。它有正常的Cron/D1和发布期开销，不能称为零计算成本，但不增加常驻电脑或独立服务。

#198触发的50467965086在变量变更前已启动，现已success；开启开关不会重跑此前跳过的暂存步骤，也不会追认当前构建。09:01读回最近候选仍是原f2bf5ed7/confirmed/attempts1。因此没有宣称新开关已经完成下一次自动确认。遵守[MOBILE-REVIEW](MOBILE-REVIEW.md)的边界，不为验证额外触发全站构建；等待下一次正常发布产生候选，确认后才具备同构建撤销观察前提。原始暂存期限只作用于pending，不把它当作confirmed活动清单的寿命。

紧急暂停可将CI CANDIDATES设0停止新增、Admin CONFIRM设0停止消费；不关闭WAF、不改推荐配置/任务，已有正在执行的证明须依据租约/读回判断结果，不能假设开关立刻取消已启动任务。

## 必要验证

唯一运行声明变化为确认变量0→1及说明注释。使用已有依赖工作树对完全相同的Worker源码执行src/worker.test.ts：5项通过，覆盖独立Cron/确认/诊断/推荐边界；没有为配置节点重新安装依赖或运行全仓。对本树JSONC用TypeScript解析并断言worker名称/确认1/任务0/诊断0；Biome初次发现CRLF差异，已格式化并复查通过。生产设置独立读回通过，后续自动候选/确认尚待下一正常发布观察。

下一步：用户反馈本配置PR的CI后合并固化，沿用本次授权保留持续确认；等待正常构建并读回同次确认结果，再安排单独授权的短期撤销展示观察。真实手机验收仍未完成，不提前长期开放精选。
