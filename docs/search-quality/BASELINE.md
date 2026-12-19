# S1 收录基线与构建检查

2026-12-19，基于计划 PR #204 的 ee6cbd1。只扫描构建文件，不联网、不读生产数据库。Python 3.13 标准库实现，无新增 Python 包。CI 显式安装该版本。

## 使用

在仓库根目录，先由现有流程完成公开快照与 Web 构建，再执行以下命令。Windows 可使用 py 替代 python3。

```sh
python3 scripts/index-baseline.py --client apps/web/dist/client --origin https://tgsearch.app --output /private/path/index-baseline.json
python3 scripts/index-baseline.py --client apps/web/dist/client --origin https://tgsearch.app --output /private/path/next.json --previous /private/path/index-baseline.json --strict
python3 -m unittest discover -s scripts -p test_index_baseline.py -v
```

本地输出地址自行选择，避免将线上完整报表或私有分析提交公开仓库。没有快照和构建产物时不生成假清单。--previous 要求相同 origin，列出 Google 与完整地图增加、移除的网址。集合变化原因应在对应 PR 记录。

报告字段包含页面路径、类型、语言、规范地址、robots 和 googlebot 合并效果、robots.txt 允许情况、语言替代、地图归属、地图宣称的 lastmod 及普通链接来源。HTTP 状态和响应头明确为 null。本地 HTML 不证明 Worker 实际返回的状态、X-Robots-Tag、重定向或安全挑战。线上与 GSC 记录保持独立，不推导“已收录”。

检测重复、无效 XML、遗漏产物、错误规范地址、Google 地图中的排除页、robots 屏蔽、缺失/不可索引语言页、语言关系不互返、缺少入链、索引循环、分片遗漏和 Google 集合超出完整地图。首选新单文件 sitemap-google.xml，未生成时自动读取旧 sitemap-core.xml。不生成或修改任何地图。

普通模式始终写出问题以供基线审阅。--strict 在有问题时退出 1，可在修复已知问题后用于发布前检查。现有真实构建测试对全部问题执行断言，暂只允许中文设置教程引用不可用英文版本这一明确历史缺陷。新增地址的同类错误仍会失败。S2 修复后移除该例外。

## 测试与限制

独立用例覆盖正常三语、空字段、缺译、noindex/none 与 googlebot 合并、元刷新跳转、HTTP/www 规范地址、参数与尾斜线变体、薄列表及分页移除后的集合差异、孤立页、robots 屏蔽、循环与无效 XML、CLI 失败返回及确定性输出。类型阈值与最后一页的业务生成仍由现有 Web 构建测试验收。

Web 集成测试从已有 SQLite 样本构建的实际 HTML/XML 生成报告，并验证地图间集合关系、详情排除、规范地址和历史例外。CI 先跑独立用例，随后在既有测试阶段运行构建集成。新集成测试显式使用 120 秒上限，避免大型本地 HTML 扫描触发 5 秒默认超时。

本节点未增加发布工作流调用。CI 会阻止回归通过评审，但未授权改变生产发布流程。S2 发布前可对候选产物使用 --strict。HTTP 跳转和线上 header 的最终验收在 S2/S3 执行。

## 本次范围校正

站主确认首页横幅配置已关闭，当前公开页面来自尚未重新构建的产物。撤销此前“开关与页面差异待调查”的额外任务。既有反馈、举报、推广去重与反爬机制按已完成记录。下一次正常构建后检查横幅配置生效即可。

## 实际执行结果

结果由本节点 STATE 和项目记忆记录。未进行生产迁移、部署、GSC 提交或广告设置修改。
