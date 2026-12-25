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
