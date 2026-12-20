# TGsearch 收录与内容质量状态

2026-12-20 · 工作树 C:/Users/123/.codex/worktrees/tgsearch-ad-eligibility/tgbox · 分支 codex/tgsearch-ad-eligibility，基于 e3aaa04，A1 [草稿 PR #210](https://github.com/forfreek/tgbox/pull/210)，依赖记录 #209。

S3 已完成生产发布、GSC 新地图成功读取431、旧提交和旧路由退役，实际记录见 RELEASE.md 和 CLEANUP.md。最终记录 PR #209 尚独立保留。

A1 已实现广告脚本按页面明确启用，验证与加载分离，见[交付](ADSENSE.md)。保留首页和正文指南，其余模板默认关闭。24 项单测、103 项构建、pnpm check 和 12 场景独立浏览器网络验证通过。源码未部署，未操作 AdSense 后台或提交复审。

CI 不阻塞后续开发，合并发布仍核对对应结果。下一步推进 A2 与 C1 实测。用户已授权通过 Telegram 向 5 个公开机器人发送 10 个公开测试词，共最多 50 次查询，不发群消息或上传文件。记录公开结果，遵守限流与验证，不虚构失败或缺失样本。

A1 独立交付 [PR #210](https://github.com/forfreek/tgbox/pull/210)，未部署，CI后台运行。
