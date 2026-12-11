# 探针诊断上线与受控环境确认

2026-12-11。工作树 `C:/Users/123/.codex/worktrees/home-featured-probe-release/tgbox`，分支 `codex/home-featured-probe-release`，main基线f65cc2f58e0dc2a02a1a48efcb927e221cf27c58。用户授权下一步：诊断上线并重试；随后明确选择保留Bot Fight Mode、调整确认执行环境。

## 诊断已经上线

#181最新e04b228的CI48710617327成功后，普通顺序合并#180/#181，逐项确认合并树等于候选树，无强制覆盖。仅Web发布[48711546213](https://github.com/forfreek/tgbox/actions/runs/48711546213)，实际100%版本b0a7ab3e-9b7d-48a3-af7d-ccbee938e17f，2026-12-11 12:14:59北京时间。Web部署成功，但严格确认返回 `/`: HTTP403、challenge=true、html=true；整条任务失败，不能称清单确认成功。

Cloudflare安全事件精确匹配2026-12-11T04:15:07Z、User-Agent tgbox-featured-receipt/1.0、路径/：action=managed_challenge、source=botFight、ruleId=bot_fight_mode。只读配置证实fight_mode=true；唯一自定义规则是已禁用的媒体域名skip。不是通过推测把所有403归因于WAF。[官方说明](https://developers.cloudflare.com/bots/get-started/bot-fight-mode/)指出Bot Fight Mode不能由普通WAF Skip/Page Rules豁免。

确认变量已恢复0；模块false、revision5/generation0、active_deployment=null、详情清单0。AI设置/精选配置与操作前逐项相同，Admin/Bot部署ID保持。未改WAF、Bot Fight Mode、DNS、Access或任何配额，未生成推荐、写精选KV或迁移。

## 用户选择与本次开发

保留Bot Fight Mode。CI继续构建/部署并输出真实证据，确认由能正常取得三语HTML的受控环境运行同一CLI，所有验证保持。新增打包步骤：原样复制Wrangler结构化部署输出，归档同次实际client静态文件及生成的server/wrangler.json，生成manifest/原始回执/归档的SHA256。已有artifact保留30日；verify_only不打包部署证据，失败部署不能伪造成功记录。没有导出.dev.vars、环境文件或server脚本；静态文件本来公开，生成配置来自仓库明文配置而非生产Secrets。

此改动尚未上线；失败的旧任务没有保存可转交的原始部署输出及完整文件，不能从日志/版本号拼造替代回执。须先上线本工作流修改并完成一次真实部署，再执行下面步骤。归档实际体积与受控环境的生产确认均未实测，不能预称已打通生产链路。

## 受控操作步骤

1. 核对成功部署任务来自forfreek/tgbox、明确的预期head SHA，下载该次`featured-build-RUN-ATTEMPT`到仓库外私有目录；核对manifest.buildRevision、SHA256清单及真实部署输出，不能混用不同任务或旧包。
2. 解压home-featured-static.tar.gz到私有目录；应得到client与server/wrangler.json。该归档由本项目受信工作流产生，不解压任意外部上传的归档。使用已有Cloudflare授权身份，核对主库/账号与项目配置。
3. 仅当前本机进程设置HOME_FEATURED_MANIFEST_ENABLED=1；需要时使用现有系统代理，不改站点规则、不伪造cf_clearance或更换验证结果。运行原有CLI：

```powershell
$env:HOME_FEATURED_MANIFEST_ENABLED='1'
node --use-env-proxy scripts/home-featured-confirm.ts --remote --manifest '<私有证据目录>/home-featured-manifest.json' --client '<解压目录>/client' --deployment-output '<私有证据目录>/home-featured-deploy.jsonl' --receipt '<私有证据目录>/confirmed.json'
```

4. CLI仍验证真实静态文件/哈希、Wrangler成功deploy记录、两轮三语严格线上证明，然后D1暂存/完整读回/CAS激活。结束后清理进程级开关，并比对本地回执/实际Web版本/D1活动ID与数量，确认模块与执行仍关闭；任何挑战/版本不匹配都停止。

本机一次成功确认不等于持续自动化已完成。每次后续静态发布都需要同等确认；未安排受控环境的持续执行前，不开放精选。新构建无法接受旧KV包，会安全隐藏，不能冒称全天候可用。本节点没有增加独立Worker、KV Namespace或第三方依赖；本机自动执行方式仍须后续设计/验收。

## 验证

原清单9项通过，另新增真实tar传输回归1项通过，共10项：解压后原校验器可验证文件，归档不含开发环境/服务端脚本，篡改详情后拒绝。脚本类型及变更格式/专题链接/diff另在STATE记录。不重跑上游154项；GitHub CI用户反馈，本工作流包尚未生产部署。

最终另有build-workflow两项通过，合计12项；scripts类型/TS格式/60链接/diff通过。命令：`node --test scripts/home-featured-manifest.test.ts`（原9项）、新增归档用例单独运行、`node --test scripts/build-workflow.test.ts`、`pnpm exec tsc -p scripts --noEmit`及变更TS的Biome。
