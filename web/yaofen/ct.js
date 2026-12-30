/* ============================================================
   济群-药分 / 药剂学习平台 · 平台内内容台（2026-12-27）
   - 读取 patch.js 的 window.FJ_CT 覆盖层（由 index.html 应用）
   - 编辑先存本机草稿，点「发布到线上」后写服务端 patch.js
   ============================================================ */
(function(){
  "use strict";
  if (typeof TYPES === "undefined" || typeof CHAPS === "undefined") return;

  const SUBJECT = /\/yaoji\//.test(location.pathname) ? "yj" : "yf";
  const SUBJECT_NAME = SUBJECT === "yj" ? "药剂" : "药分";
  const DRAFT_KEY = SUBJECT + "_ct_draft";
  const OBF_KEY = (function(){ try { return atob("WFkwcTAzNGl3VlFP"); } catch (e) { return ""; } })();
  const LETTER_BY_TYPE = { single:"S", multi:"M", blank:"B", qa:"Q", short:"J", calc:"N", term:"T", rx:"R" };

  const clone = o => JSON.parse(JSON.stringify(o));
  const $id = s => document.getElementById(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const isChoice = q => q && (q.type === "single" || q.type === "multi");
  const typeName = k => (TYPES[k] && TYPES[k].name) || k;
  const typeList = () => Object.keys(TYPES).map(k => ({k: k, name: TYPES[k].name}));
  const chapList = () => CHAPS.map(c => ({id: c.id, name: (c.no ? "第" + c.no + "章 " : "") + (c.short || c.name)}));
  const chapName = id => {
    const c = CHAPS.find(x => x.id === id);
    return c ? (c.no ? "第" + c.no + "章 " : "") + (c.short || c.name) : id;
  };

  const base = (window.FJ_BASE || []).slice();
  const baseMap = {};
  base.forEach(q => { baseMap[q.id] = q; });

  function pubPatch(){
    const p = window.FJ_CT;
    if (!p || typeof p !== "object") return {rev:0, ts:0, at:"", upsert:{}, remove:[]};
    return {
      rev: p.rev || 0, ts: p.ts || 0, at: p.at || "",
      upsert: clone(p.upsert || {}),
      remove: Array.isArray(p.remove) ? p.remove.slice() : []
    };
  }
  let published = pubPatch();
  let P = clone(published);
  let view = "list";
  let isNew = false;
  let form = null;
  let filter = {q: "", type: "all", chap: "all"};
  let root = null;
  let busy = false;

  /* ---------- 补丁应用 / 草稿计算 ---------- */
  function applyPatchToQB(patch){
    const up = (patch && patch.upsert) || {};
    const rm = new Set((patch && patch.remove) || []);
    const out = [], seen = new Set();
    base.forEach(q => {
      if (rm.has(q.id)) return;
      if (Object.prototype.hasOwnProperty.call(up, q.id)){
        out.push(Object.assign({}, q, clone(up[q.id])));
        seen.add(q.id);
      } else {
        out.push(clone(q));
      }
    });
    Object.keys(up).forEach(id => {
      if (!seen.has(id) && !rm.has(id)) out.push(clone(up[id]));
    });
    window.QB = out;
  }
  function rebuildQB(patch){ applyPatchToQB(patch || P); }

  function itemSig(q){
    if (!q) return "";
    const keys = Object.keys(q).filter(k => k !== "oldId" && k !== "wasId" && q[k] !== undefined).sort();
    const o = {};
    keys.forEach(k => {
      let v = q[k];
      if (k === "ans" && Array.isArray(v)) v = v.map(Number).sort((a, b) => a - b);
      else if (Array.isArray(v)) v = v.map(x => String(x).replace(/\r\n?/g, "\n"));
      else if (typeof v === "string") v = v.replace(/\r\n?/g, "\n");
      o[k] = v;
    });
    return JSON.stringify(o);
  }
  /* 线上/草稿相对基础数据的改动数（用于列表徽标与线上说明） */
  function patchDirty(patch){
    if (!patch) return 0;
    let n = Array.isArray(patch.remove) ? patch.remove.length : 0;
    const up = patch.upsert || {};
    Object.keys(up).forEach(id => {
      const b = baseMap[id];
      if (!b || itemSig(b) !== itemSig(up[id])) n++;
    });
    return n;
  }
  /* 两份补丁之间的差异数（未发布草稿 = P 与 published 的差异） */
  function patchDiffCount(a, b){
    a = a || {upsert: {}, remove: []};
    b = b || {upsert: {}, remove: []};
    const ua = a.upsert || {}, ub = b.upsert || {};
    let n = 0;
    const ids = new Set(Object.keys(ua).concat(Object.keys(ub)));
    ids.forEach(id => { if (JSON.stringify(ua[id] || null) !== JSON.stringify(ub[id] || null)) n++; });
    const ra = new Set(a.remove || []), rb = new Set(b.remove || []);
    ra.forEach(id => { if (!rb.has(id)) n++; });
    rb.forEach(id => { if (!ra.has(id)) n++; });
    return n;
  }
  const unpublishedCount = () => patchDiffCount(P, published);

  function saveLocal(){
    try{
      if (unpublishedCount() > 0){
        localStorage.setItem(DRAFT_KEY, JSON.stringify({
          baseRev: published.rev || 0,
          patch: {upsert: P.upsert, remove: P.remove},
          ts: Date.now()
        }));
      } else {
        localStorage.removeItem(DRAFT_KEY);
      }
    } catch (e) {}
  }
  function readLocal(){
    try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); } catch (e) { return null; }
  }
  function clearLocal(){
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
  }

  /* ---------- 提示 ---------- */
  let toastTimer = null;
  function toast(msg){
    let el = document.querySelector(".ct-toast");
    if (!el){
      el = document.createElement("div");
      el.className = "ct-toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("on"), 1800);
  }

  /* ---------- 新题编号 ---------- */
  function nextId(type, chap){
    const letter = LETTER_BY_TYPE[type] || "S";
    const code = String(chap || "").charAt(0) === "c" ? String(chap).slice(1) : String(chap || "").toUpperCase();
    const re = new RegExp("^" + letter + code + "-(\\d+)$");
    let mx = 0;
    const seen = {};
    base.forEach(q => { seen[q.id] = 1; });
    Object.keys(P.upsert || {}).forEach(id => { seen[id] = 1; });
    (P.remove || []).forEach(id => { seen[id] = 1; });
    Object.keys(seen).forEach(id => {
      const m = String(id).match(re);
      if (m) mx = Math.max(mx, Number(m[1]));
    });
    return letter + code + "-" + String(mx + 1).padStart(2, "0");
  }
  function nextNo(type, chap){
    let mx = 0;
    base.concat(Object.values(P.upsert || {})).forEach(q => {
      if (!q || q.type !== type || q.chap !== chap) return;
      const n = parseInt(q.no, 10);
      if (!isNaN(n) && n > mx) mx = n;
    });
    return String(mx + 1);
  }

  /* ---------- 视图渲染 ---------- */
  function ensureRoot(){
    if (root) return root;
    root = document.createElement("div");
    root.id = "ctRoot";
    root.className = "ct-root";
    root.hidden = true;
    document.body.appendChild(root);
    return root;
  }

  function updateMeta(){
    const el = $id("ctMeta");
    if (!el) return;
    const live = patchDirty(published);
    const un = unpublishedCount();
    const pubTxt = published.rev
      ? "线上 v" + published.rev + (published.at ? " · " + published.at : "")
      : "线上暂无人工修改";
    el.textContent = pubTxt + " · 已发布改动 " + live + " 处 · 草稿 " + un + " 处未发布 · 共 " + window.QB.length + " 题";
  }

  function render(){
    if (!root) return;
    root.hidden = false;
    if (view === "list") renderList();
    else renderEdit();
  }

  function renderList(){
    const types = typeList();
    const chaps = chapList();
    root.innerHTML = `
      <div class="ct-head">
        <div class="ct-head-main">
          <div class="ct-title">内容台 · 济群-${SUBJECT_NAME}</div>
          <div class="ct-meta" id="ctMeta"></div>
        </div>
        <button class="ct-close" id="ctClose" type="button">✕ 返回平台</button>
      </div>
      <div class="ct-tools">
        <input class="ct-search" id="ctSearch" type="search" placeholder="搜索题干 / 选项 / ID" value="${esc(filter.q)}" autocomplete="off">
        <select class="ct-sel" id="ctTypeSel"><option value="all">全部题型</option>${types.map(t => `<option value="${t.k}"${filter.type === t.k ? " selected" : ""}>${esc(t.name)}</option>`).join("")}</select>
        <select class="ct-sel" id="ctChapSel"><option value="all">全部章节</option>${chaps.map(c => `<option value="${c.id}"${filter.chap === c.id ? " selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
        <button class="ct-btn pri" id="ctNew" type="button">＋ 新增题目</button>
      </div>
      <div class="ct-tip">点任意题目可修订题干、选项、答案与解析。修改先保存在本机草稿，点「发布到线上」后才会对所有人生效；发布前会自动备份旧版。</div>
      <div class="ct-list" id="ctItems"></div>
      <div class="ct-foot" id="ctFoot"></div>`;

    $id("ctClose").onclick = closeConsole;
    $id("ctSearch").oninput = e => { filter.q = e.target.value || ""; renderItems(); };
    $id("ctTypeSel").onchange = e => { filter.type = e.target.value; renderItems(); };
    $id("ctChapSel").onchange = e => { filter.chap = e.target.value; renderItems(); };
    $id("ctNew").onclick = () => openNew();
    renderItems();
    renderFoot();
    updateMeta();
  }

  function filteredList(){
    const kw = String(filter.q || "").trim().toLowerCase();
    const typeOrder = {};
    Object.keys(TYPES).forEach((k, i) => { typeOrder[k] = i; });
    const chapOrder = {};
    CHAPS.forEach((c, i) => { chapOrder[c.id] = i; });
    return window.QB.filter(q => {
      if (filter.type !== "all" && q.type !== filter.type) return false;
      if (filter.chap !== "all" && q.chap !== filter.chap) return false;
      if (!kw) return true;
      const hay = [q.id, q.q, q.a || "", (q.opts || []).join(" "), q.exp || ""].join(" ").toLowerCase();
      return hay.includes(kw);
    }).sort((a, b) => {
      const t = (typeOrder[a.type] == null ? 99 : typeOrder[a.type]) - (typeOrder[b.type] == null ? 99 : typeOrder[b.type]);
      if (t) return t;
      const c = (chapOrder[a.chap] == null ? 99 : chapOrder[a.chap]) - (chapOrder[b.chap] == null ? 99 : chapOrder[b.chap]);
      if (c) return c;
      return String(a.id).localeCompare(String(b.id), undefined, {numeric: true});
    });
  }

  const MAX_LIST = 300;
  function renderItems(){
    const box = $id("ctItems");
    if (!box) return;
    const all = filteredList();
    if (!all.length){
      box.innerHTML = `<div class="ct-empty">没有符合条件的题目</div>`;
      return;
    }
    const list = all.slice(0, MAX_LIST);
    const more = all.length > MAX_LIST ? `<div class="ct-empty">共 ${all.length} 条，仅显示前 ${MAX_LIST} 条，请用搜索 / 题型 / 章节缩小范围</div>` : "";
    box.innerHTML = list.map(q => {
      const up = P.upsert && P.upsert[q.id];
      const badge = up ? (baseMap[q.id] ? `<span class="ct-badge">已改</span>` : `<span class="ct-badge new">新增</span>`) : "";
      const stem = String(q.q || "").replace(/\s+/g, " ").trim();
      const title = stem.length > 72 ? stem.slice(0, 72) + "…" : stem;
      return `<button class="ct-row" type="button" data-id="${esc(q.id)}">
        <span class="ct-id">${esc(q.id)}</span>
        <span class="ct-pill t-${esc(q.type)}">${esc(typeName(q.type))}</span>
        <span class="ct-row-main">${esc(title)}<small>${esc(chapName(q.chap))}</small></span>
        ${badge}
        <span class="ct-arrow">›</span>
      </button>`;
    }).join("") + more;
    box.querySelectorAll(".ct-row").forEach(b => {
      b.onclick = () => openEdit(b.dataset.id);
    });
  }

  function renderFoot(){
    const el = $id("ctFoot");
    if (!el) return;
    const un = unpublishedCount();
    const live = patchDirty(published);
    const removed = (P.remove || []).length;
    el.innerHTML = `
      <div class="ct-stat">线上 v${published.rev || 0}${published.at ? " · " + published.at : ""} ｜ 已发布改动 ${live} 处 ｜ 草稿 ${un} 处未发布${removed ? "（删除 " + removed + " 题）" : ""}</div>
      <div class="ct-acts">
        ${removed ? `<button class="ct-btn" id="ctRestoreDel" type="button">恢复已删除（${removed}）</button>` : ""}
        <button class="ct-btn" id="ctDiscard" type="button"${un ? "" : " disabled"}>还原草稿</button>
        <button class="ct-btn pri" id="ctPublish" type="button"${un && !busy ? "" : " disabled"}>${busy ? "发布中…" : "发布到线上"}</button>
      </div>`;
    if ($id("ctRestoreDel")) $id("ctRestoreDel").onclick = restoreRemoved;
    $id("ctDiscard").onclick = discardDraft;
    $id("ctPublish").onclick = publish;
  }

  function restoreRemoved(){
    if (!(P.remove || []).length) return;
    if (!confirm("恢复全部已删除的题目？")) return;
    P.remove = [];
    rebuildQB(); saveLocal();
    render();
  }
  function discardDraft(){
    if (!unpublishedCount()) return;
    if (!confirm("丢弃全部未发布的草稿改动，回到线上版本？")) return;
    P = clone(published);
    rebuildQB(); clearLocal();
    filter = {q: "", type: "all", chap: "all"};
    render();
    toast("已还原草稿");
  }

  /* ---------- 编辑 ---------- */
  function openNew(){
    isNew = true;
    const chap = filter.chap !== "all" ? filter.chap : (CHAPS[0] && CHAPS[0].id) || "c1";
    const type = filter.type !== "all" ? filter.type : "single";
    form = {id: "", type: type, chap: chap, no: "", q: "", opts: (type === "single" || type === "multi") ? ["", "", "", ""] : undefined, ans: [], a: "", exp: ""};
    view = "edit";
    render();
  }
  function openEdit(id){
    const q = window.QB.find(x => x.id === id);
    if (!q) return;
    isNew = false;
    form = clone(q);
    if (isChoice(form)){
      if (!Array.isArray(form.opts)) form.opts = ["", "", "", ""];
      if (!Array.isArray(form.ans)) form.ans = [];
      form.ans = form.ans.map(Number).filter(x => !isNaN(x));
    } else {
      form.a = form.a || "";
    }
    view = "edit";
    render();
  }

  function syncForm(){
    if (!form) return;
    const qEl = $id("ctFQ"); if (qEl) form.q = qEl.value;
    const aEl = $id("ctFA"); if (aEl) form.a = aEl.value;
    const eEl = $id("ctFExp"); if (eEl) form.exp = eEl.value;
    const tEl = $id("ctFType"); if (tEl) form.type = tEl.value;
    const cEl = $id("ctFChap"); if (cEl) form.chap = cEl.value;
    if (isChoice(form)){
      const arr = [];
      document.querySelectorAll(".ct-opt").forEach(inp => { arr[Number(inp.dataset.oi)] = inp.value; });
      form.opts = arr;
    }
  }

  function renderEdit(){
    const q = form;
    const choice = isChoice(q);
    const types = typeList();
    const chaps = chapList();
    const idPreview = isNew ? nextId(q.type, q.chap) : q.id;
    const optRows = choice ? (q.opts || []).map((opt, i) => {
      const picked = (q.ans || []).map(Number).includes(i);
      const letter = "ABCDEF"[i] || String(i + 1);
      return `<div class="ct-optrow">
        <button type="button" class="ct-pick${picked ? " on" : ""}${q.type === "multi" ? " sq" : ""}" data-pick="${i}" title="设为正确答案">${picked ? "✓" : letter}</button>
        <input class="ct-opt" data-oi="${i}" type="text" value="${esc(opt)}" placeholder="选项 ${letter}">
        ${(q.opts || []).length > 2 ? `<button type="button" class="ct-delopt" data-delopt="${i}" title="删除此项">×</button>` : ""}
      </div>`;
    }).join("") : "";

    root.innerHTML = `
      <div class="ct-head">
        <div class="ct-head-main">
          <div class="ct-title">${isNew ? "新增题目" : "编辑题目"} <span class="ct-id">${esc(idPreview)}</span></div>
          <div class="ct-meta">${esc(typeName(q.type))} · ${esc(chapName(q.chap))}${isNew ? " · 保存时自动生成 ID" : ""}</div>
        </div>
        <button class="ct-close" id="ctToList" type="button">← 返回列表</button>
      </div>
      <div class="ct-edit">
        <div class="ct-row2">
          <label class="ct-fld"><span>题型</span>${isNew
            ? `<select class="ct-in" id="ctFType">${types.map(t => `<option value="${t.k}"${q.type === t.k ? " selected" : ""}>${esc(t.name)}</option>`).join("")}</select>`
            : `<input class="ct-in" type="text" value="${esc(typeName(q.type))}" disabled>`}</label>
          <label class="ct-fld"><span>章节</span><select class="ct-in" id="ctFChap">${chaps.map(c => `<option value="${c.id}"${q.chap === c.id ? " selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
        </div>
        <label class="ct-fld"><span>题干 / 术语</span><textarea class="ct-in ct-ta" id="ctFQ" rows="3" placeholder="题目内容">${esc(q.q || "")}</textarea></label>
        ${choice ? `
          <div class="ct-fld"><span>选项（点左侧${q.type === "multi" ? "方框多选" : "圆框单选"}设为正确答案）</span>
            <div class="ct-opts">${optRows}</div>
            ${(q.opts || []).length < 6 ? `<button type="button" class="ct-btn" id="ctAddOpt">＋ 添加选项</button>` : ""}
          </div>
          <label class="ct-fld"><span>解析（可选）</span><textarea class="ct-in ct-ta" id="ctFExp" rows="3" placeholder="答案解析">${esc(q.exp || "")}</textarea></label>
        ` : `
          <label class="ct-fld"><span>参考答案</span><textarea class="ct-in ct-ta ct-ta-lg" id="ctFA" rows="9" placeholder="参考答案">${esc(q.a || "")}</textarea></label>
        `}
      </div>
      <div class="ct-foot">
        <div class="ct-stat">${isNew ? "新题按题型字母 + 章号自动编号" : "改章节不会改 ID；发布后原错题本按 ID 仍可对应"}</div>
        <div class="ct-acts">
          ${isNew ? "" : `<button class="ct-btn danger" id="ctDel" type="button">删除本题</button>`}
          <button class="ct-btn" id="ctCancel" type="button">取消</button>
          <button class="ct-btn pri" id="ctSave" type="button">保存到草稿</button>
        </div>
      </div>`;

    $id("ctToList").onclick = backToList;
    $id("ctCancel").onclick = backToList;
    $id("ctSave").onclick = saveEdit;
    if ($id("ctDel")) $id("ctDel").onclick = deleteEditing;
    const typeSel = $id("ctFType");
    if (typeSel) typeSel.onchange = () => { syncForm(); const nextChoice = isChoice(form); if (nextChoice && !Array.isArray(form.opts)) form.opts = ["", "", "", ""]; renderEdit(); };
    $id("ctFChap").onchange = () => { syncForm(); renderEdit(); };
    root.querySelectorAll(".ct-pick").forEach(b => {
      b.onclick = () => {
        syncForm();
        const i = Number(b.dataset.pick);
        let ans = (form.ans || []).map(Number);
        if (form.type === "single") ans = [i];
        else ans = ans.includes(i) ? ans.filter(x => x !== i) : ans.concat(i).sort((a, b) => a - b);
        form.ans = ans;
        renderEdit();
      };
    });
    root.querySelectorAll(".ct-delopt").forEach(b => {
      b.onclick = () => {
        syncForm();
        const i = Number(b.dataset.delopt);
        form.opts.splice(i, 1);
        form.ans = (form.ans || []).map(Number).filter(x => x !== i).map(x => x > i ? x - 1 : x);
        renderEdit();
      };
    });
    if ($id("ctAddOpt")) $id("ctAddOpt").onclick = () => { syncForm(); form.opts.push(""); renderEdit(); };
  }

  function backToList(){
    syncForm();
    view = "list";
    form = null;
    render();
  }

  function deleteEditing(){
    if (isNew){ backToList(); return; }
    const id = form.id;
    if (!confirm("从题库删除「" + id + "」？\n\n删除会在「发布到线上」后生效；发布前仍可还原草稿恢复。")) return;
    delete P.upsert[id];
    if (baseMap[id] && !(P.remove || []).includes(id)) P.remove.push(id);
    rebuildQB(); saveLocal();
    view = "list"; form = null;
    render();
    toast("已删除，记得发布");
  }

  function saveEdit(){
    syncForm();
    const q = form;
    q.q = String(q.q || "").trim();
    if (!q.q){ alert("题干不能为空"); return; }
    if (isChoice(q)){
      q.opts = (q.opts || []).map(x => String(x).trim());
      while (q.opts.length > 2 && !q.opts[q.opts.length - 1]) q.opts.pop();
      if (q.opts.length < 2){ alert("至少需要 2 个选项"); return; }
      if (q.opts.some(x => !x)){ alert("选项内容不能为空（选项中间不能留空）"); return; }
      let ans = (q.ans || []).map(Number).filter(i => i >= 0 && i < q.opts.length).sort((a, b) => a - b);
      ans = ans.filter((v, i, a) => a.indexOf(v) === i);
      if (q.type === "single" && ans.length !== 1){ alert("单选题需要设置 1 个正确答案"); return; }
      if (q.type === "multi" && ans.length < 1){ alert("多选题至少设置 1 个正确答案"); return; }
      q.ans = ans;
      if (!q.exp || !String(q.exp).trim()) delete q.exp; else q.exp = String(q.exp).trim();
    } else {
      q.a = String(q.a || "").trim();
      if (!q.a){ alert("参考答案不能为空"); return; }
    }

    const item = {id: isNew ? nextId(q.type, q.chap) : q.id, chap: q.chap, type: q.type, q: q.q};
    const no = isNew ? nextNo(q.type, q.chap) : q.no;
    if (no) item.no = String(no);
    if (isChoice(q)){
      item.opts = q.opts;
      item.ans = q.ans;
      if (q.exp) item.exp = q.exp;
    } else {
      item.a = q.a;
    }

    const b = baseMap[item.id];
    if (b && itemSig(b) === itemSig(item)) delete P.upsert[item.id];
    else P.upsert[item.id] = item;
    P.remove = (P.remove || []).filter(x => x !== item.id);
    rebuildQB(); saveLocal();
    view = "list"; form = null; isNew = false;
    render();
    toast("已保存到本机草稿");
  }

  /* ---------- 发布 ---------- */
  function postPublish(payload, token){
    return fetch("../api/fenji/console/publish", {
      method: "POST",
      headers: {"Content-Type": "application/json", "X-Token": token},
      body: JSON.stringify(payload)
    }).then(r => r.json().catch(() => ({})).then(j => {
      if (r.status === 403){ const e = new Error(j.error || "密令不正确"); e.code = 403; throw e; }
      if (r.status === 409){ const e = new Error(j.error || "云端已有新版本，请刷新页面后重试"); e.code = 409; throw e; }
      if (!r.ok || !j.ok) throw new Error(j.error || ("HTTP " + r.status));
      return j;
    }));
  }

  function publish(){
    const n = unpublishedCount();
    if (!n){ alert("没有未发布的草稿改动"); return; }
    if (!confirm("把本机草稿（" + n + " 处改动）发布到线上？\n\n发布后所有访客刷新即可看到，旧版 patch.js 会自动备份。")) return;
    busy = true; renderFoot();
    const payload = {
      subject: SUBJECT,
      baseRev: published.rev || 0,
      patch: {upsert: P.upsert, remove: P.remove}
    };
    postPublish(payload, OBF_KEY).then(j => {
      const rev = j.rev || ((published.rev || 0) + 1);
      const msg = "已发布 v" + rev + "：" + n + " 处改动" + (j.backup ? "\n备份：" + j.backup : "");
      clearLocal();
      alert(msg);
      location.href = location.pathname + "?v=" + Date.now();
    }).catch(err => {
      busy = false; renderFoot();
      if (err && err.code === 403){
        const k = prompt("内容台密令不正确，请输入密令重试：", "");
        if (k && k.trim()){
          postPublish(payload, k.trim()).then(j => {
            clearLocal();
            alert("已发布 v" + (j.rev || ((published.rev || 0) + 1)) + "：" + n + " 处改动");
            location.href = location.pathname + "?v=" + Date.now();
          }).catch(e2 => alert("发布失败：" + e2.message));
        }
        return;
      }
      if (err && err.code === 409){
        alert(err.message);
        location.reload();
        return;
      }
      alert("发布失败：" + (err && err.message ? err.message : err));
    });
  }

  /* ---------- 打开 / 关闭 ---------- */
  function openConsole(){
    ensureRoot();
    published = pubPatch();
    P = clone(published);
    const d = readLocal();
    if (d && d.patch && Number(d.baseRev) === Number(published.rev || 0) && patchDiffCount(d.patch, published) > 0){
      if (confirm("发现上次未发布的草稿（" + patchDiffCount(d.patch, published) + " 处改动），要恢复继续编辑吗？\n\n点「取消」将丢弃该草稿。")){
        P.upsert = clone(d.patch.upsert || {});
        P.remove = clone(d.patch.remove || []);
        rebuildQB();
      } else {
        clearLocal();
      }
    } else if (d){
      clearLocal();
    }
    view = "list"; form = null; isNew = false;
    filter = {q: "", type: "all", chap: "all"};
    document.documentElement.classList.add("ct-open");
    render();
  }

  function closeConsole(){
    const n = unpublishedCount();
    if (n && !confirm("草稿还有 " + n + " 处改动未发布（已存本机，下次打开内容台可恢复）。返回平台？")) return;
    root.hidden = true;
    document.documentElement.classList.remove("ct-open");
    rebuildQB(published);
    if (typeof goHome === "function"){ try { goHome(false, true); } catch (e) {} }
  }

  document.addEventListener("click", function(e){
    const btn = e.target && e.target.closest ? e.target.closest("#ctOpen") : null;
    if (!btn) return;
    e.preventDefault();
    openConsole();
  });
  document.addEventListener("keydown", function(e){
    if (e.key !== "Escape" || !root || root.hidden) return;
    if (view !== "list"){ backToList(); return; }
    closeConsole();
  });

  /* 首次进入时如已发布补丁，页面加载阶段 index 已套用；这里只填提示 */
  if (window.FJ_CT && window.FJ_CT.rev){
    console.log("%c内容台 · 济群-" + SUBJECT_NAME + " 已加载补丁 v" + window.FJ_CT.rev,
      "color:#2563a8;font-weight:700");
  }
})();
