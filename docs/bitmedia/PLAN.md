# Bitmedia 广告移除计划

核验日期：2026-12-02。

1. 按用户要求删除 `https://bitmedia.io/` 及相关发布商标签（含 `cdn.bmcdn6.com` / `cdn.bmcdn7.com` / `bitmediacdn.com` 等官方脚本域）。只移除 Bitmedia，不改 Social Bar、Adsterra 首页横幅、未合并的 #104、TinyAdz、AADS、AdSense、GTM、Mini App。
2. 在最新 `origin/main` 上完整检索仓库与线上首屏 HTML，以及可只读检查的 GTM / Cloudflare。若找到 git 可改的注入路径，删除该标签并补测试与文档。
3. 本次检索未在仓库模板或可经 git 变更的路径中定位到 Bitmedia 代码。因此本节点不虚构「已从站点删掉代码」；新建本专题文档记录请求与检索范围，构建测试锁定产物不含这些域名。
4. 与 Adsterra Native Banner 移除记录放在同一独立 PR。本节点做 Biome、相关构建测试与 `git diff --check`。不合并、不部署，也不等待 CI。
