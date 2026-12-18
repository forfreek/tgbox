# 增量架构保持关闭上线

2026-12-19。用户明确授权合并#184/#185/#187/#188、主库备份及0038/0039、合并触发的Web发布与Admin部署；精选保持关闭，不启用探针、不改Bot Fight。独立发布工作树 C:/Users/123/.codex/worktrees/home-featured-delta-release/tgbox，分支codex/home-featured-delta-release，发布main=3dde0495855bad48cccc050d7d2dd20f50663ebe。准备方案仍在草稿#189，不属于本次四个实现PR合并范围。

## 备份与迁移实际结果

Wrangler OAuth账号及d1/write权限核实，主库ID426a1d23-bde7-42fc-a5ab-e76b3b408df5。原整库export因FTS5被D1拒绝，未删除线上索引；改为导出全部普通业务表及迁移记录，独立读取FTS记录。派生FTS与普通表的捕获时点不同，不能称全库原子快照。普通表SQL30,651,535字节，SHA256 eb492341317b25e84d1db4309bb50b73ab2471b15f1dfee427a118e641721465。

私有目录 C:/Users/123/tgbox-backups/2026-12-19-home-featured-release/，权限仅当前用户/SYSTEM。表SQL和FTS重建后本地SQLite integrity_check=ok，entries2377/FTS2377/历史pages12813；control revision7、原active、enabled0一致。首次逐条磁盘恢复过慢，停止了仅本任务的恢复进程，部分restored.sqlite不是有效备份验证；最终有效产物restored-fast.sqlite采用本地事务恢复，backup-verification.json记录完整结果。没有上传业务备份/凭证/登录跳转信息。

0038和0039是仅有pending，主库原生migrations apply依次成功。API独立读回迁移表、page_source_id/page_parent_id和removals表；removals为空，revision7/generation0、active featured-8357d65d-734b-4730-8004-0b9bfcbc09b5和完整config_json与操作前一致。未导入任何新清单或生成/发布推荐。

## 合并与真实部署

普通merge，按原head核对后依次ready、后续base改main；没有强推/--admin绕过检查：

| PR | 合并提交 |
| --- | --- |
| #184 | 828da7b31ef9e7b761e69c61281edadbeee3f858 |
| #185 | 6c962498882ca4845d74bb3b7d84266cec1e6905 |
| #187 | a77e5f0b44decd5dde2eb79a413912b0ffe219b6 |
| #188 | 3dde0495855bad48cccc050d7d2dd20f50663ebe |

最终main树93d5e67ab07a1358b717c32d83122c209e51f1a2，与准备时merge-tree相同，不重跑上游41项。开发CI按用户反馈，没有等待开发CI；本节点跟进的是实际生产发布。

Web首轮50352532220成功。并发队列取消了中间任务及最终push50352641884；随后同main repository_dispatch50352963078成功但因dirty为空跳过构建/Deploy web。发现任务绿色不代表发布，纠正先前进度表述，不能把该任务当最终上线证据。明确workflow_dispatch强制正常代码发布（verify_only=false/export_featured_evidence=false）后，[最终Web50353815873](https://github.com/forfreek/tgbox/actions/runs/50353815873)实际Deploy web成功。未取消正在运行的任务，未改工作流、未为推荐轮换构建。

Web API版本c35b4a26-e21b-40c1-b40c-817e86169347，与本次真实deploy.jsonl一致；manifest buildRevision=3dde049、id featured-0cde355e-0c3c-48d8-821a-522018adedbc、6447语言详情。压缩artifact449468字节，只含2455078字节manifest和590字节原部署记录，无HTML大包/确认回执。这证明按需关闭大包已生效，不是同压缩格式对比或实际账单测量。仓库确认变量仍0，所以最新manifest未导入D1，原活动指针不变是预期行为。

原runtime工作流target=admin，[Admin50353242245](https://github.com/forfreek/tgbox/actions/runs/50353242245)成功；API与日志版本均为7015fef6-11b0-4008-a5f5-2aecaf62b9a1，百分比100%。两个HOME_FEATURED开关均0；原主D1/analytics D1/PUBLIC_CACHE绑定保持。Bot版本c2516a46-7f47-4bf5-b12e-716ef68b63ef保持，没有部署Bot，没有改安全配置、AI配额或安装常驻组件。

## 必要线上核验及限制

D1/schema/控制行、原始同次成功部署回执、API实际版本和工作流Deploy步骤已独立核验。Admin匿名请求返回现有登录保护302，不绕过鉴权，未称已完成登录后后台验收。Node直连HTTP超时，curl首次首页收到200但正文超时，不把部分HTML当完整验证；随后压缩请求的最终结果见STATE补记。

本节点没有重新执行清单确认、复用/增量生产写入演练，也未开启现有Admin探针。下一步短时探针验证三语可达性并恢复0，再开发可信CI暂存→Admin确认闭环；探针可达不能当自动确认完成。公开发布与精选开放分开，保持关闭。

全仓回归、生产回退演练、最大层数D1/CPU/存储实测、真实后台登录及三端验收保留待办。新发现的dirty-clean repository_dispatch替换pending push、进而跳过发布的队列风险另列后续修补，本次用明确强制代码发布完成授权目标。

2026-12-19 最终HTTP限制：Node直连超时；curl正常及压缩下载均未完整收齐正文（根首页收到200，Admin现有保护302）。不能声称三语完整HTML/隐藏标记/真实认证验收通过；发布步骤与版本/schema核验已完成，精选继续关闭，完整HTTP核验保留下一节点。

2026-12-19 补充HTTP完整复核通过：curl使用IPv4/HTTP1.1/压缩后三语GET均完整结束且退出0，HTTP200、HTML、无cf-mitigated，canonical均正确；唯一精选section隐藏，build均为featured-0cde355e-0c3c-48d8-821a-522018adedbc，与最终同次manifest一致。Admin302为现有登录保护，未绕过且不代表登录后验收。先前超时记录保留为历史，本项完整三语正文限制现已解除。HOME_FEATURED_CONFIRM_PROBE_ENABLED/JOBS均读回0；短时探针授权已询问，未收到前不修改生产。
