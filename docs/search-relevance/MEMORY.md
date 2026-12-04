# 记忆与证据

2026-12-04线上只读复现：Pagefind API gohome返回15条，标题如Go、Дурак GO，excerpt仅标记go；go home返回1条含home页面。带引号gohome返回0。该证据为当时索引快照，不是永久条目数。

根因是原搜索直接信任Pagefind宽松候选集；推广只是集合内重排，未插入无关结果。修复apps/web/src/lib/search-promotion.ts对每个英文词用引号查询，取候选与完整词集合交集，再推广排序/去重/截取。中文依旧原分词，不要求相邻短语；英文补全前缀/拼错词不会自动命中更短的词，这是明确的准确性取舍。

官方API文档https://pagefind.app/docs/api/；当前依赖1.5.2，具体语义以真实Pagefind索引测试验证。新增查询全在客户端复用Pagefind静态索引，无D1/Worker检索请求，无全量条目正文读取；每个不重复英文词增加一次本地引号查询，不增加纯中文查询次数。

Browser插件技能不可用，使用仓库Playwright和本机Edge。真实线上对照使用独立只读浏览器API调用；本地回归用真实索引及控制语料，不能当成语义相关性打分系统或线上发布验证。

本地验证：13项单测，Web361文件类型0错误，真实Pagefind相关性3项（每项gohome/go home/无词/中文），推广回归4项，Edge共7项通过。相关性与推广均通过原夹具构建及实际浏览器执行，不靠mock推断Pagefind完整词语义。

交付证据：PR #149 https://github.com/forfreek/tgbox/pull/149 ，源码8f0d64e。独立工作树保留原视觉#148边界。
