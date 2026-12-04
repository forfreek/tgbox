# 广告图片项目记忆

核验日期：2026-12-04。

- 基线origin/main afeaeff已有BannerContent.imageUrl、快照透传及首页/详情渐变+图片背景。旧小程序接口仅允许pending订单，不能直接用于投放中的广告。
- 新增Admin图片弹窗和鉴权服务函数，不改文案弹窗。DB用json_set只写imageUrl，避免并发文案更新被整对象覆盖；仅未过期banner可更新。
- 图片上传成功后写DB、审计promotion.image及markDirtyAndDispatch，遵循现有构建节流。UI提示构建后生效。
- MEDIA已有绑定，按promos/admin/<promotionId>/<UUID>.<ext>版本化，不覆盖旧文件；保留旧图片避免破坏尚未更新的网站快照。移除仅清空引用，不删除对象。上传后遇广告过期/DB失败可能留下未引用对象；本节点无自动清理，未来按保留期另行授权处理。
- 浏览器压缩最长边1200、WebP质量0.85，透明保留；服务端独立限制5MB/白名单/文件头签名，签名校验不是完整解码。不得接受任意图片URL或修改空位。
- 证据入口：packages/core/test/promotions.test.ts、apps/admin/src/server/promotion-image.test.ts、apps/admin/test/prepare-promotion-image-smoke.cjs及promotion-image-smoke.cjs、apps/web/e2e/banner-localization.spec.ts。
- 本地测试配置仅loopback、remoteBindings:false与独立.data/promotion-image-admin-test，未操作生产。

- 实际验证：核心22、上传/标签4、Web广告17；Admin/DB/Core类型及Admin构建通过；前台24个Edge场景通过；隔离Admin上传/替换/移除及1440/390截图通过。Wrangler准备退出慢及fixture回退详见STATE。

- 独立草稿PR #150：https://github.com/forfreek/tgbox/pull/150，代码2056c16，快照29项补验通过。远端CI见PR；未合并部署。

- 2026-12-04 合入main b84243f解决#151与#150在总索引末尾的追加冲突，保留首页文案与广告图片两条入口，未修改业务代码。上一版CI47351759586成功；合并后CI以PR最新提交为准。索引链接/冲突标记检查通过。
