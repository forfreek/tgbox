# Bitmedia 广告状态

核验日期：2026-12-02。

- 工作树：`/workspace/tgbox-remove-adsterra-native`
- 分支：`codex/remove-adsterra-native-banner`
- 基线：`origin/main`（`165746c`）
- PR：https://github.com/forfreek/tgbox/pull/107
- 生产：在仓库与线上首屏 HTML、已发布 GTM、Cloudflare Zaraz/Snippets/`tgbox-web` 中未见 Bitmedia 广告标签。本 PR 不宣称站点已移除一笔未能定位的注入。

## 已完成

- 已按 2026-12-02 授权检索用户「删除全部 bitmedia.io 广告代码」的要求。
- 已新建本专题计划/状态/记忆，并在构建测试中断言公共页与 Mini App 产物不含 `bitmedia.io`、`cdn.bmcdn6.com`、`cdn.bmcdn7.com`、`bitmediacdn.com`。
- 未改 Social Bar、首页横幅、#104、TinyAdz、AADS、AdSense、GTM、Mini App。

## 下一步

- 与 Native Banner 记录一并在独立 PR 交付后，不合并、不部署。
- 若需继续定位线上可见的 Bitmedia 广告，用浏览器检查首屏后的客户端注入，或检查 GTM 未发布工作区 / Bitmedia 后台；不在未授权时改这些控制台。

2026-12-03：已获 #107 合并授权，保留原检索边界并与最新 main 整合；只增加防回归断言，不修改外部广告控制台。
