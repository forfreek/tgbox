# 持续确认配置合并与正常发布验证

2026-12-19。用户反馈#199 CI通过后，按前次长期启用授权合并固化配置。独立记录工作树 home-featured-confirm-live/tgbox，分支 codex/home-featured-confirm-live，main 11bee46981831f78fe4331b6012468ee5c48efe6。

#199以核准head78161323普通合并为11bee469，没有绕过检查或强推。Admin线上确认开关在上一节点已为1，本次不重复PATCH、不为固化声明重新部署Admin；仓库声明现在也为1，推荐任务/诊断仍0。

## 长期开关下的首个正常发布已实际确认

[50468730680](https://github.com/forfreek/tgbox/actions/runs/50468730680)实际Deploy web与Stage trusted featured candidate均成功，旧直接确认和大HTML证据包跳过。候选featured-eba79ab3-b7b6-4649-aa1e-0e65330c9eb3、源码ba1dfea、6180条语言详情；Admin现有Cron自动confirmed，attempts1、confirmed_at=1797671418504。09:15独立读回revision13/generation2/活动ID一致，enabled=false。

09:16独立API的Web唯一100%版本260e34c0-8304-40a0-92f0-3bbd646ed820与候选证据完全一致；manifest SHA256=5d0c5eec2644de9310796d12258714650ed976c8acb128029aa741728c9032a3，projection SHA256=016b1b689d1b33193affe5e3e1a9b465dd2251f0461696eadf55d61d4b448fa3。投影parent=f2bf5ed7，不把6180条总数当实际新增行数或账单。

这补齐“开关开启后仍未见新候选”的旧待办，不是推荐展示已开放。09:15再次读回Admin确认1/诊断0/推荐任务0，GitHub CANDIDATES1/MANIFEST0。未改精选配置、AI配额、WAF或其他资源。

## 本次合并触发的正常发布

#199合并触发[50469622916](https://github.com/forfreek/tgbox/actions/runs/50469622916)，本次只监督该正常发布，没有手动再构建。实际Deploy web与Stage trusted featured candidate成功，旧直接确认和大包跳过。09:18:24独立查到新候选featured-aa027ee5-cf5a-4989-a43f-8e542d76245c/pending/attempts0，Web唯一100%版本c12e5e44-78fa-4f33-8c05-f05f391d3349与证据一致；6180语言详情，源码11bee469。此时revision13仍指旧active，未把暂存当激活。09:22:24独立读回新候选confirmed/attempts1，confirmed_at=1797672016191；revision13→14、active精确切到aa027ee5，generation2及enabled=false保持。Web仍为同一c12e5e44唯一100%版本，Admin确认1/诊断0/推荐任务0，未手工更新活动指针。

## 验证范围与下一步

三语首页原始HTTP串行完整下载均200，无挑战，canonical及build=aa027ee5一致，容器hidden且无卡片；此HTTP复核先于最终Cron读回。原始HTML/headers和homes.json在私有目录C:/Users/123/tgbox-backups/2026-12-19-home-featured-confirm-live/，不上传整站正文。

本节点仅记录真实合并、实际发布、D1/Worker独立读回和必要HTML核对，不重复上游5项测试或全仓CI；开发CI仍由用户反馈。长期确认授权继续有效，不在结束时关闭这两个开关。推荐任务与展示维持关闭。

同构建撤销观察仍未执行，必须在同一Web版本且三语先显示推荐的基线下，经单独短期展示授权执行；不能把本次闭态确认成功替代撤销时延测量。真实手机仍待办，见[MOBILE-REVIEW](MOBILE-REVIEW.md)。
