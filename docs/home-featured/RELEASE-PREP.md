# 精选增量发布操作准备

2026-12-19只读核验，分支 codex/home-featured-release-prep，工作树 C:/Users/123/.codex/worktrees/home-featured-release-prep/tgbox，依赖 #188/59c7504。本节点未合并、未迁移、未部署、未改开关。

## 已核实的前置条件

main=add4611914bb3d1bd147206b73ee64753ce40449。#184 head03c4af5、#185 a7f6622、#187 c76f0ec、#188 59c7504，仍为依赖草稿链；用户已报告CI通过，本节点不等待/轮询CI。最终候选与main的merge-tree无冲突，树93d5e67ab07a1358b717c32d83122c209e51f1a2；这不是已经合并，执行前仍核对head。

Cloudflare只读API确认主D1迁移最新0037；deployments只有原5列，来源/父集列及removals表均不存在。control revision7、active featured-8357d65d-734b-4730-8004-0b9bfcbc09b5、enabled0。Admin HOME_FEATURED_JOBS_ENABLED=0，探针绑定未设置（代码按默认关闭）；仓库 HOME_FEATURED_MANIFEST_ENABLED=0。本次D1四条只读查询合计rows_read146/rows_written0，仅代表这次查询，不是模块计费结论。

Build & deploy在main代码push时自动运行，确认步骤受仓库变量0阻断。Admin仅runtime-deploy.yml手动target=admin，采用生成的dist/server/wrangler.json和--keep-vars；没有自动执行主库迁移。target=analytics-migrations明确属于另一数据库，禁止用于本次主库。

## 待明确授权后执行的顺序

1. 保存现有Worker版本、非秘密开关和D1控制行；在私有工作目录做主D1备份并确认可恢复。核对认证账号、主库ID426a1d23-bde7-42fc-a5ab-e76b3b408df5、权限及Git head，不打印密钥。只允许本节点0038/0039，存在任何额外待执行迁移则停下检查，不能顺带全部迁移。
2. 将#184、#185、#187、#188依次ready并普通合并到main。每次后续PR改base=main，核对差异和原head；不squash丢掉后续依赖、不强推、不--admin绕过检查。若GitHub要求CI，保留检查并由用户反馈。先前独立PR在非main分支上的merge不等于发布，必须核对实际base。
3. 合并引发的Web发布属于真实生产部署，需本次生产授权覆盖；确认仓库确认变量仍0，Admin任务/探针仍关闭。跟进实际发布成功，不把开发CI通过当发布成功。
4. 在干净main发布工作树安装锁定依赖，核对迁移列表后应用主库0038/0039。Wrangler已安装help确认migrations apply无按文件选择参数，会应用所有pending；不要伪造--name/--to。准备命令（此文件没有执行）：

```powershell
pnpm --dir apps/bot exec wrangler whoami
pnpm --dir apps/bot exec wrangler d1 migrations list DB --remote --config wrangler.jsonc
pnpm --dir apps/bot exec wrangler d1 migrations apply DB --remote --config wrangler.jsonc
```

5. 读回迁移表、两列/FK和removals表、control revision/active/enabled；迁移不得改变活动清单/配置。0038成功0039失败时停止部署，保留新增可空列，排查再执行剩余迁移，不从头重复ALTER或恢复全站数据库。
6. 使用原工作流发布Admin：

```powershell
gh workflow run runtime-deploy.yml --repo forfreek/tgbox --ref main -f target=admin
```

实际部署要跟进完成并检查部署版本、绑定原D1/KV、任务0/探针默认关闭、既有Cron及其他配置保持。--keep-vars保留线上设置，不把源文件0当线上值，需另读回验证。Bot本节点不部署。

## 最小上线验证与停止条件

迁移与Admin部署先保持精选关闭；查实际schema/control、Admin既有页面/鉴权及三语首页原功能是否正常。随后另行授权短时启用现有Admin探针，收集一次三语结果并恢复关闭；不更改Bot Fight/WAF，不新增runner/服务/资源。探针可达只是网络证据，不等于自动确认已经完成。

只有取得真实同次构建的文件、清单和成功部署回执后，才执行原CLI确认：

```powershell
# 仅在显式授权的确认进程中设置HOME_FEATURED_MANIFEST_ENABLED=1；不是永久开启仓库变量。
node scripts/home-featured-confirm.ts --remote --manifest '<同次清单路径>' --client '<同次解压目录/client>' --deployment-output '<同次原始部署记录路径>' --receipt '<私有回执路径>'
```

禁止用新构建日志替代丢失的产物。#185默认不导出大包，若仍需过渡本机确认，必须在同次真实手动部署显式传export_featured_evidence=true。每次新建/改动不是为了轮换推荐而触发全站构建。未完成可信CI暂存→Admin确认的代码闭环，不能承诺无人值守。

无变化复用和一处自然内容变化的真实确认留到证据齐全后核对：新部署元数据/来源或父集、变化行/删除标记、解析结果及活动revision正确；不为了测试改生产资源或人工伪造清单。性能规模压测、全仓回归仍待办，不扩大为阻塞此次保持关闭的发布。

## 回退

- 尚无复用/增量活动清单：保留0038/0039附加schema，可回退先前Admin二进制；不DROP表、不回滚业务数据。
- 活动清单已引用来源或父集：不得直接使用旧读取/清理脚本。保留新版，在真实新构建严格证明后用--full-snapshot建立完整自有清单，再按原CAS确认、核对来源/父集为空后回退旧Admin。该流程仍需真实产物、线上证明和授权，不是手工改active指针。
- 任一步失败均保持精选/推荐任务/自动确认关闭，记录真实失败；不扩大配额、不关Bot Fight、不改其他业务开关。

## 本节点验证范围

只有工作流/源码审查、只读生产schema/控制开关、远端PR与main核对、非破坏性merge-tree及已安装Wrangler help。没有重跑上游41项，没有把未运行的发布/回退写成通过。下一次授权只覆盖合并四PR、主库备份/0038/0039、自动Web发布及Admin部署并保持精选关闭；短时探针和实际清单确认可在后续独立节点授权。
