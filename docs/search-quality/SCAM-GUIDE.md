# Telegram 防诈骗指南

2026-12-22 防诈骗指南已按站主授权上线：#231、#232按顺序普通合并main，最终源码6e6a801be7ef52d4b6d478e7d816986fbd37caa9，Web部署51028551937成功（UTC 10:04:32，Worker版本4ccc77c3-2682-4307-bd27-66f3b2a93d1f），main CI51028551894及PR CI51028279877成功。22项正式HTTP检查全部通过：三语文章、首页/指南列表/群目录/AI分类/AI群详情入口及Google地图正常；旧三语AI指南404，新文章无末尾社区邀请段。发布记录分支codex/tgsearch-scam-release，工作树 C:/Users/123/.codex/worktrees/tgsearch-remove-ai-guide/tgbox，记录[草稿PR #233](https://github.com/forfreek/tgbox/pull/233)。下方未合并部署表述保留为历史。

2026-12-22 新增站主提供的三语 Telegram 防诈骗指南，slug telegram-scam-prevention，仅删除各稿末尾邀请社区分享的一段；原H1交由页面标题渲染，补充元数据和可点击来源链接，其余正文已逐字比对。替换原 AI 指南首页、群目录、AI分类及AI群详情入口，简繁英独立文案。沿用工作树 C:/Users/123/.codex/worktrees/tgsearch-remove-ai-guide/tgbox，新分支 codex/tgsearch-scam-guide，依赖删除节点草稿PR #231/1568d9d，独立[草稿PR #232](https://github.com/forfreek/tgbox/pull/232)；未合并部署。完整构建120项通过（167.43秒），Web类型383文件零错误警告、2项既有提示，三语正文逐字比对及diff检查通过。

## 来源与核验

正文来自站主本轮提供的三份稿件，不改写其余正文。文末“欢迎在社区分享”删除，未宣称存在相关社区。正文源文件位于 apps/web/src/content/guides/{zh,zh-hant,en}/telegram-scam-prevention.md。

2026-12-22只读核对 [Dr.Web官方介绍](https://free.drweb.cn/bots/) 中200MB、图像不分析及静默模式等说明，以及 [Telegram Stars条款](https://telegram.org/tos/stars) 中/paysupport、交易ID与投诉流程；与供稿相关段落一致。未进行机器人扫描或支付操作，非全面事实审查。

## 验收

构建回归验证三语文章、Article结构化数据、语言互链、指南列表、Google地图及原AI入口替换；旧AI指南仍不得生成。最终结果记录在STATE/MEMORY。


## 正式发布证据（2026-12-22）

- [Web部署51028551937](https://github.com/forfreek/tgbox/actions/runs/51028551937)、[main CI](https://github.com/forfreek/tgbox/actions/runs/51028551894)成功，部署日志明确记录上述版本。
- 三语新文章200、旧文章404；每语言首页、指南列表、群目录、AI分类与cherrystudioai详情5项入口200且链接新指南；Google地图含三语新URL且不含旧URL，共22项。文章规范地址及语言互链、200 MB与/paysupport正文、社区段落移除均通过。
- 原始HTTP结果及核验脚本在本工作树.scratch/scam-release/http.json、check.py（本地证据，不提交）；不是浏览器视觉或真实支付测试。
- 沿用现有发布流程，不修改配额或资源配置，不部署Bot/Admin，不提交AdSense复审。
