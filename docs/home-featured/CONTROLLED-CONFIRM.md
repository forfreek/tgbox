# 受控环境首次详情清单确认

后续#183已合并发布，正式脚本新构建6408条确认成功；当前状态与用户关于常驻依赖的澄清见[CONFIRM-RELEASE](CONFIRM-RELEASE.md)/STATE。下文为首次6405条验证的历史记录。

2026-12-11（Asia/Shanghai）。工作树 `C:/Users/123/.codex/worktrees/home-featured-controlled-confirm/tgbox`，分支 `codex/home-featured-controlled-confirm`，main基线6d79bb34dc4f22b7f64c8463770bb740ac104306。用户确认#182通过并授权下一步；继续保留Bot Fight Mode，模块和推荐执行关闭。

## 发布与真实证据

#182按锁定head 1c66088普通合并，合并树与候选文件树相同；main为6d79bb3。现有Web[48714264672](https://github.com/forfreek/tgbox/actions/runs/48714264672)成功，下载其featured-build-48714264672-1真实产物，没有拼造deploy记录。仓库确认变量仍0，本机仅当前进程开启确认，结束即清理。

Wrangler4.132.0通过系统代理完成OAuth身份核验，目标账号152fd11a0e36927bf20f6fc9ab2bc4fa、主库426a1d23-bde7-42fc-a5ab-e76b3b408df5，d1(write)权限有效。最初直连刷新失败不能当作实际凭证失效；未复制/输出令牌值。下载改用系统代理后完成，归档162,664,225字节；整个GitHub artifact压缩大小163,137,989字节，后续应缩减为校验所需文件，不能认为当前体积已经优化。

| 文件 | SHA256 |
| --- | --- |
| home-featured-static.tar.gz | 94e78fb27949ad1a21ee334838a58d86e3e902ce986ea28be66caf8ee5d19a1b |
| home-featured-deploy.jsonl | 7c5af5a5593fa3540f3b5d055efb1d6723c7d2980bc5c82d1714ad3099744977 |
| home-featured-manifest.json | 6fe55335d3d2e0847fc25b1ae684bb713bac16be9176d1ed24e402f8f116b262 |

manifest源提交6d79bb3；原始部署输出匹配实际100% Web版本3acd472b-aca0-4987-a1b2-f27168e4575f。归档校验后解压到仓库外私有目录，不混用旧构建文件或回执。

## 实际暴露的问题及修补

首次本机确认完成6405条暂存，但解析远端SQL文件导入输出时失败：Wrangler --file即使带--json，也先输出`├ Checking…`进度，且导入返回的是执行统计，不是SQL内SELECT行。D1读回证明暂存已经提交、confirmed_at为空、active仍null；未谎称失败必然没有写入，也未删除暂存数据。

修补scripts/home-featured-confirm.ts：文件导入不解析stdout，只检查CLI退出状态；暂存后仍完整查询/比对清单，确认CAS执行后新增独立--command/--json查询活动指针和revision。所有写入都由后续权威读回验证，没有截取日志拼JSON、降低证明条件或直接回写active指针。此修补已在受控本机验证并用于本次确认，尚未合并到main。

## 成功确认与独立读回

修补后复用同次证据，原CLI依次校验实际静态文件/哈希、Wrangler成功deploy记录、两轮三语严格线上证明、D1暂存/完整读回与CAS；返回mode=remote、pages=6405。独立Cloudflare API读回与本地confirmed.json一致：

- 活动ID `featured-bd6c5cd8-4f67-4f16-96a4-bb8818f40c3c`，build_revision=6d79bb3，expected_count=actual_count=6405；en/zh/zh-hant各2135条。
- confirmed_at=1796964622717，revision5→6（清单切换栅栏），generation0，published_generation=null。配置JSON与操作前完全相同，仍enabled=false；用户规则未重置。
- 确认回执workerVersion与实际Web一致；三语首页另独立请求均200，构建ID一致，容器为空且hidden、canonical正确。
- Bot Fight Mode=true，Admin执行开关0，AI设置逐字段保持，Admin/Bot部署ID保持。没有生成推荐或写精选KV，没有迁移/资源创建/安全规则修改。

## 验证、资料与剩余门槛

脚本10项：初次全量9过/1个本地workerd fetch失败（含Windows UV_HANDLE_CLOSING）；原生CLI项单独复验通过，包括幂等重放。没有放宽超时/断言或把失败计作通过。scripts类型与变更TS格式通过；本次真实远端确认及独立D1/三语HTTP另单列，不冒称上游154项重跑。

证据、解压文件、身份前后读回与原始失败日志保留在仓库外私有目录 `C:/Users/123/tgbox-backups/2026-12-11-home-featured-release/controlled-confirm/`，继承原私有目录保护；只提交脱敏摘要，不提交归档、数据库/业务备份或凭证。依据项目固定版本help及[Wrangler D1参考](https://developers.cloudflare.com/workers/wrangler/commands/d1/)执行。

首次受控确认已经打通，但每次后续静态构建仍需要同等确认。持续执行自动化、真实认证/手机、禁用撤销及生产CPU/KV/CWV等未完成；精选保持关闭，不宣称功能整体已验收或可以全天候运行。
