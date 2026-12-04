# 可复用决策

2026-12-02：标题来源 apps/web/src/i18n/ui-seo.ts，繁中由同文件 zhHant 转换，关键词不属于页面标题范围。

语言决策在 apps/web/src/lib/lang-pref.ts，必须保持自包含，因为 BaseLayout.astro 通过 toString() 内联。手选 localStorage locale 优先；浏览器按首个支持语言匹配；zh-Hant/TW/HK/MO 使用繁中，显式 Hans 优先简中；空或不支持列表回退 en。自动匹配不写入存储，避免冻结浏览器偏好。404不跳转，无JS保持原页面。

测试入口：lang-pref.test.ts、seo.test.ts、locale.test.ts 和 test/build.test.ts。生产及真实浏览器尚未验证。

验证：专项85项、串行构建98项通过；Web完整首次452通过/3失败，冻结代码并延长单测超时后失败组全部通过。类型336文件0错误，analytics8通过/1跳过；Biome仅既存gtag arguments警告。

交付：独立草稿PR #108，2026-12-02；仅提交本任务改动，原工作区未提交源码保持。

## 2026-12-04 决策变更

浏览器与存储偏好均只返回suggest，禁止自动覆盖明确语言URL。BaseLayout只设置data-lang-suggest，复用LangSuggest的原生链接、关闭按钮与已有隐藏CSS；无需爬虫UA分支。原匹配顺序及英文回退仅决定提示目标。点击关闭仍记录当前语言以免重复提示；存储被禁用时当前页仍可关闭。测试执行构建后的内联脚本（无location对象），覆盖三语言页面、四种存储状态和五种浏览器语言列表，共60组合，任何自动导航都会失败。此次未证明Bing英文结果的具体原因或承诺收录恢复。

实际验证：语言/路径/构建3文件119项通过，类型355文件0错误0警告1提示，Biome无错误；真实浏览器和Bing重新抓取未验证。

交付：2026-12-04 独立草稿PR #143 https://github.com/forfreek/tgbox/pull/143，代码9f2d3a3。未合并部署，远端CI待核验。
