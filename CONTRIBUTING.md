# 跨项目共用 SHANLE 工作区

唯一根目录是 `/Users/ziqing/Documents/codexprojects/recent-workspace`，唯一发布仓库是 `calfnai/shanlelab-workspace`。任意项目/对话都能读取、贡献；原项目继续持有原稿、模型和决策记录。

## 每个项目独立更新

`projects/<稳定id>.json` 是成果清单的权威来源。`site/data.js` 只由构建命令生成，不直接编辑。现有 id：mlbb-retail、mlbb-gift、mlbb-booth、niko、pouch、booth-3x3、booth-4x4；以 SHANLE 为主，也收录用户明确指定的其他工作，如 LIjiujia 跑步机；保留各自品牌和原项目归属。

```sh
python3 /Users/ziqing/Documents/codexprojects/recent-workspace/workspace.py list
python3 /Users/ziqing/Documents/codexprojects/recent-workspace/workspace.py get niko > /tmp/niko-update.json
# 编辑 /tmp/niko-update.json 中的 project，保留 revision
python3 /Users/ziqing/Documents/codexprojects/recent-workspace/workspace.py put /tmp/niko-update.json
```

`put` 在同一把文件锁内校验版本、更新该项目并重建页面数据。其他项目记录保持原样。同一项目发生更新冲突时会拒绝旧记录；重新 get 后合并，不要删除 revision 或强制覆盖。临时文件名按任务取不同名称。

新增项目：参考已有 JSON 的字段，提交 `{ "revision": null, "project": { ... } }`。至少包含真实图稿；模型、邮件或提案可作为 links。新增素材复制到 `site/` 中项目独立目录，使用相对地址；本地源目录、凭据及对话正文不要进入公开清单。

`python3 build.py` 只汇总现有项目 JSON，不扫描或覆盖它们。旧的源素材采集代码保留为 `python3 refresh_sources.py --project <id>`：仅在确需重新采集对应旧项目时使用，执行前后审阅该项目差异，避免把手工维护的确认状态改回旧快照。此脚本仍可能复制共享附件，因此与其他构建共用文件锁。

## 确认状态与发布

最新渲染、用户选定、邮件已发送、合作方批准分别记录。用户选定成果置顶，其他版本保留；不要按版本号自动升级确认状态。MLBB C 原版与已发送邮件里程碑继续保留。

```sh
python3 verify.py
node --check site/app.js
python3 serve.py status
```

预览只用 serve.py。发布前查看 git status/diff，只暂存本次任务的文件。多人/多对话不同时修改共享 app.js、样式或构建器；项目更新尽量只写自己的 JSON 和素材。不要 git add .，不要覆盖或清理其他人的未提交成果。推送被拒绝时保留现场，整合远端后重试，禁止强推。GitHub Actions 负责发布 site/。

更新页面时提交对应项目 JSON、生成的 site/data.js 和本次新增素材。完成部署后核对在线页面和改动资源；Git 推送成功与线上验证成功分开报告。

## 在新对话调用

使用 `shanle-workspace` 技能，或把本文件绝对路径交给该对话。已收录项目的新成果、选定/取消决定和沟通稿更新，应作为该轮交付的一部分同步，不再要求用户另说一次“update”。现有运行中对话不保证即时重新载入规则；另由 AionUi 当前工作区对话每15分钟检查一次作兜底。定期任务依赖本机AionUi运行，并非GitHub主动读取本机。

网页对话地址已统一内置为 AionUi WebUI `https://aion.welovetiktok.com/`；不要恢复手填地址弹窗或唤起本机应用的协议。目标访问者须通过 Cloudflare Access 验证并登录，不能将根页面 HTTP 200 当作登录后目标对话已验证。

## 当前收录范围与用户确认 · 2026-11-06

- NOWRE B1 已按用户要求撤出共享工作区。清单已归档至 `archive/projects/nowre.json`，后续同步不重新收录。
- `chengdu-2c2d` 是同一个成都项目：三套椭圆包装属于联名产品层面，店内优化属于零售陈列层面，二者关联维护，不拆成两个孤立项目。
- 巨型入口／门口装置计划已由用户取消。当前只保留店内陈列优化，以及头部增加几十厘米级小装置的设想；新造型、尺寸、安装方案尚未确认。用户进一步要求移除巨型装置3D：GLB／STEP、专用建模及检查文件已移出原目录，仅保留效果图。不要恢复模型或自动重新生成。旧巨型装置图不作为当前成果展示。
- FluffyCon D06 整个活动已取消，话题归档。记录移至 `archive/projects/fluffycon-d06.json`，不再列入近期、长期或待办项目；不能因扫描到旧图稿而重新激活。对应 AionUi 对话保持归档并标注活动取消。
- `overseas-catalogs` 使用 `lifecycle: ongoing`，属于长期维护项目，不因阶段图解或一次发布而标记整个项目完成。首页和导航将其与近期推进分开。
- 用户明确暂不处理：圣诞护照夹贴纸应用、美国英文展布／桌布、PopSticker Temu 上架素材、ToyC 纸货架陈列、丕场陈列。不要仅因扫描到文件就自动收录。
- 杭州新物集与 Taggy 仍在此前候选清单中，本轮未新增。
- 项目可用 `currentFocus`、`cancelledScope`、`workstreams` 记录当前推进、已取消范围及同一项目内的层面；图库说明应区分现有参考图与尚未完成的新设想。

## 海外选款长期项目的进度记录

`overseas-catalogs` 使用独立 overseas.js／overseas.css 展示工作记录。维护时一起核对：线上网站截图与日期、当前可见功能、原始客户沟通稿及是否已发送、关键决定与原对话、阶段交付、待办与接续入口。一张流程图不等于项目进度。截图、下载资源核对、端到端交互验证和用户接受分别说明，不自动互相替代。

用户已明确要求收录本项目的沟通文本；仅整理与项目相关的客户稿及必要决策片段，不上传整段数据库、附件路径或无关私人信息。网站截图保存在 site/documents/overseas-progress/screens，核对依据在同目录 evidence.json。

## 跑步机项目

`lijiujia-treadmill` 为用户指定新增的共用入口，原项目仍为 LIjiujia，不迁移或重建原目录。当前 v03 七张状态图为已生成、待评审，未选定、未向厂商发送；全域跑台与下置电机为明确要求。脚座动作模型与13种历史支撑研究分别直达原网站。维护 `progress` 中的实际进展、关键沟通、待办与来源对话；更新图库时不得把已否决版本自动提升为默认。`progress` 为可选共享字段，普通项目无此字段时保持原页面。

## 默认同步与并发边界

- 每轮完成已收录项目的真实成果或决策后，按本文件流程同步对应记录与已授权的共享页面。用户明确要求仅本地或暂不发布时优先遵循。仅开始生成、进度口头承诺或文件尚在写入时，不把它当成已完成成果。
- 定期任务“共享工作区自动同步”每15分钟核对已收录项目及相关对话；无变化不提交、不发布。检查游标留在 .runtime/，不要公开数据库或完整聊天。任务已创建不代表已证明后台完成过一次同步。
- 其他对话正在修改项目/模型时跳过该项目，保留所有未提交内容。site/data.js 如混入他人未提交记录，暂存时从 HEAD 数据只合入本次自己的项目，工作副本仍保留全部改动；绝不代替别人发布未完成模型。
- 价格讨论可记录“口径已更新”及原对话入口，不向公开站点复制成本、采购或寄售结算表。Nowre答案与协议原件不公开；PIMPLE已取消。
