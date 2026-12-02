# 可复用决策

2026-12-02：标题来源 apps/web/src/i18n/ui-seo.ts，繁中由同文件 zhHant 转换，关键词不属于页面标题范围。

语言决策在 apps/web/src/lib/lang-pref.ts，必须保持自包含，因为 BaseLayout.astro 通过 toString() 内联。手选 localStorage locale 优先；浏览器按首个支持语言匹配；zh-Hant/TW/HK/MO 使用繁中，显式 Hans 优先简中；空或不支持列表回退 en。自动匹配不写入存储，避免冻结浏览器偏好。404不跳转，无JS保持原页面。

测试入口：lang-pref.test.ts、seo.test.ts、locale.test.ts 和 test/build.test.ts。生产及真实浏览器尚未验证。

验证：专项85项、串行构建98项通过；Web完整首次452通过/3失败，冻结代码并延长单测超时后失败组全部通过。类型336文件0错误，analytics8通过/1跳过；Biome仅既存gtag arguments警告。

交付：独立草稿PR #108，2026-12-02；仅提交本任务改动，原工作区未提交源码保持。
