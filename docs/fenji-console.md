# 药分 / 药剂平台内内容台（2026-12-27）

## 入口与界面
- 药分（`/yaofen/`）和药剂（`/yaoji/`）首页页脚「版本 xxx · 内容台」按钮，点开全屏内容台。
- 列表：搜索（题干/选项/内容/ID）、题型筛选、章节筛选；单页最多渲染 300 条（超过提示用搜索缩小）。
- 编辑：修订题干、选项、正确答案、解析、参考答案；支持新增题目（自动编号 `{S/M/B/Q/N/T/R}{章号}-{序号}`）与删除题目（发布前可「恢复已删除」）。
- 所有修改先存本机草稿（`localStorage`：`yf_ct_draft` / `yj_ct_draft`），刷新/离开页面后可恢复；点「发布到线上」才写服务端，发布前自动备份旧 `patch.js`。
- 草稿状态分两行：已发布改动数（相对基础数据）与草稿未发布数（相对线上补丁）。

## 数据与补丁
- 平台加载顺序：`syllabus.js` → `data_*.js` → `patch.js` → 主脚本 → `ct.js`。
- `patch.js` 内容：`window.FJ_CT = {v,rev,ts,at,upsert:{id:题目},remove:[id]}`。
- 主脚本合并：基础 `data_*.js` 的 `QB` 保存为 `window.FJ_BASE`；再按补丁 upsert/remove 生成 `window.QB`，后续答题、错题本、总数、教学要求均基于合并后的题库。
- 完整性校验改用基础题目数 `QB_ORIG_COUNT`（药分 196 / 药剂 1239），补丁新增/删除不会误触发「题库未加载完整」。
- 补丁文件位于 `/www/wwwroot/xuecuhui/yaofen/patch.js`、`/www/wwwroot/xuecuhui/yaoji/patch.js`；不在仓库内（`sync.py` 不管理），删掉即恢复 `data_*.js` 原样。

## 服务端接口（/opt/xuecuhui-upload/fenji_console.py）
- `GET /api/fenji/console?subject=yf|yj`（需 `X-Token`）：读取当前补丁与 rev。
- `POST /api/fenji/console/publish`（需 `X-Token`，与药化内容台同一密令）：body `{subject, baseRev, patch:{upsert,remove}}`；写入 `patch.js`，旧文件备份到 `/var/lib/xuecuhui-fenji-console/backup/<subject>-<时间戳>/`；`baseRev` 落后返回 409。
- 校验：题型/章节/ID 格式、选项 2–8 个、单选 1 个答案、多选 ≥1 个答案、非选择必填参考答案、单题 ≤30KB、整包 ≤2MB。
- `server.py` 增设 `fenji_console` 导入与 GET/POST 路由（与 `console_patch` 并列）；上传服务重启后生效。

## 内容修订
- 药分 `Q16-07`（2,6-二氯靛酚滴定法测维生素C）：终点原先写成「红色消失（或出现微红色并短时间内不褪）」，与原理自相矛盾；已改为「微红色（粉红色）并在 30 秒内不褪色」，并补正与碘量法比较的优点及缺点（还原性物质干扰、有色样品干扰终点观察）。基础数据 `resources/question-banks/yaofen/data_qa.js` 与线上 `yaofen/data_qa.js` 同步修订，内容台初始数据已重建。

## 测试
- `_fenji/test/e2e_ct_fenji.py`：本地 mock 发布，覆盖药分/药剂打开内容台、搜索、新增（自动编号）、删除、编辑答案/题干、草稿保存、发布写 patch.js、刷新套用、改回原文清空补丁、名词解释表单、关闭返回。
- 既有 `e2e_fenji` / `e2e_nav_back` / `e2e_toc_fenji` / `e2e_mistake_migration` 回归全过。
