# 确认修补上线与现有Admin只读探针

2026-12-11。复用独立工作树 `C:/Users/123/.codex/worktrees/home-featured-controlled-confirm/tgbox`，新记录分支 `codex/home-featured-confirm-release`，基线main94a634758a03095f235aa37103af36c98ea78a23；保留原记录分支历史。用户确认#183 CI通过，继续发布修补。

## 已执行与实际验证

- #183按head d7db6a9普通合并；merge-tree与候选树相同，实际main94a6347。Web[48718335870](https://github.com/forfreek/tgbox/actions/runs/48718335870)成功，原导入/查询分离修补现已在main。
- 下载同次真实artifact，三份SHA全部匹配，manifest源提交94a6347，Wrangler成功部署回执与实际Web版本7f05c943-bc60-4687-98bd-0f9edbc695d1一致。只解压确认所需首页/详情目录和生成配置；下载归档仍162,725,468字节，不能称包体已缩减。
- 受控本机运行合并后的原CLI，一次完成本次6408条确认，未重现导入结果解析错误；仍验证真实文件/哈希、部署原始记录、两轮三语线上证明、完整D1读回和CAS，没有放宽任何校验。
- 独立API读回active=featured-8357d65d-734b-4730-8004-0b9bfcbc09b5、expected=6408、三语各2136，confirmed_at=1796966116839，revision6→7、generation0、published_generation=null。回执、实际Web版本、D1一致；三语首页另独立200、构建ID正确、空hidden容器/canonical正确。
- Bot Fight Mode=true，模块配置false，Admin执行0，仓库确认变量0；AI设置/用户配置与操作前一致，Admin/Bot部署ID保持。没有生成推荐、写精选KV、改变安全规则或安装后台组件。

| 文件 | SHA256 |
| --- | --- |
| home-featured-static.tar.gz | a750e1ba3049769bad9169b9986470a822278fdfa67bf5ac1c810510b0f51605 |
| home-featured-deploy.jsonl | f038ed887ab68a173ec1f33a32eca6d053fc294e0d1b3ed8fc706b900b0f4e93 |
| home-featured-manifest.json | 6107be15a903790118c2ea9986078bc87f601d60cf2a8f979dc4d2c61daebfd2 |

原始产物、日志及私有操作前后读回保留在仓库外 `C:/Users/123/tgbox-backups/2026-12-11-home-featured-release/controlled-confirm/post-183/`，继承私有父目录保护，未提交业务备份/凭证/归档。本次发布验证未重跑上游10项；另开发下述Admin只读诊断，尚未部署，两部分测试/状态分别记录。

## 长期方案尚未闭环

用户询问“模块需要常驻环境？”后，明确澄清：精选计算和展示的既定运行位置仍是现有Admin Worker/Cron、D1、KV、Web Worker；不应把常驻本机或额外服务器当作既定新增依赖。现在本机承接的是因GitHub runner被Bot Fight挑战而未自动完成的部署确认，属于过渡验证。若长期沿用，机器离线时确认会停，后续新构建会安全隐藏精选；这不是已完成的无人值守方案。

当前仓库自托管runner数量0；用户没有选择或授权安装任何runner、计划任务或后台常驻程序。本节点没有进行这些操作。前期“需要常驻环境”的表述没有充分区分模块本身与未闭环的确认环节，不能继续默认为用户接受新运行依赖。

## 现有Admin只读诊断已开发，尚未部署

新增home-featured-access-probe及独立非秘密变量HOME_FEATURED_CONFIRM_PROBE_ENABLED，源配置默认0，类型通过原Wrangler生成。只复用现有五分钟Cron，未增加Cron表达式、Worker或访客接口；推荐/搜索分支保持。

独立开关为1、SITE_URL精确为https://tgsearch.app才请求三个公开规范首页：原UA/Cache-Control、manual redirect，每请求8秒截止、每HTML最多2MiB，取消超限/错误响应。报告状态码、挑战存在性、HTML类型、构建容器/语言及canonical，不记录正文/私有错误。Admin不访问D1/KV绑定；这些公开HTTP仍经过Web消费链，每首页至多一个KV读取，不能称总KV消耗0。默认关闭时无探针网络请求。

这只是网络诊断，不是部署证明：不输入可信artifact、不比对预期部署ID，不写D1/激活/发布。reachable不能当清单确认成功。下一步上线Admin保持0，再经授权短期开启、读取云端结果并恢复0，当前云端可达性未实测。

本地Admin23文件180项通过（新增探针8项、Cron门禁1项）；受影响12项复验，不重复相加。覆盖默认关闭/非法来源无网络、固定路径/参数、挑战/重定向/非HTML/错误canonical/缺标识拒绝、超限取消和不泄露错误；成功用例设D1/KV抛错哨兵。Admin类型/构建通过，生成配置探针0/推荐0、原两个Cron、单KV不变；既有TanStack弃用/包体提示保留。无新依赖/Worker/Namespace/本机任务/runner。

## 后续完整确认链路评估

1. 先验证现有Admin Worker从同zone对三个公开规范首页发起原参数fetch时，是否得到完整正常HTML，而不是Bot Fight挑战。不新增Worker、访客API或D1读取，不为探针提供特殊HTML。现有Admin已有五分钟Cron，但当前没有集成确认逻辑。
2. 不能用“同zone子请求不执行普通WAF规则”直接推断Bot Fight可达；[官方互操作说明](https://developers.cloudflare.com/waf/feature-interoperability/)也明确Bot Fight在Ruleset Engine之外。必须用真实Admin执行位置的证据判断可行性，当前未实测，不承诺已可自动绕过挑战。
3. 若可行，设计CI校验实际文件/成功部署记录后仅暂存非活动候选；Admin负责严格线上证明、完整读回与CAS确认。须补可信证据传递、旧任务/并发栅栏、绑定当前构建、安全拒绝、CPU/D1成本及失败重试，不能只移动active指针或取消证明。
4. 若不可行，整理验证结果和可选方案供用户决定；不擅自升级付费套餐、关闭Bot Fight或安装外部常驻组件。

在持续自动确认、真实认证/手机、撤销及生产指标门槛完成前，精选保持关闭。本节点只证明正式确认脚本可在受控本机完成真实新构建确认。
