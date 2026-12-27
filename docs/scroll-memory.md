# 药分 / 药剂：回退位置记忆（2026-12-27）

- 参照药化平台：从长列表点入下一层再返回，停在原来的滚动位置，不跳回顶部。
- 两个平台（`web/yaofen/index.html`、`web/yaoji/index.html`）共用同一套实现：
  - `SCROLL_POS = { home, book, syl }` 记录各视图滚动位置；`CUR_VIEW` 标记当前视图（`home` / `book` / `syl` / `quiz` / `review` / `done`）。
  - `snapshotScroll()`：每次切换视图前记下当前视图滚动位置；`applyViewScroll(view, y)`：渲染后立即、下一帧、80ms 各恢复一次，避免字体/布局撑开导致偏移。
  - `goHome(keepScroll, restoreScroll)`：首页内部重渲染仍 `goHome(true)` 保持原位；从教学要求/答题/错题本/完成页返回（含顶栏「首页」、浏览器后退 `popstate`、返回按钮）用 `goHome(false, true)` 恢复先前位置；`syl-chgo` 选章回首页仍置顶。
  - `wrongBook(restore)`：进入错题回顾前保存错题本位置；返回（顶部「返回错题本」、浏览器后退、只练错题本结束）`wrongBook(true)` 恢复；移除/清空错题本也保持当前位置；从首页新进入仍从顶部。
  - `openOne` 返回按钮改走 `navBack()`，与浏览器后退同一条分级回退路径。
  - 教学要求页、首页答题、错题本、内容台关闭均接入位置记忆；`ct.js` 关闭内容台时调用 `goHome(false, true)`。
- 测试：`_fenji/test/e2e_scroll_memory.py`（两站各 18 项：教学要求/答题/首页按钮/错题回顾/浏览器后退/移除错题/错题本回首页/内容台关闭的滚动位置恢复与无报错）。
