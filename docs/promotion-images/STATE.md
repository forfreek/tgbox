# 当前状态

2026-12-04：C:/Users/123/tgbox-promotion-images，codex/promotion-images，基于origin/main afeaeff。

实现和本地验证已完成；独立草稿PR #150：https://github.com/forfreek/tgbox/pull/150 。代码2056c16，远端CI待完成。未合并、未部署、未修改生产广告。
已通过核心推广22项、上传及审计标签4项、Admin/DB/Core类型检查、Admin生产构建；前台三语24场景（Edge，320/390/768/1440，首页/详情，有图/坏图/无图/空位）通过；Web广告17项、快照29项通过。隔离Admin桌面1440及手机390预览、真实上传、持久化读取、UUID替换、移除与无页面错误通过，截图已点验。

下一步：复核远端CI，等待发布授权。上线需要后续明确授权，真实Access及生产图片发布待点验。


本地限制：Wrangler本地迁移已报告完成，但进程退出慢；最终fixture通过Python sqlite3写入隔离的本地数据库后测试。prepare脚本已加CI/禁用metrics和实时输出，完整准备命令尚未复跑到退出。首次UI测试仅定位器误匹配toast，收紧为data-slot=dialog-popup后复跑通过。生产Access认证/上传/构建发布未操作。
