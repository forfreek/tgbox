# 候选闭环受控上线与头像版本契约修补

2026-12-19。沿用用户已授权的受控上线，不开启精选/推荐任务、不改Bot Fight。工作树home-featured-avatar-proof/tgbox，codex/home-featured-avatar-proof，base main e745630。此节点包含实际发布结果和演练中发现的阻断修补；自动确认尚未验收通过。

## 已执行生产操作

#190 f0f4b7d、#191 b99bc7d、#192 7b9c49e、#193 e745630按核准head普通合并，未绕过检查。最终树104372ca89e99a00d4366e736dc9f1a2b78df39f与预检相同。

新备份采用普通表SQL+独立FTS，不删除线上FTS；私有目录 C:/Users/123/tgbox-backups/2026-12-19-home-featured-confirm-release/。SQL30774379字节，SHA256 b267a39e010412a2f6ccd758ed7372fb727549a66b5f5ccf9fba5f5f3182d255；本地恢复integrity_check=ok，entries/FTS2377、历史pages12813，原control revision7/enabled0。FTS与表捕获时间不同，不声称原子全库快照。

0040/0041是仅有pending，原生迁移均成功；API读回候选表含lease字段、队列初始为空，控制行不变。[Admin50441432527](https://github.com/forfreek/tgbox/actions/runs/50441432527)成功，新版本e87ec311-9c2c-4577-b16b-51976b035ec4，确认/诊断/任务均0。合并造成的排队Web任务由并发组替换；后续明确手动运行真实CI演练，不以仅绿色或跳过的任务代替部署。

短时设置CI HOME_FEATURED_CANDIDATES_ENABLED=1，[真实演练50441892815](https://github.com/forfreek/tgbox/actions/runs/50441892815)的Deploy web及Stage trusted featured candidate均成功；旧直接确认和大HTML包步骤跳过。监督流程finally已将CI候选变量恢复0，另行读回确认。原HOME_FEATURED_MANIFEST_ENABLED始终0。

同次artifact manifest/原始部署回执/candidate-staged回执一致：id featured-518850af-1fa3-418e-8fa3-d7bfc92d32a6，源码e745630，6273语言详情，Web8d9a5ae8-3492-43ef-b7b7-dd850b37b223；manifest SHA 0c5667748e1289bd6cdb43d55e31da97411d2561404390976cc4051614ffa2d6。D1候选pending/attempts0/expected revision7，未confirmed、未激活。新投影parent为原活动8357d65d，实际写变化行5586、删除标记189；5条重叠样本中title/category/categoryName/verified相同，avatar不同。这是长期旧基线后的较大差异，不冒充小增量/零写入或实际账单下降。

## 阻断原因及最小修补

真实新旧头像均带v参数。packages/snapshot/src/build-site-data.ts:210按现有avatarVersion输出 ?v=encodeURIComponent(version)；packages/core/src/refresh.ts:106生成16位十六进制版本。消费端原先无条件拒绝u.search，和生产者/现有公开头像契约不一致；该缺陷来自本次消费端代码。

在开启Admin消费前发现，不把必定失败的候选送去消耗重试。仅修改该条件：允许空query或唯一v参数，值为1—64位小写十六进制（涵盖当前16位及已有短版本fixture）。来源必须等于配置媒体源，路径仍只能为/avatars/<合法用户名>.jpg，FeaturedCard原协议/凭据/hash规则保留；额外参数、重复v、非十六进制值及跨来源拒绝。不是允许任意query。

必要回归20项通过：原13消费测试+7头像契约用例（当前版本、短版本、无版本、额外参数、重复v、恶意值、跨源）；合法值真实走6次证明并确认，非法值在网络前拒绝。Admin类型、2TS格式/diff通过。未跑全仓或重新打包部署；修补尚未上线，CI由用户通知，不轮询等待。

## 当前安全状态与恢复入口

独立API读回Admin CONFIRM_ENABLED/CONFIRM_PROBE_ENABLED/JOBS_ENABLED均0；精选enabled0、generation0、revision7及原active保持。候选仍pending/attempts0，将按30分钟有效期失效，不能手动延长、伪造证据或挪活动指针。未运行生产Admin消费，没有精选KV发布、没有启用模块，Bot Fight及配额未改。

下一步收到修补CI通过后直接沿用本次发布授权，合并修补、部署Admin并读回关闭，再使用同次新部署/证据重新演练候选→两轮严格证明→CAS；不能把旧candidate的build ID改成新部署。确认成功后把演练开关恢复0。真正无变化复用/自然小变化、性能/D1计量、后台认证/三端等待办保留，不以暂存成功宣称确认闭环通过。
