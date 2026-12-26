# 药分 / 药剂 题库编号与字段约定（2026-12-25 起）

迁移背景与决策见交接记录。这里只记长期规则，改数据或改内容台前先看。

## 1. 题目编号

- 规则：`{题型字母}{章号}-{序号}`，例如 `S4-01`、`N6-07`、`BX1-02`。
- 题型字母：`S` 单选、`M` 多选、`B` 填空、`Q` 问答、`N` 计算、`T` 名词解释（药剂）、`R` 处方分析（药剂）。
- 章号：取题目 `chap` 去掉前缀 `c`（`c7` → `7`）；教材外章节用大写（`x1` → `X1`）。
- 序号：按（题型, 章）从 `01` 起连续编号，同组超过 99 题时用三位（如 `S7-114`，药剂第 7 章单选）。
- `oldId`：迁移前编号（药分 `c1 / b1 / q1 / n1`，药剂 `p1_b1_1 / c5_rx_1_1 / t_c1_1`），保留只作追溯与旧错题本迁移用，不参与显示。
- 页面首次加载时会把 localStorage 错题本里的旧编号换成新编号（`ID_MAP` 由 `oldId` 运行时生成，映射不上的条目会被丢弃）。

## 2. 题目文件

| 学科 | 文件 | 题型 |
| --- | --- | --- |
| 药分 | `data_choice.js` | single / multi |
| 药分 | `data_blank.js` | blank |
| 药分 | `data_qa.js` | qa |
| 药分 | `data_calc.js` | calc |
| 药剂 | `data_term.js` | term |
| 药剂 | `data_choice.js` | single / multi |
| 药剂 | `data_blank.js` | blank |
| 药剂 | `data_qa.js` | qa |
| 药剂 | `data_calc.js` | calc |
| 药剂 | `data_rx.js` | rx |

`data_*.js` 不在代码部署范围内（`deploy/sync.py` 排除），线上文件由内容台发布或服务器直接维护；仓库 `resources/question-banks/` 是 CMS 同步的镜像，不要手工改来覆盖线上。

## 3. 字段

- 通用：`id`、`oldId`（有则保留）、`chap`、`type`、`no`（章内序号，展示用）、`q`。
- 选择/多选：`opts`、`ans`、`exp`；其余自评题型：`a`（答案/参考答案）、`exp` 可选。
- 可选扩展字段（内容台与前端已支持原样保留与读取）：`pr`（P0 掌握 / P1 熟悉 / P2 了解）、`keys`（采分点数组）、`note`（存疑备注）、`loc`（出处）。
- 已废弃：`ch`（章名文本，与 `chap` 冗余且药分原有 4 组错位；章名由 `chaps.json` 派生）。

## 4. 章节表

- 唯一来源：`web/yaofen/chaps.json`、`web/yaoji/chaps.json`；`services/console/gen_data.js` 读线上 `chaps.json`（缺失时回退内置副本）。
- 改动章节后，内容台下次启动/发布读取的是线上 `chaps.json`，无需再改 `gen_data.js`。

## 5. 内容台（`services/console`）

- `nextId` 按新规则在对应章接号（`PREFIX` 已换成 `LETTERS`）。
- 切学科会清空表单，避免跨科同号（两科都有 `S4-01`）。
- 编辑已有题保留 `oldId` 与上述扩展字段；改题型会换编号字母。
- 药剂计算题已独立为 `data_calc.js`（`GROUPS_YJ`、`YJ_NEED`、`ARCHIVE` 均已加）。

## 6. 教学要求页

- 数据在 `web/yaofen/syllabus.js`、`web/yaoji/syllabus.js`（`const SYLLABUS = { source, rows: [...] }`），按教学日历周次逐行录入。
- 页面入口：首页「📋 教学要求（教学日历）」，行内「练本章」会把首页筛选切到该章。

## 7. 2026-12-26 审计修订

- 章节归属：`N22-01`（盐酸麻黄碱）改归 `c12`（苯乙胺类拟肾上腺素类），ID 随之改为 `N12-01`；`N22-02`（硫酸奎宁）接号为 `N22-01`。改号前旧号记在条目的 `wasId` 字段，前端 `ID_MAP` 同时认 `oldId` 与 `wasId`。
- `no` 字段改为节内顺序号（1…N），原卷题号见 `docs/药物分析复习题-含答案-2026-12-26.md` 附录 B。
- 其余文字/答案修订见该文件附录 C。

## 8. 2026-12-26 错题本旧号迁移修复

- 问题：`migrateStoredIds()` 原先会把「映射不到 / 不在当前题库」的旧错题号直接删掉；若某份 `data_*.js` 因网络问题没加载成功（`QB` 少题），旧错题记录会被永久删除。
- 修正（`web/yaofen/index.html`、`web/yaoji/index.html`）：
  - `QB_TOTAL`（药分 196 / 药剂 1239）作为完整性闸门：`QB.length < QB_TOTAL` 时整段跳过迁移，不动 `localStorage`，首页显示「题库未加载完整」提示；
  - 迁移只做换号与去重，映射不到或当前查不到的题号原样保留；
  - 首次改写前把原数组备份到 `{prefix}_mistakes_bak`（`yf_mistakes_bak` / `yj_mistakes_bak`），只写一次，便于人工回滚；
  - 徽标、首页统计、错题本列表与「只练错题本」只用 `liveMistakeIds()`（题库里查得到的题号）计数，遗留号不再虚增数字。
- 回归测试：`_fenji/test/e2e_mistake_migration.py`（阻断 `data_calc.js` 模拟加载失败、恢复后再迁移、未知号保留、备份只写一次）。

## 9. 2026-12-26 返回分级与一键回首页（吸收药化导航做法）

- 药化侧依据：`index.html` 的 `NAV_DEPTH` / `setBack()` / `navPad()` / `popstate`（2026-12-11 起按层级返回，history 垫 root + 2 条 pad，双侧边手势一次只退一级）与顶栏独立「首页」按钮。
- 药分 / 药剂落地（`web/yaofen/index.html`、`web/yaoji/index.html`）：
  - 层级：0 首页 → 1 错题本 / 教学要求 / 答题 → 2 错题回顾（错题本点开单题）· 只练错题本；
  - 顶部「← 返回」与浏览器左滑 / 后退键都按 `BACK` 退一级：错题回顾回错题本、错题本回首页，不再一退到底，也不会从站内被滑出站点；
  - 答题中返回保留二次确认，取消后自动补回 `BACK`；history 垫 root + 2 pad，`NAV_LOCK` 300ms 吞掉同一次手势连发的 pop；
  - 顶栏新增「首页」按钮（`#homeBtn`），任何层级一键回首页；药剂在首页点「返回」仍回学习小站（`../`）；
  - 窄屏（≤350px）压缩顶栏间距，标题不再被截断。
- 测试：`_fenji/test/e2e_nav_back.py`（两站各 10 组：按钮返回分级 / popstate 单级 / 连发 pop / 首页按钮 / 答题确认 / 只练错题本回错题本）。

## 10. 2026-12-26 总览（答题目录）补全与跨平台推广

- 药化：结构记忆答题页原有 `☰总览` 目录（`openTocSheet`，列出本组卡片 + 已会/不会状态 + 跳转）保留；本轮把总览补到题库背诵（名词解释 / 问答题 / 理论要点卡，`QS`）：新增 `openQbTocSheet` + `QS.seen` 状态；`syncTocBtn` 同时识别 `S` 与 `QS`；`goHome` 清 `QS` 避免残留；已判定条目从总览点入为「回看 · 不重复计数」（`qbReveal(true)`，隐藏判定按钮）；修复 `#qbShow.onclick = qbReveal` 会把事件对象当回看参数的问题。
- 药分 / 药剂：顶栏新增 `☰ 总览`（仅答题中显示）；底部抽屉列出本轮全部题目（题号、题干摘要、题型/章节、对/错/未答徽章、当前高亮），点任意一题跳转；已答题从总览点入为「回看 · 不重复计数」；`S.seen` 随 `K_PROG` 进度保存/恢复；≤430px 顶栏隐藏「错题本」文字只留角标，≤350px 再压缩间距保证 320px 不截断。
- 测试：`_fenji/test/e2e_toc_yaohua.py`、`_fenji/test/e2e_toc_fenji.py`；旧回归 e2e_fenji / e2e_nav_back / e2e_mistake_migration 全过。
