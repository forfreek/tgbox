# 详情清单确认尝试与阻塞

后续用户要求再次重试：attempt3于2026-12-11 12:03:29同样首次严格探针拒绝，累计三次。Web实际版本21767581-f32a-435e-b658-460e16716132，部署edb2f7f5-7a49-44af-8dd4-907dc4c79d47；D1清单/详情仍0，revision5/generation0/enabled=false/active=null。确认变量已再次恢复0。下文“两次”为最初诊断节点历史；本次仅重跑旧main任务，#181诊断尚未上线，不宣称取得具体失败状态码。

2026-12-11，工作树 `C:/Users/123/.codex/worktrees/home-featured-manifest-release/tgbox`，分支 `codex/home-featured-manifest-release`，依赖#180/afa64d2。用户同意推进详情清单确认；本节点不启用精选模块或推荐执行。

## 实际结果

将forfreek/tgbox仓库变量HOME_FEATURED_MANIFEST_ENABLED设为1，手动运行既有[工作流48707510427](https://github.com/forfreek/tgbox/actions/runs/48707510427)，main ebf55e8。两次attempt均完成Web部署，但在Confirm featured detail deployment的首次严格探针失败，错误为Featured deployment probe refused；原日志未包含被拒路由、状态码及挑战标记，不能据此认定WAF或传播延迟。

第二次Web实际100%版本7f0e1e63-54a7-4cf8-a85c-ab58783658e5，部署222f5bb6-22e8-4eda-b2d6-605eb33fa51b，2026-12-11 11:47:30北京时间。没有回滚Web；已将确认变量恢复为显式0，避免后续日常构建持续因确认失败而不能收尾。未改变WAF、DNS、Access或验证规则。

本机使用既有系统代理及相同User-Agent/Cache-Control，对三语首页均收到HTML200且无cf-mitigated；这不能替代GitHub runner的部署证明。首次探针位于D1暂存之前，失败后远端再次核验：部署清单0、详情清单0、active_deployment=null，revision仍5、generation0、enabled=false、published_generation=null；Admin执行开关仍0。AI设置与操作前完全相同，Admin/Bot部署ID未变，没有推荐生成、精选KV写入或迁移。

私有操作前后读回和下载的公开manifest留在仓库外 `C:/Users/123/tgbox-backups/2026-12-11-home-featured-release/manifest-release/`，沿用父目录私有权限，不提交凭证/备份。

## 诊断修补与下一步

仅增强探针拒绝错误：记录公开路由、HTTP状态、是否存在挑战头、是否HTML；不输出响应正文、凭证或整份头。不修改任何放行条件、超时、重试或推荐逻辑。新增403挑战错误消息回归，包含不能泄露正文的精确消息断言。下一次真实确认需要先上线诊断，针对实际状态码修复可验证路径/执行环境后再运行；不能为放行关闭WAF或伪造部署回执。

清单脚本9项通过，其中增强的消息用例另单独复验通过，不重复计数；scripts类型、两个TS格式、专题链接与diff检查以STATE最终结果为准。本节点不重跑上游154项。清单激活目标尚未完成，不能打开精选；真实认证、手机和生产指标等后续门槛保留。
