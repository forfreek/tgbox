# AADS 接入状态

核验日期：2026-12-01。

- 工作树 C:/Users/123/tgbox-aads；分支 codex/aads-sticky-ad；基线 origin/main 8663137。
- 共享布局接入顶部悬浮 AADS 2463850，保留复选框关闭和直接 iframe 输出。
- PR：草稿 PR #98 https://github.com/forfreek/tgbox/pull/98 ，代码 f66125c。
- 实际验证：Astro 类型检查 329 文件 0 错误/0 警告/1 条已有 keyCode hint；Biome 3 文件通过，1 条已有 gtag arguments 提示；首轮构建 85/86 通过，内链检查超过默认 5 秒；使用命令行 --testTimeout=30000 重跑，86/86 全通过（117.99 秒）；git diff --check 通过。
- 未合并、未部署；AADS 后台验证与真实广告展示未验证。下一步交付独立 PR，发布等待用户指示。



