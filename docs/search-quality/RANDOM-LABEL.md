# 随便看看入口改名

日期：2026-12-26。基线main 2e36a7ffea7f0dea0e0bd6ba57548b0552d0b69c。

## 范围

用户选择将原随机漂流瓶相关入口统一改为“随便看看”。共享site.random键更新为简体“随便看看”和英文“Take a look”；繁体入口沿既有繁体输出转换为“隨便看看”。调用入口已查全：SiteHeader桌面/移动导航、Footer、GuidePage后续导航及RandomPage标题/面包屑/页面信息。

Web随机页同步更新眉题、简介、再选按钮与加载提示，移除访客可见的漂流瓶/打捞文案。繁体增加独立的自然表达，按钮为“再看一個”、加载为“載入中…”。英文按钮为“Show another”。保留/random/路径、随机选择逻辑、类型筛选、数据文件、现有瓶子插图及内部bottle标识，不扩大为视觉重做。旧源码注释中的drift-bottle是内部实现描述，非访客文案。

更新既有e2e随机页场景名称与按钮定位，避免更名后旧按钮选择器失效；不新增文案镜像测试。

## 验证

源码搜索已确认原入口名称、Drift bottle、再捞一个、Fishing…及Random pick在运行文案中无残留。121项实际构建检查通过，Web类型检查0错误、0警告、2条既有hint；4个修改源码文件Biome通过，git diff --check通过。未运行浏览器e2e，不将构建结果表述为交互验收。

## 交付

工作树C:/Users/123/.codex/worktrees/tgsearch-random-label/tgbox，分支codex/tgsearch-random-label。独立草稿[PR #253](https://github.com/forfreek/tgbox/pull/253)，未合并部署，未操作GSC或云资源。
