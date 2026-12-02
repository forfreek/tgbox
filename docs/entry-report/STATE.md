# 内容失效反馈集成验证状态

核验日期2026-12-03（Asia/Shanghai）。

- 工作树C:/Users/123/tgbox-entry-report-integration，分支codex/entry-report-integration，基线#119的b746447，本地合入main7504dda得到69a9ef8。独立草稿[PR #120](https://github.com/forfreek/tgbox/pull/120)，base=codex/entry-report-preflight，记录首提交49640d0。
- 用户授权隔离集成验证；没有合并GitHub PR、变更生产main、迁移、设置资源/Secret、部署或发送真实消息。#117仍关闭。
- main已有广告移除与反馈入口/交互加载契约已同时保留，详情/构建断言/索引自动合并无文本冲突。迁移0029—0033和CI稳定性修补保持；没有调高配额或增加容器。
- 本地验证已完成：全仓类型11/11、非Web10包全部成功（0缓存命中）、修补后Web构建90、Web analytics/API39、反馈E2E15、脚本21、Admin构建及lint/Biome通过。首次全仓命令因链接检查超时中止，修补b19c879及补跑记录详见INTEGRATION；搜索相关5项原有opt-in基准跳过不计通过。Linux CI另核验，不能用前置6135b44 CI代替本分支。
- 集成范围与验证口径见[INTEGRATION](INTEGRATION.md)，操作边界见[PREFLIGHT](PREFLIGHT.md)和[RELEASE](RELEASE.md)。main合并会自动部署Web，因此本地集成通过仍不等于获得合并/部署授权。

## 下一步

集成SHA的本地验证及记录已完成，#120当前尚无Linux run，仍需补齐该门槛。生产CPU/持续峰值清理和消息积压、真实widget/CSP、Telegram三端、备份/迁移窗口仍未放行；实际操作须有明确授权。

步骤[PLAN](PLAN.md)，决策[MEMORY](MEMORY.md)。

2026-12-03集成首轮：全仓类型11/11、Admin本地生产构建通过；全仓测试在Web检查阶段因全站内部链接用例5秒超时停止（其余Web458项通过），并非已发现断链。已将不可变构建产物的目标existsSync结果按路径缓存，仍逐页检查全部链接并保留原超时/断言；复跑与E2E进行中，后续包和Linux检查待补。

2026-12-03集成本地最终结果：b19c879的非Web10包（1197项/4原有跳过）、Web原369成功+构建90修补复跑成功、Web analytics/API39/1原有跳过、反馈E2E15、脚本21、全仓类型11/11、Admin构建、lint/修改文件Biome通过；首轮中断与补跑未抹去。#120仍无Linux记录，生产未放行。
