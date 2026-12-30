# 药分本科真题回忆组（2026-12-30）

新增 `x4` 章「药分本科真题回忆（2023 / 2025-26 期末，非官方答案）」，40 题，答案全部标注非官方。来源为用户 2026-12-30 提供的小红书三份回忆版：

1. 「药剂2023药分」
2. 「25-26(2) 药分期末」（药学专业）
3. 「1 单选题（40 个）…」（含简答 8 项、计算 2 项）

## 边界

- 题干是回忆版考点的整理重述，**不是原卷**；来源标注写在题干开头：`〔2023 药分·…〕`、`〔25-26(2) 期末·…〕`、`〔40 单选版·…〕`。
- 回忆未给出的结构式、选项、数值，用「示例数据为说明方法用」的标注或「按教材/现行药典整理」处理。
- 所有单选题解析以 `【非官方解析，仅供参考】` 开头，简答/问答/计算答案以 `【非官方答案，仅供参考】` 开头。
- 首页副标题、章节面板分组、页脚均注明「答案非官方」；章节卡片元信息为「回忆版 · 40 题」。

## 题量与分布

| 题型 | 题号 | 数量 |
|---|---|---|
| 单选 | SX4-01 ~ SX4-12 | 12 |
| 简答（新题型 `short`） | JX4-01 ~ JX4-20 | 20 |
| 问答 | QX4-01 ~ QX4-03 | 3 |
| 计算 | NX4-01 ~ NX4-05 | 5 |
| 合计 | | 40 |

药分全库由 196 → **236** 题（`QB_TOTAL=236`）。药剂库未改。

## 回忆条目 → 题号

- 25-26(2) 期末 单选考点：维生素E含量测定（SX4-01）、坂口反应（SX4-02）、亚硝基铁氰化钠反应（SX4-03）、庆大霉素C检测器（SX4-04）、四环素性质（SX4-05）、药典杂质检查送分题（SX4-06~09）。
- 25-26(2) 期末 简答 8 题：JX4-04 ~ JX4-11；计算 4 题：NX4-01 ~ NX4-04。
- 2023 药分 单选：阿托品、普鲁卡因、生物碱沉淀试剂（SX4-10~12）；配伍鉴别（JX4-20）；简答 3 题：JX4-01 ~ JX4-03；问答 3 题：QX4-01 ~ QX4-03。
- 40 单选版 简答 8 题：JX4-12 ~ JX4-19；计算 2 题：NX4-02（杂质限度）、NX4-05（滴定度+原料药含量）。

## 代码改动

- 新增 `resources/question-banks/yaofen/data_zhenti.js`（由 `_fenji/tools/add_fenji_recall.py` 生成）。
- `web/yaofen/index.html`：加载 `data_zhenti.js`；`TYPES` 增 `short`（简答题，J）；`CHAPS` 增 `x4`；章节面板单列回忆分组；`QB_TOTAL` 196→236；`BUILD` 2026-12-30；页脚与副标题注明非官方。
- `web/yaofen/ct.js` / `ct.css`：`LETTER_BY_TYPE` 增 `short:"J"`；新增 `.t-short` 标签样式。
- `web/yaofen/chaps.json` 增 x4；`services/console/gen_data.js` 的 `YF_FILES` 增 `data_zhenti.js`。
- 测试：新增 `test/e2e_yaofen_recall.py`；`e2e_fenji.py`、`e2e_ct_fenji.py`、`e2e_mistake_migration.py`、`e2e_console.py` 中 196/197/49 等断言同步为 236/237/61。

## 验证

- 本地 `e2e_yaofen_recall.py`、`e2e_fenji.py`、`e2e_ct_fenji.py`、`e2e_mistake_migration.py`、`e2e_toc_fenji.py`、`e2e_scroll_memory.py`、`e2e_nav_back.py`、`e2e_yaoji_exp_picks.py` 全部通过。
- 线上 `/yaofen/` 用 Playwright 核对 236 题、回忆组 40 题、简答题 20 题、非官方标记与章节面板分组。
