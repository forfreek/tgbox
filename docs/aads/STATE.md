# AADS / Adsterra 移除状态

核验日期：2026-12-04。

- 工作树 C:/Users/123/tgbox-remove-ads；分支 codex/remove-aads-adsterra；基线 origin/main 207307a。
- 按用户授权删除 AadsAd、AdsterraBanner、AdsterraRectangle：首页和详情页三语均移除，并删除首页广告专用留白。
- 站内 HomePromos / DetailPromos 及运营推广配置保持。
- 静态构建测试改为扫描全部生成 HTML，检查两家广告域名、ID、脚本配置不存在，并确认三语站内推广仍输出。
- Biome 三文件检查通过；git diff --check 通过；源码审查及 src/public 广告残留搜索通过。
- Astro 类型检查：352 文件，0 errors / 0 warnings，1 个既有 keyCode hint。
- 构建回归 94/94 通过（174.56 秒），含全 HTML 残留断言与三语推广保留检查。浏览器视觉与生产未验证。
- 独立草稿 PR 交付后等待合并/发布授权；未合并、未部署、未修改广告商账户。

历史接入方案见 MEMORY.md；此前工作树和 PR 状态属于旧记录。

独立草稿 PR #136：https://github.com/forfreek/tgbox/pull/136 ，代码7a12767。GitHub CI 状态待核验，本地结果如上。
