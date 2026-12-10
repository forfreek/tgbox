# 构建证明修补生产发布

发布记录草稿[PR #180](https://github.com/forfreek/tgbox/pull/180)，目标为forfreek/tgbox的main，核验无冲突。误投上游TGrpg/tgbox的#11已关闭、未合并；只纠正PR目标与导航，没有为其合并上游或改变生产状态。

核验日期：2026-12-11（Asia/Shanghai）。工作树 `C:/Users/123/.codex/worktrees/home-featured-proof-release/tgbox`，分支 `codex/home-featured-proof-release`，基线 main `ebf55e80e903dacd8d7426b5b39af400ad0b6753`。用户确认CI通过并同意前两步：顺序合并#178/#179、仅发布Web、验证隐藏构建身份和严格探针。未授权/执行本节点清单激活或模块/任务启用。

## 发布与版本

- #178普通合并提交 `3716075be80257456760a597f30d67ce3e16e06a`；#179普通合并提交 `ebf55e80e903dacd8d7426b5b39af400ad0b6753`。逐项锁定PR head，merge-tree及最终main文件树与用户已确认的候选 `9527866` 相同；未绕过GitHub保护，不删除恢复分支。
- 现有Web工作流 [48600117947](https://github.com/forfreek/tgbox/actions/runs/48600117947) 成功，源提交ebf55e8；实际部署 `8f7c96cf-6fee-4aa0-a468-db72db207c83`，100%版本 `6b75d515-3721-41d3-b3a4-e1937ce2eabc`，北京时间2026-12-11 01:04:24。沿用已有发布流程，不新增Worker/命名空间/依赖，不调用迁移。
- 本节点开始时Web为 `78f29afb-1367-406f-980c-40a290ddc1f5`，不是上一发布记录中的历史595942bd版本。保留实际前版作为关闭态回退候选；未执行回退，回退不能激活旧清单或恢复旧推荐。
- Admin仍版本 `15fe37ad-9e78-465e-8d08-c601091419e9`，Bot仍 `c2516a46-7f47-4bf5-b12e-716ef68b63ef`，部署ID均与本节点开始一致。Web运行绑定逐项保持。未重新发布Admin/Bot或更改AI设置/配额；AI设置前后读回完全相同。

## 实际构建与严格线上证明

下载同次成功工作流的 `featured-build-48600117947-1` 公开产物。manifest的buildRevision严格等于ebf55e8，构建ID为 `featured-c9a32bce-5451-4041-ae59-d6db0775d864`，包含6399份语言详情记录。清单文件2,435,204字节，SHA-256 `14af59d9f92305dd4d0f7e90321874ecc8c1de79fa25bb527527a5ee138d0f0b`。未将“从首页读回的任意ID”直接当成本次发布成功证明，也未逐页线上请求全部6399份详情。

- 使用实际 `parseManifest` 和 `probeFeaturedBuild` 对生产站点执行两轮三语探针，共6份完整200响应通过；构建ID/语言/canonical均匹配本次产物，WAF/重定向不会作为成功证明。Node使用已配置的系统代理及原生 `--use-env-proxy`，未改探针规则、站点网络或WAF。
- 另15项完整HTTP检查通过：三语首页唯一的section为空且hidden、构建/语言正确、canonical/hreflang/JSON-LD存在且no-store；五个语言/别名跳转307正确且查询参数保留；HEAD200无body；分类、Pagefind、sitemap、实际CSS/JS资产200；从manifest选取的已构建英文详情200。结果时间2026-12-11 01:07:21；结果JSON SHA-256 `0272a2f37a6fabbae6dfe37be5c5ae68663ad73dd3db02ede99f2fa5e821ad13`。
- 此验证只读取证明，不执行 `home-featured-confirm.ts --remote`，未暂存/激活D1清单、生成推荐或写精选KV。GitHub确认开关变量仍未设置，按工作流默认0处理。

## 配置及边界

开始时D1 revision=3，期间变为5；只读审计明确两次 `home_featured.rule` 保存对应revision4、5，未查询操作人信息。当前规则状态保留，不回滚或覆盖成旧revision。两次状态均generation=0、enabled=false、active_deployment=null，pending/已发布结果/租约为空。Admin执行开关仍0。

不能把后台规则保存审计当作本代理完成真实登录验收，也不能把探针成功当作已激活清单。本节点生产操作仅Web发布和既有工作流常规收尾；私有读回、公开manifest副本与辅助脚本位于仓库外 `C:/Users/123/tgbox-backups/2026-12-11-home-featured-release/proof-release/`，继承私有父目录保护，未提交配置/业务备份或凭证。

本节点只更新脱敏发布记录，未重跑#179开发阶段154项测试。实际检查为成功发布、两轮严格探针、另15项HTTP、配置/版本读回及文档链接/diff。当前没有启用后的生产CPU/KV账单/CWV数据，也没有新增Cache API。

## 下一步

修补生产验证门槛已完成。后续按明确授权放行真实详情清单确认，完成D1读回/活动指针证明后，再推进当前配置与规则下的首次推荐发布及三语实际卡片验收。模块、任务和清单确认本节点均保持关闭；真实认证、手机、禁用/撤销、Workers CPU/KV消耗及TTFB/LCP/CLS/INP继续保留。
