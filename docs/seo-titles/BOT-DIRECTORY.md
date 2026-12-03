# 机器人目录三语文案优化

2026-12-03，Asia/Shanghai。范围为 /bot/ 及全部17个子类，三语言54组文案。用户确认了群组管理、AI、翻译的「需求开场＋实际功能」风格，并纠正为全部bot子类。页面介绍和Meta描述分别写，不以收录数量和随机示例制造差异。

## 内容证据

2026-12-03逐一读取以下线上分类页面。网页抓取快照时间不一，数量不是本次验收依据。功能范围按收录条目公开简介归纳，不把提供商自称的最好、免费、官方、速度、可靠性写成本站保证。分类介绍不表示每一条机器人都具备列举的全部功能。

| 路径（https://tgsearch.app/bot/下） | 页面简介中可见用途 |
| --- | --- |
| tools/ | BotFather机器人管理、投票及账号信息等小工具 |
| messaging/ | Livegram反馈、匿名消息与聊天 |
| group-admin/ | Shieldy反垃圾、方丈入群验证/欢迎词/回复/定时发送 |
| search/ | 频道群组检索、图片和其他信息查找 |
| media/ | 视频下载、音乐查找与音频工具 |
| ai/ | 多模型问答、写作、图像视频生成与角色聊天 |
| giveaway/ | 抽奖、邀请及活动任务 |
| files/ | 文件保存、PikPak转存、下载和文件处理 |
| stickers/ | Stickers Bot、消息制图、照片视频转贴纸、贴纸下载 |
| crypto/ | 数字资产存储、转账、支付入口 |
| games/ | Quiz Bot答题、Mafia、GameBot与井字棋 |
| analytics/ | TGStat频道统计、Crosser受众分析、发言统计 |
| productivity/ | Gmail邮件、计算器、签到考勤、通知 |
| rss/ | RSS阅读、社交动态转发与更新订阅 |
| channel-tools/ | Channel Help带按钮消息/定时发布，Tribute付费订阅 |
| translate/ | Yandex Translate、Babelgram群聊翻译、Lingvanex、语音转文字等 |
| trading/ | 支持网络差异、pepeboost跟单/自动卖出/限价单等服务简介 |

Meta自然包含分类主题与具体用途。未进行关键词搜索量、KD或排名效果研究，不承诺SEO提升。参考Google Search Essentials https://developers.google.com/search/docs/essentials 的有用内容与描述性用词原则。

## 实现与边界

- `apps/web/src/i18n/ui-bot-directory.ts`：54组独立title/description/introduction；台湾繁体本地用词，不依赖字形转换润饰用语。
- `ui-seo.ts`、`lib/seo.ts`接入机器人元信息，categorySlug可选兼容现有调用，未知分类提供总目录描述回退。
- KindPage/CategoryPage显示intro，Meta/OG/Twitter使用description；独立统计保留动态数量。首页与非bot页面路径保持。
- 修复分类标题「机器人机器人」重复。机器人排序标签与shared/site-data.ts的月活数据契约一致，排序/推广优先级不变。
- 原canonical、hreflang、x-default及分页/noindex门槛保持；首屏文案不是新增索引授权。
- Browser plugin not available；按frontend-testing-debugging技能使用Playwright+本机Edge验收。流程：三语总目录/子类目加载→首屏介绍与Meta分离→语言筛选和切换保持同类目。具体结果待补。
- modern-web-guidance检索localize page content、multilingual text metadata；未找到适用的静态三语文案指南，没有引入浏览器翻译API或改动布局交互模式。

## 验证记录

词典覆盖/SEO/locale86项先行通过。首次Astro检查发现模板内泛型类型语法及split索引可能undefined，移到frontmatter并补回退后，351文件0errors/0warnings/1既有keyCode弃用hint。完整构建、浏览器和最终交付状态见后续记录。未合并或部署。

## 最终本地验证（2026-12-03）

- SEO/词典/locale与SQLite→snapshot→Astro/Pagefind真实构建，4文件180项通过（106.53s）；覆盖54组文案以及默认/latest三语HTML、Meta/OG/Twitter分离、数量保留、薄类目noindex、canonical/hreflang。新增fixture后更新open-data预期集，按最终繁体转换及英文撇号HTML实体核对，最终复测全过。
- 最终Astro类型检查351文件：0errors、0warnings、1既有SearchDialog.keyCode弃用hint。8源码/测试文件Biome及git diff --check通过。
- Browser plugin not available，Playwright+Edge，http://127.0.0.1:4357，1440×1000与390×844。本地51条合成bot预览数据，仅为界面验收，不代表生产数量。Astro dev在30秒内未启动，改用额外Astro构建的静态输出，第三方广告/统计/头像以本地占位避免外部干扰。
- 浏览器69项通过：54个三语页面桌面检查、12个移动场景（每语言总目录/翻译/贴图/群管）、3个交互流程（语言筛选en→all→同分类切换界面语言）。检查标题、单个H1、介绍、Meta、非空、无错误覆盖层、无水平溢出。errors=[]，2条既有ViewTransition opt-in disabled提示。独立语言场景显式设置localStorage.locale，避免前一个切换操作留下的偏好触发既有自动跳转。
- 截图与qa.json在C:/Users/123/.codex/visualizations/2026/12/03/01a23bf1-9b17-7a32-bd0f-a76cec2d9aac/bot-directory，共6张截图（各语言目录桌面、翻译移动）。临时脚本/数据/截图不入库。
- 源码自审：词典按稳定slug匹配、不靠本地化名称；原始机器人简介/数据不变；非bot共用分支保持，原AI群组专题保留；latest/薄类目索引门槛及推广排序未调整。无生产操作。真实设备/社交抓取/生产数据/Google新版展示及排名未验收。
