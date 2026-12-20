# 本批发布前核对

2026-12-20，工作树 C:/Users/123/.codex/worktrees/tgsearch-release-preflight/tgbox，分支codex/tgsearch-release-preflight，父C6 #215/cf80e4f。只在隔离树做合并预演、修补和验证，未改main、生产资源、GSC或广告后台。

## 范围与依赖

本批为A1 #210和内容链#211→#212→#213→#214→#215。远端main仍cd73464。六个PR实时核对均为open draft，head分别03aef7f、1856ac8、09f0c13、89f0764、066d660、cf80e4f。

| PR | 当前head的CI运行 | 核对结果 |
| --- | --- | --- |
| #210 A1 | [50575331568](https://github.com/forfreek/tgbox/actions/runs/50575331568) | completed/success |
| #211 C1 | [50602734669](https://github.com/forfreek/tgbox/actions/runs/50602734669) | completed/success |
| #212 C2 | [50603418628](https://github.com/forfreek/tgbox/actions/runs/50603418628) | completed/success |
| #213 C3 | [50605626640](https://github.com/forfreek/tgbox/actions/runs/50605626640) | completed/success |
| #214 C4 | [50607556211](https://github.com/forfreek/tgbox/actions/runs/50607556211) | completed/success |
| #215 C6 | [50609310046](https://github.com/forfreek/tgbox/actions/runs/50609310046) | completed/success |

上述是已有运行读取，不等待新CI。C5按用户确认已有指南跳过重复新增，不冒充完成设备测试。C7首页/总览/详情内链、C8标签分页专项及A2/A3仍待各自交付；本批不是整个计划完成，也不是AdSense复审就绪。先前C6“内容节点C1–C6完成”仅限定该区间。

## 合并预演

内容链与A1的页面源码可自动合并，只有docs/INDEX.md和docs/search-quality/STATE.md冲突。预演中保留两边节点记录，不选一边覆盖另一边。MEMORY/PLAN和其余源码自动合并。修补前合并tree为8cf4bf2b4f8cd43664f53abd38e3b3387e72f382。

预演运行后撤销临时合并，A1保持独立PR，不将其源码重复纳入本修补PR。后续实际合并须按依赖顺序并保留双边文档，不能把GitHub当前各PR可合并误读为平行分支合入后仍无冲突。生产合并及部署仍须用户明确授权。

## 浏览器发现与修补

当前没有Skydive工具/本机命令，已告知改用Playwright CLI的独立Edge会话，本地127.0.0.1静态实际构建。没有扩展、请求拦截或真实用户数据，fixture首页广告/公告和站点域名均为测试配置，不能当生产内容验收。浏览器不验证Worker动态跳转，相关边界由A1单元/构建与原A1网络证据分别覆盖。

首轮27个三语页面×360/390/768/1440共108个视口：360/390/1440无横向溢出，768简繁多出2像素，英文94–98像素。定位为桌面导航过早出现挤压右侧操作；群管中文两稿另有Markdown加粗标记被当普通文本。跳到正文能滚动但焦点未转移main。

修补范围：

- SiteHeader主导航与三列布局延后到lg；1024至1279搜索保持图标，xl恢复既有文本搜索，避免修768后在1024再次挤压。
- MobileTabBar、Footer底部留白及BackToTop避让统一lg断点，避免平板失去导航或页脚被底栏遮住。
- main加tabindex=-1，让跳转链接可将键盘焦点交给正文，不增加Tab顺序项。
- 群管简中/繁中加粗句把句号放在结束标记外，保证真实strong输出；构建增加两处语义断言。

未改指南事实、统计、广告资格、推广/排序或数据模型。修补后须再测1024/1279/1280边界，不能只复测768。

## 验证记录

修补前A1+内容合并产物：172项广告资格/排行/繁中/完整构建通过（154.43秒）；pnpm check 11项工作区任务全部成功，Astro377文件0错误/0警告、2条既有提示。Windows最初全仓格式检查受CRLF影响，隔离树仅统一换行，临时证据目录单独忽略，再运行成功；不提交无关格式变化。

首轮浏览器15个允许页（3首页+12正文）均1个脚本、1次请求、响应200；12个分类/排行页均0脚本/0请求。只证明脚本加载资格，不证明广告请求填充、自动广告位置或收入。检查三份截图，发现上述标记与导航问题。原始矩阵、截图、脚本及检查日志仅放本树output/playwright/，不将整页图片或测试快照提交公开仓库。

修补后的合并回归、浏览器边界、无JS及移动/键盘复验进行中；未标全部通过，不部署、不提交复审。
