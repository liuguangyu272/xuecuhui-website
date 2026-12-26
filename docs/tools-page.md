# 官网「小帮手」独立页面（2026-12-26）

- 背景：首页小帮手工具越加越多，区块会越来越长。拆出独立页面 `web/tools.html`（线上 `/tools.html`），首页只留一个跳转框。
- 首页 `web/index.html`：05 小帮手区块保留 `id="tools"`（旧锚点仍可定位），内部 `#toolGrid` 换成 `#toolsEntry` 跳转卡（工具标记 + 动态说明 + 打开小帮手）；顶栏与移动端快捷入口的「小帮手」改为 `tools.html`。
- 其余子页（announcements / activities / activity / library / exams / join）顶栏「小帮手」由 `index.html#tools` 改为 `tools.html`。
- 新页面 `web/tools.html`：沿用站内页头/页脚，`#toolCount` 显示已上线数量，`#toolGrid` 复用 `assets/app.js` 的 `renderHomeTools()`，工具数据仍来自 `/api/data` 的 `tools`（内容台维护），并自动附上人体解剖复习入口。
- `assets/app.js`：新增 `renderToolsEntry()` 渲染首页跳转框（数量、工具名列表、前 5 个工具标记）；`renderHomeTools()` 同步写入 `#toolCount`。
- `assets/style.css`：新增 `.tools-entry*`、`.tools-page`、`.tools-count` 样式与窄屏竖排规则。
- 资源版本参数：`style.css` / `app.js` 由 `?v=20261224-launch` 统一升到 `?v=20261226-tools`。
- 测试：`_fenji/test/e2e_home_tools.py`（首页跳转框/导航链接/工具页清单/窄屏堆叠/无 JS 报错）。

## 各平台根层回退同步（2026-12-26）

- 小帮手独立页上线后，各平台最外层「返回/退出」统一指向 `../tools.html`（原先 `../` 或 `../index.html#tools` 回官网首页）。
- 药化 `index.html`：`HOME_URL = "../tools.html"`（由 `build_site.py` 重建 `site/index.html` 后上传）；首页返回按钮同样走该地址。
- 药分 `web/yaofen/index.html`：根层（`NAV_DEPTH<=0 && !BACK`）点顶栏返回 → `../tools.html`；站内仍按 `NAV_DEPTH` 分级回退。
- 药剂 `web/yaoji/index.html`：根层返回地址 `../` → `../tools.html`。
- 解剖 `web/anatomy/index.html`：顶部「← 返回小帮手」`../index.html#tools` → `../tools.html`。
- 籍采（jicai）为独立单页应用，无站内返回官网入口，浏览器后退自然回到来源页（`tools.html`），未改动。
- 测试：`_fenji/test/e2e_site_back.py`（药分/药剂/药化/解剖根层返回 → tools.html 且站内分级返回不变）。
