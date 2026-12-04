# 站点内容项目记忆

## 详情页三语开场

2026-11-25 确认开场由 `apps/web/src/lib/seo.ts` 的 `entrySummary` 和 `apps/web/src/i18n/ui-seo.ts` 拼装，详情页正文及 meta description 共用，和收录时保存的 Telegram 原简介、人工稿与 AI 摘要分开。变更在 Web 构建时对既有条目生效。英文用句号连接标识和事实，繁中继续由现有构建转换。检查入口为 `apps/web/src/lib/seo.test.ts` 与 `apps/web/test/build.test.ts`，AI 摘要显示兼容由 `apps/web/test/ai-summary-build.test.ts` 覆盖。


## 首页三语介绍更新（2026-12-04）

文案来源为本次用户提供的简中、英文和繁中原文；「搜寻」按用户要求改成「搜尋」。入口 apps/web/src/i18n/ui-home.ts，HomeHero.astro 读取 homeUi(locale).lead。仅为用户确认文案替换，不将本次工作视为运营机制或质量承诺的独立审计。

验证进展：Web类型检查362文件0错误0警告、1条既存keyCode提示；三语构建HTML完整文案核对通过（繁体现有转换将平台转为平臺）。首次构建93/94通过，旧繁体文案断言已同步；第二次93/94通过，补齐toHant转换预期后正在最终重跑。Biome无错误，构建测试文件有既存非空断言提示。未进行浏览器视觉点验或生产部署。

最终交付（2026-12-04）：草稿 PR #151 https://github.com/forfreek/tgbox/pull/151 。最终完整构建回归94/94通过；类型检查与三语HTML核对通过。此前两次旧文案/繁体转换断言失败已修正；源码人工差异审查通过，改动限三项lead和对应既存断言。未合并部署，浏览器视觉未点验。下一步按用户授权处理发布。


## 页脚三语文案本地化（2026-12-04）

短介绍新增Web专用footer.tagline，避免改动shared site.tagline影响SEO标题回退。繁体使用专属zhHant.footer覆盖，采用彙整、關鍵字、經營者、合作刊登、與我們聯絡等自然表达；英文按Find/Search/Browse任务表达，不逐词翻译中文。原收录机器人动态链接及邮箱保持。源码入口ui.ts及Footer.astro。

本地验证：Web类型362文件0错误0警告、1条既存keyCode提示；三语生成HTML页脚文案及机器人/邮箱链接核对通过。Biome无错误，既存非空断言提示1条。完整94项构建回归仍运行中，浏览器视觉未点验。

最终交付（2026-12-04）：草稿PR #152 https://github.com/forfreek/tgbox/pull/152 ，代码633c7da；94/94完整构建回归通过，类型及三语HTML/联系链接核对通过。源码差异复核完成，未合并部署、未浏览器视觉点验。下一步按用户授权处理发布。
