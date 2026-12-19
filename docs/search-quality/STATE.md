# TGsearch 收录与内容质量状态

2026-12-19 · 工作树 C:/Users/123/.codex/worktrees/tgsearch-google-sitemap/tgbox · 分支 codex/tgsearch-google-sitemap。
依赖 S1 [PR #205](https://github.com/forfreek/tgbox/pull/205)，基线 ae1fa70，S2 [草稿 PR #206](https://github.com/forfreek/tgbox/pull/206)，目标 codex/tgsearch-index-baseline。先按 #204、#205、本节点顺序交付。S1 的 GitHub CI 已核验成功。

## 当前交付

S1 已完成。S2 实现[单文件地图和语言关联](SITEMAP.md)，新增 /sitemap-google.xml，保留旧地图作迁移兼容。未执行生产部署或 S3 的 GSC 切换。广告配置仍等待正常构建生效，不修改广告、AI 配额、生产数据或资源。

## 验证

- sitemap XML 与现有 SEO 定向测试 2 文件共 64 项通过。
- pnpm check 通过，11 个工作区类型任务成功，保留既有警告和提示。
- 同一固定样本含 806 个 HTML、完整地图 458 个网址、Google 核心 68 个。与 S1 URL 集合无增减，S1 检查器报告零问题，原四条教程关联错误已清零。
- 第一轮构建回归 101 项通过，1 项因测试误把普通语言切换链接视为头部语言声明而失败。已限定 head，串行重跑 102 项全部通过，耗时 109.08 秒。包含新 Google 与所有旧地图跨构建字节稳定性验证。
- 新路由与页面头部已做源码审阅及构建验证，尚未核验线上 HTTP、Google 读取或实际索引。
- 私有基线和扫描报表不入库。原工作树用户修改保留。

下一节点 S3 需要本节点实际部署后才执行提交和切换。后续操作按授权推进。
