# Google 同意控制发布与线上验收

2026-12-21（Asia/Shanghai；部署 UTC 12 月 20 日）。用户授权合并发布并核验真实同意、拒绝和撤回。工作树 `C:/Users/123/.codex/worktrees/tgsearch-consent-release/tgbox`，分支 `codex/tgsearch-consent-release`。

## 已核验与发布

- 站主手动关闭 GA4 网站搜索、表单互动，以及 Google 标签“允许包括用户提供的数据”。后台只读复核确认：G-W1HK1VPSV1 对应 tgsearch，GTM-5VXM285L 的版本 2 已发布，工作区无待提交更改。该事实证明配置关闭，不推断此前实际传输过个人信息。未改站主 AdSense CMP 设置。
- #220、#221、#223、#224 按顺序普通 merge 到 main；#222 已在 #221 父分支中，不重复合并。四个 head 检查均通过；最终源码 `84b49dd59efb6445d7c6b7d46242c51175aa8e21`，[Web 部署 50682886290](https://github.com/forfreek/tgbox/actions/runs/50682886290)及 main CI 50682886315 成功。
- 原工作树用户未提交修改保留。仅发布现有 Web，沿用已有构建对 D1/R2 的读取、dirty 维护和可信精选 candidate 暂存，不新增资源、迁移、摘要推理、配额或防护变更，不部署 Bot/Admin，不提交 AdSense 复审。

## 真实 SDK 发现的时序问题及补丁

初次正式发布后，独立无扩展 Edge 在非适用地区使用官方 `?fc=alwaysshow&fctype=gdpr` 预览，真实 CMP 在显示弹窗前先返回地区不适用（四项 3），旧门禁因而加载了 GTM/广告并产生一次 GA4 页面事件。随后 cmpuishown 才将 GA 停用。不能将这次预览记为“未选择时无采集”；也不能据此推断真实 EEA 用户的初始状态。

补丁只在显式 GDPR 预览中禁止用 3 放行；正式用户同意 1 才放行，普通非适用地区仍沿用 3 的既有规则。另外，弹窗可见期间的数据就绪回调保持拒绝，不改变已记录的先前授权，完成选择后再判断是否撤回和刷新。没有用固定延时推测地区，也没有拦截真实 Google 网络请求制造通过结果。

本地 160 项通过（门禁 17、广告资格 24、完整构建 119；183.63 秒）；Web 类型检查 383 文件 0 错误/0 警告、2 条既有提示；两份改动代码 Biome 通过。初次借用依赖目录时 pnpm 自动安装门禁拒绝非交互清理，随后直接使用已有工具；首次构建缺包，补齐工作区依赖链接后完整重跑通过。未修改 lockfile 或依赖版本。

真实供应商预检使用线上 HTML，仅在独立浏览器内将 bootstrap 替换为本地补丁，Google CMP/GTM/AdSense 均真实响应、无供应商 mock。确认未选择阶段只有 CMP、无 GA Cookie；同意后四项 1，GTM/广告各加载一次，GA4 page_view 的地址为去参数的根页面。它是发布前预检，不冒充补丁已部署。最终线上结果待补丁发布后另记。

## 验收限制及恢复

当前测试出口不在 EEA；官方预览可强制显示 UI，但不伪装真实地理位置。使用官方队列/撤回 API 的预览结果与真实地域页脚展示分开记录。不声明广告填充或 AdSense 获批。首次 HTTP 矩阵误用夹具 techdaily 地址返回真实 404，随后从首页选择真实条目；一次无浏览器 User-Agent 的请求被防护 403，未改防护、未把挑战页当正常内容。

证据保存在本树 `.scratch/` 和 `output/playwright/`，不公开 Cookie 值、账号邮箱或用户级分析。后续若出错优先保持拒绝，不能恢复不必要的自动采集作为回退。

技术依据：[Google Privacy & Messaging API](https://developers.google.com/funding-choices/fc-api-docs)，包括官方预览参数与受支持回调队列。
