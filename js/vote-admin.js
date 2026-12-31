// 管理後台：#admin。只有 Rules 裡 ADMIN_UID 那個 Google 帳號讀得到資料。
import { getApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getDatabase, ref, get, set, update } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';
import { match, reasonLang } from './vote-lib.js?v=20270101a';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const B = 'min-h-[44px] rounded-xl px-4 font-bold text-sm ';
let chart;
const chartJs = () => window.Chart ? Promise.resolve() : new Promise((ok, no) => { const s = el('script'); s.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });

export async function mountAdmin(root, ctx) {
  const auth = getAuth(getApp());
  root.replaceChildren(el('h2', 'text-xl font-black mb-3', '管理後台'), el('p', '', '確認登入狀態中…'));
  // 重新整理後，Firebase 要一點時間才會還原登入狀態；等它還原完再判斷，登入過就直接進後台（登入會一直保留到登出）
  try { await (auth.authStateReady ? auth.authStateReady() : new Promise(r => { const off = onAuthStateChanged(auth, () => { off(); r(); }); })); } catch {}
  if (auth.currentUser && !auth.currentUser.isAnonymous) return panel(root, ctx);
  root.replaceChildren(el('h2', 'text-xl font-black mb-3', '管理後台'));
  const b = el('button', B + 'bg-sky-500 text-white', 'Google 登入（管理員）');
  b.onclick = async () => { try { await signInWithPopup(auth, new GoogleAuthProvider()); panel(root, ctx); } catch { alert('登入失敗'); } };
  root.append(b);
}
// 把某一年的票統計成結果（結算用）。候選名稱存快照：之後改試算表，歷年結果頁也不會跟著變
function tallyOf(votes, cats, songs, year) {
  const mk = () => Object.fromEntries(cats.map(c => [c.id, {}]));
  const all = mk(), goog = mk(), dropped = {}; let total = 0, totalG = 0;
  // 只算「現在仍是該獎項候選」的票：試算表改過分類（例：某首歌原本誤標成 Unit 曲）後，投在錯誤獎項的票不列入
  const cm = Object.fromEntries(cats.map(c => [c.id, c])), empty = new Set(cats.filter(c => { try { return !Object.values(songs).some(s => match(c, s)); } catch { return false; } }).map(c => c.id));
  // 獎項一首候選都沒有＝試算表出問題，這個獎項的票全部照算，不排除
  const ok = (c, id) => { if (empty.has(c)) return true; const s = songs[id]; if (!s) return false; try { return match(cm[c], s); } catch { return true; } };
  Object.values(votes).forEach(v => { total++; const g = v.via === 'google'; if (g) totalG++;
    Object.entries(v.choices || {}).forEach(([c, a]) => Object.values(a).forEach(id => { if (!all[c]) return; if (!ok(c, id)) { const k = c + '|' + id; dropped[k] = (dropped[k] || 0) + 1; return; } all[c][id] = (all[c][id] || 0) + 1; if (g) goog[c][id] = (goog[c][id] || 0) + 1; })); });
  const titles = {}; cats.forEach(c => Object.keys(all[c.id] || {}).forEach(id => { titles[id] = songs[id]?.title || id; }));
  const catNames = Object.fromEntries(cats.map(c => [c.id, c.name]));
  return { all, goog, total, totalG, dropped, result: { year, total, totalGoogle: totalG, tally: all, tallyGoogle: goog, titles, catNames, settledAt: Date.now() } };
}
const saveJson = (obj, name) => { const a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const endOfYear = y => Date.parse(`${y}-12-31T23:59:59.999+08:00`);
// 每次進後台：還沒設截止時間的年度（今年以後、editions 裡有的），自動補成那年 12/31 23:59:59（台灣時間）
async function fillDeadlines(db, year, eds) {
  const done = [];
  for (const y of Object.keys(eds).map(Number).filter(y => y >= year).sort()) {
    try { const v = (await get(ref(db, `config/${y}/deadline`))).val(); if (!v) { await set(ref(db, `config/${y}/deadline`), endOfYear(y)); done.push(y); } } catch {}
  }
  return done;
}
// 上一年截止了但還沒結算 → 後台最上面直接給「結算」按鈕
async function settleBanner(root, { db, songs, year, eds }) {
  const py = Object.keys(eds).map(Number).filter(y => y < year).sort((a, b) => b - a)[0]; if (!py) return;
  let dl = 0, has = false; try { dl = (await get(ref(db, `config/${py}/deadline`))).val() || 0; has = (await get(ref(db, `results/${py}`))).exists(); } catch { return; }
  if (has || !dl || Date.now() < dl) return;
  const box = el('div', 'mb-4 p-4 rounded-2xl bg-sky-50 border-2 border-sky-300');
  const b = el('button', B + 'bg-sky-500 text-white', `結算 ${py} 並公開結果`);
  b.onclick = async () => { if (!confirm(`結算 ${py} 年？結果頁會立刻公開，並下載一份備份（${py}.json）。`)) return;
    b.disabled = true; b.textContent = '結算中…';
    try { const votes = (await get(ref(db, `votes/${py}`))).val() || {}, cs = eds[py]?.categories || [];
      const { result } = tallyOf(votes, cs, songs, py); await set(ref(db, `results/${py}`), result); saveJson(result, `${py}.json`);
      box.replaceChildren(el('p', 'font-bold text-sky-800', `✓ ${py} 已結算並公開（共 ${result.total} 人）。備份檔 ${py}.json 已下載，請收好。`)); }
    catch { b.disabled = false; b.textContent = `結算 ${py} 並公開結果`; alert('結算失敗，請稍後再試'); } };
  box.append(el('p', 'font-black text-sky-900', `${py} 年投票已截止，還沒結算`), el('p', 'text-sm text-slate-600 my-1', '按下去會公開結果頁，並自動下載一份備份檔。'), b);
  root.prepend(box);
}
async function panel(root, { songs, cats, year, eds = {} }) {
  const auth = getAuth(getApp()), db = getDatabase(getApp());
  root.replaceChildren(el('p', '', '載入中…'));
  let votes;
  try { votes = (await get(ref(db, `votes/${year}`))).val() || {}; }
  catch { root.replaceChildren(el('p', '', '沒有權限。請把 database.rules.json 裡的 ADMIN_UID 換成這個 uid 並重新發布：' + auth.currentUser?.uid)); return; }
  const filled = await fillDeadlines(db, year, eds);
  const { all, goog, total, totalG, dropped, result } = tallyOf(votes, cats, songs, year);
  await chartJs().catch(() => {});
  root.replaceChildren(el('h2', 'text-xl font-black', `管理後台｜${year}｜共 ${total} 人（Google ${totalG}／匿名 ${total - totalG}）`), el('p', 'text-xs text-slate-500', `資料時間：${new Date().toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', hour12: false })}（按「更新數據」重新讀取，不用重新整理頁面）`));
  const dk = Object.entries(dropped); if (dk.length) root.append(el('p', 'text-sm text-amber-800 bg-amber-50 rounded-xl p-3 my-2', '已排除不在該獎項候選內的票（試算表分類改過）：' + dk.map(([k, n]) => { const [c, id] = k.split('|'); return `${songs[id]?.title || id}＠${cats.find(x => x.id === c)?.name.zh || c} ${n} 票`; }).join('、')));
  const sel = el('select', 'min-h-[44px] rounded-xl border border-slate-300 px-3'); cats.forEach(c => sel.append(new Option(c.name.zh, c.id)));
  const mode = el('select', 'min-h-[44px] rounded-xl border border-slate-300 px-3'); mode.append(new Option('全部票', 'all'), new Option('僅 Google', 'g'));
  const cv = el('canvas'), row = el('div', 'flex flex-wrap gap-2 my-3');
  const draw = () => { const t = (mode.value === 'g' ? goog : all)[sel.value], e = Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 15);
    chart?.destroy(); if (!window.Chart) return;
    chart = new Chart(cv, { type: 'bar', data: { labels: e.map(x => songs[x[0]]?.title || x[0]), datasets: [{ label: '票數', data: e.map(x => x[1]), backgroundColor: '#7EC2E8' }] }, options: { indexAxis: 'y', plugins: { legend: { display: false } } } }); };
  sel.onchange = mode.onchange = draw;
  const btn = (txt, cls, fn) => { const b = el('button', B + cls, txt); b.onclick = fn; return b; };
  row.append(sel, mode,
    btn('🔄 更新數據', 'bg-sky-500 text-white', async () => { const y = scrollY; await panel(root, { songs, cats, year, eds }); scrollTo(0, y); }),
    btn('結算並公開', 'bg-sky-500 text-white', async () => { if (!confirm('把統計寫入 results/（截止後所有人可讀）？')) return;
      try { await set(ref(db, `results/${year}`), result); alert('已結算'); } catch { alert('寫入失敗'); } }),
    btn('匯出 JSON', 'bg-sky-100 text-sky-700', () => saveJson(result, `${year}.json`)),
    // 依隱私說明：匿名投票（含分享頁與推薦理由）在結果公布 3 個月後刪除；Google 登入的投票保留
    btn('刪除匿名投票（含分享頁與理由）', 'bg-rose-50 text-rose-700', async () => {
      const anon = Object.entries(votes).filter(([, v]) => v.via !== 'google'), codes = new Set(anon.map(([, v]) => v.share).filter(Boolean));
      if (prompt(`將刪除 ${anon.length} 筆匿名投票與 ${codes.size} 個分享頁（含推薦理由），無法復原。請先「結算並公開」與「匯出 JSON」。確定請輸入 DELETE`) !== 'DELETE') return;
      try { let sr = {}; try { sr = (await get(ref(db, `songReasons/${year}`))).val() || {}; } catch {}
        const up = {}; anon.forEach(([u]) => { up[`votes/${year}/${u}`] = null; }); codes.forEach(c => { up[`shares/${year}/${c}`] = null; });
        Object.entries(sr).forEach(([sid, m]) => Object.keys(m || {}).forEach(c => { if (codes.has(c)) up[`songReasons/${year}/${sid}/${c}`] = null; }));
        if (Object.keys(up).length) await update(ref(db), up); alert(`已刪除 ${anon.length} 筆匿名投票`); panel(root, { songs, cats, year, eds }); } catch { alert('失敗'); } }));
  root.append(row, cv, el('p', 'text-xs text-slate-500 mt-4', '結算流程：截止 → 結算並公開 → 匯出 JSON 放到 data/results/' + year + '.json（歷年結果頁會優先讀這份）→ 結果公布 3 個月後按「刪除匿名投票」。Google 登入的投票依隱私說明保留到本人刪除。'));
  await deadlinePanel(root, { db, year, eds, filled });
  await settleBanner(root, { db, songs, year, eds });
  await resultCardsPanel(root, { db, songs, year, eds });
  await analyticsPanel(root, { db, cats, songs, year, votes, all, goog });
  await livePanel(root, { db, cats, songs, year, all, refresh: () => panel(root, { songs, cats, year, eds }) });
  draw();
  await reasonsPanel(root, { db, songs, cats, year });
}
// ---- 最終結果圖卡（社群用）：用已結算的結果（results/年份）畫，和速報圖卡同一套設計，多了票數 ----
async function resultCardsPanel(root, { db, songs, year, eds }) {
  const ys = Object.keys(eds).map(Number).filter(y => y <= year).sort((a, b) => b - a), got = {};
  for (const y of ys) { try { const v = (await get(ref(db, `results/${y}`))).val(); if (v?.tally) got[y] = v; } catch {} }
  const ry = Object.keys(got).map(Number).sort((a, b) => b - a); if (!ry.length) return;
  const box = el('div', 'mb-4 p-4 rounded-2xl bg-amber-50 border-2 border-amber-300');
  box.append(el('h3', 'font-black text-lg', '最終結果圖卡（社群用，1080×1350）'));
  let y = ry[0], lg = 'zh'; const yrow = el('div', 'flex flex-wrap gap-2 my-2'), lrow = el('div', 'flex gap-2 my-2'), grid = el('div', 'flex flex-wrap gap-2'), msg = el('p', 'text-sm text-slate-600 my-1', '');
  const paint = (b, on) => { b.className = B + (on ? 'bg-amber-400 text-slate-900' : 'bg-white text-slate-700 border border-amber-300'); };
  const ybs = ry.length > 1 ? ry.map(k => { const b = el('button', '', String(k)); b.onclick = () => { y = k; ybs.forEach(([kk, bb]) => paint(bb, kk === k)); render(); }; yrow.append(b); return [k, b]; }) : [];
  ybs.forEach(([k, b]) => paint(b, k === y));
  const lbs = [['zh', '中文'], ['ja', '日本語']].map(([k, n]) => { const b = el('button', '', n); b.onclick = () => { lg = k; lbs.forEach(([kk, bb]) => paint(bb, kk === k)); render(); }; lrow.append(b); return [k, b]; });
  lbs.forEach(([k, b]) => paint(b, k === lg));
  // 結果 → 速報圖卡的資料格式：{ cats: { 獎項: [{ i, r, v }] } }；同票同名次
  const data = () => { const d = got[y], cs0 = eds[y]?.categories || [], seen = new Set(), cs = [];
    cs0.forEach(c => { if (seen.has(c.id)) return; (c.group ? cs0.filter(x => x.group === c.group) : [c]).forEach(x => { seen.add(x.id); cs.push({ ...x, name: d.catNames?.[x.id] || x.name }); }); });
    const items = { ...songs }, cats = {};
    cs.forEach(c => { let prev = null, r = 0; cats[c.id] = Object.entries(d.tally[c.id] || {}).sort((a, b) => b[1] - a[1]).map(([i, v], k) => { if (v !== prev) { r = k + 1; prev = v; } if (!items[i]) items[i] = { id: i, title: d.titles?.[i] || i }; return { i, r, v }; }); });
    return { live: { t: d.settledAt, total: d.total, cats }, cats: cs, items }; };
  let busy = false;
  const make = async only => { const m = await import('./live-card.js?v=20270101a'), x = data(); const cv = await m.makeLiveCard({ lang: lg, year: y, live: x.live, cats: x.cats, items: x.items, only, final: true }); const blob = await m.canvasBlob(cv);
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `hinata-result-${y}-${lg}-${only === '_all' ? 'overview' : only}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const run = async (only, label) => { if (busy) return; busy = true; msg.textContent = `製作中：${label}…`; try { await make(only); msg.textContent = `已下載：${label}`; } catch (e) { console.error(e); msg.textContent = '製作失敗，請再按一次'; } busy = false; };
  const render = () => { grid.replaceChildren(); const x = data(), have = x.cats.filter(c => x.live.cats[c.id]?.length);
    const bc = el('button', B + 'bg-sky-500 text-white', '總覽封面（各獎項第 1 名）'); bc.onclick = () => run('_all', '總覽封面'); grid.append(bc);
    have.forEach(c => { const n = c.name[lg] || c.name.zh, b = el('button', B + 'bg-white border border-sky-300 text-sky-800', n); b.onclick = () => run(c.id, n); grid.append(b); });
    const ba = el('button', B + 'bg-slate-800 text-white', `全部下載（${have.length + 1} 張）`);
    ba.onclick = async () => { if (busy) return; busy = true; try { const list = ['_all', ...have.map(c => c.id)]; for (let i = 0; i < list.length; i++) { msg.textContent = `製作中 ${i + 1} / ${list.length}…`; await make(list[i]); await new Promise(r => setTimeout(r, 400)); } msg.textContent = `已下載 ${list.length} 張（瀏覽器若詢問「允許下載多個檔案」請按允許）`; } catch (e) { console.error(e); msg.textContent = '製作失敗，請再按一次'; } busy = false; };
    grid.append(ba); };
  render(); box.append(yrow, lrow, grid, msg, el('p', 'text-xs text-slate-500', '用已結算公開的結果製作（全部票），各獎項圖會顯示名次與票數；總覽封面只放各獎項第 1 名。'));
  root.prepend(box);
}
// ---- 留言總表：每個獎項、每首歌，大家寫了什麼 ----
async function reasonsPanel(root, { db, songs, cats, year }) {
  const box = el('div', 'mt-8'); root.append(box, el('div', 'h-8'));
  box.append(el('h3', 'text-lg font-black mb-2', '留言總表'));
  let data;
  try { data = (await get(ref(db, `songReasons/${year}`))).val() || {}; }
  catch { box.append(el('p', 'text-sm text-rose-700', '讀不到留言。請確認已發布最新的 database.rules.json（songReasons 要允許管理員讀取）。')); return; }
  const rows = []; // { cat, song, code, nick, text }
  Object.entries(data).forEach(([song, byCode]) => Object.entries(byCode || {}).forEach(([code, r]) => Object.entries(r?.c || {}).forEach(([cat, text]) => rows.push({ cat, song, code, nick: r.n || '', text: String(text), only: Object.keys(r.c).length === 1, id: r }))));
  const order = Object.fromEntries(cats.map((c, i) => [c.id, i])), cname = Object.fromEntries(cats.map(c => [c.id, c.name.zh]));
  rows.sort((x, y) => (order[x.cat] ?? 99) - (order[y.cat] ?? 99) || (songs[x.song]?.title || x.song).localeCompare(songs[y.song]?.title || y.song, 'ja'));
  const sel = el('select', 'min-h-[44px] rounded-xl border border-slate-300 px-3'); sel.append(new Option('全部獎項', ''));
  cats.forEach(c => { const n = rows.filter(r => r.cat === c.id).length; if (n) sel.append(new Option(`${c.name.zh}（${n}）`, c.id)); });
  const q = el('input', 'min-h-[44px] rounded-xl border border-slate-300 px-3 flex-1 min-w-[140px]'); q.placeholder = '搜尋歌名、暱稱、留言';
  const bar = el('div', 'flex flex-wrap gap-2 mb-3'), list = el('div', 'space-y-4'), cnt = el('p', 'text-xs text-slate-500 mb-2');
  const csv = el('button', B + 'bg-sky-100 text-sky-700', '匯出留言 CSV');
  csv.onclick = () => { const e = s => '"' + String(s).replace(/"/g, '""') + '"', body = ['獎項,歌名,暱稱,留言,分享代碼', ...rows.map(r => [cname[r.cat] || r.cat, songs[r.song]?.title || r.song, r.nick, r.text, r.code].map(e).join(','))].join('\n');
    const a = el('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + body], { type: 'text/csv' })); a.download = `reasons-${year}.csv`; a.click(); };
  // 一次性：替舊留言補上語言標記（看每個人全部的留言，中文多就標中文、日文多就標日文；分不出來先不標）
  const need = new Set(); Object.values(data).forEach(byCode => Object.entries(byCode || {}).forEach(([code, r]) => { if (!r?.l) need.add(code); }));
  const fill = el('button', B + 'bg-amber-100 text-amber-800', `補上留言語言（${need.size} 人）`); if (!need.size) fill.hidden = true;
  fill.onclick = async () => { const by = {}; rows.forEach(r => { const L = reasonLang(r.text); (by[r.code] ||= { zh: 0, ja: 0 })[L] !== undefined && by[r.code][L]++; });
    const up = {}; let zh = 0, ja = 0, none = 0; Object.entries(data).forEach(([song, byCode]) => Object.entries(byCode || {}).forEach(([code, r]) => { if (r?.l) return; const b = by[code] || { zh: 0, ja: 0 }, L = b.zh > b.ja ? 'zh' : b.ja > b.zh ? 'ja' : '';
      if (L) up[`songReasons/${year}/${song}/${code}/l`] = L; }));
    Object.values(by).forEach(b => b.zh > b.ja ? zh++ : b.ja > b.zh ? ja++ : none++);
    if (!confirm(`將標記：中文 ${zh} 人、日文 ${ja} 人；分不出來 ${none} 人（兩種介面都顯示）。確定？`)) return;
    try { if (Object.keys(up).length) await update(ref(db), up); alert('已補上'); fill.hidden = true; } catch (e) { alert('失敗：請確認已發布新的資料庫規則（songReasons 要允許 l 欄位）'); } };
  bar.append(sel, q, csv, fill); box.append(bar, cnt, list);
  const del = async r => { if (!confirm(`刪除「${r.nick || '匿名'}」在 ${songs[r.song]?.title || r.song} 的這則留言？`)) return;
    const up = { [`shares/${year}/${r.code}/reasons/${r.cat}/${r.song}`]: null };
    up[r.only ? `songReasons/${year}/${r.song}/${r.code}` : `songReasons/${year}/${r.song}/${r.code}/c/${r.cat}`] = null;
    try { await update(ref(db), up); rows.splice(rows.indexOf(r), 1); show(); } catch { alert('刪除失敗'); } };
  const show = () => { const k = q.value.trim().toLowerCase(), v = rows.filter(r => (!sel.value || r.cat === sel.value) && (!k || [songs[r.song]?.title || r.song, r.nick, r.text].some(s => s.toLowerCase().includes(k))));
    cnt.textContent = `共 ${v.length} 則留言`; list.replaceChildren();
    let lastCat = '', lastSong = '', blk;
    v.forEach(r => { if (r.cat !== lastCat) { list.append(el('h4', 'font-black text-sky-700 mt-4', cname[r.cat] || r.cat)); lastCat = r.cat; lastSong = ''; }
      if (r.song !== lastSong) { blk = el('div', 'bg-white rounded-xl p-3 shadow-sm'); blk.append(el('div', 'font-bold mb-1', songs[r.song]?.title || r.song)); list.append(blk); lastSong = r.song; }
      const line = el('div', 'flex items-start gap-2 text-sm py-1 border-t border-slate-100'), t = el('div', 'flex-1'); t.append(el('b', 'text-sky-700', (r.nick || '匿名') + ' '), document.createTextNode('☀️ ' + r.text));
      const x = el('button', 'text-xs text-rose-600 px-2 py-1', '刪除'); x.onclick = () => del(r); line.append(t, x); blk.append(line); }); };
  sel.onchange = show; q.oninput = show; show();
}

// ---- 速報：前台只顯示名次（不含票數）。同票同名次；每個獎項最多存 8 筆（前 5 名含同名次） ----
async function livePanel(root, { db, cats, songs, year, all, refresh }) {
  const rankOf = t => { const out = []; let prev = null, r = 0; Object.entries(t || {}).sort((a, b) => b[1] - a[1]).forEach(([id, n], k) => { if (n !== prev) { r = k + 1; prev = n; } if (r <= 5 && out.length < 8) out.push({ i: id, r, n }); }); return out; };
  const top = cats.map(c => [c, rankOf(all[c.id])]).filter(([, v]) => v.length);
  let cur = null, st = null; try { st = (await get(ref(db, `live/${year}`))).val(); } catch {} cur = st && !st.off ? st : null; // st=資料庫裡的紀錄（撤下後仍保留回數與上一回名次，只標 off）；cur=目前公開中的
  const box = el('div', 'mt-8 p-4 rounded-2xl bg-amber-50 border border-amber-200');
  box.append(el('h3', 'text-lg font-black', '速報（前台只顯示名次）'),
    el('p', 'text-sm text-slate-600 my-1', cur ? `目前公開：第 ${cur.round} 回（${new Date(cur.t).toLocaleString('zh-TW', { hour12: false })}）` : '目前沒有公開的速報'));
  const pv = el('details', 'my-2'); pv.append(el('summary', 'cursor-pointer font-bold text-sm', '預覽這次要發布的內容（括號是票數，只有你看得到）'));
  top.forEach(([c, v]) => { const d = el('div', 'text-sm mt-2'); d.append(el('b', '', c.name.zh + '：')); d.append(document.createTextNode(v.map(x => `${x.r}. ${songs[x.i]?.title || x.i}（${x.n}）`).join('　'))); pv.append(d); });
  const row = el('div', 'flex flex-wrap gap-2');
  const b1 = el('button', B + 'bg-amber-400 text-slate-900', `發布第 ${(st?.round || 0) + 1} 回速報`);
  b1.onclick = async () => { if (!top.length) return alert('還沒有票'); if (!confirm('以目前票數發布速報？前台會顯示各獎項前 5 名（只有名次）。')) return;
    try { await set(ref(db, `live/${year}`), { round: (st?.round || 0) + 1, t: Date.now(), ...(st?.cats ? { prev: { round: st.round || 1, t: st.t || 0, cats: st.cats } } : {}), cats: Object.fromEntries(top.map(([c, v]) => [c.id, v.map(({ i, r }) => ({ i, r }))])) }); alert('已發布'); refresh(); } catch { alert('發布失敗：請確認資料庫規則已加入 live'); } };
  const b2 = el('button', B + 'bg-white text-rose-700 border border-rose-200', '撤下速報');
  b2.onclick = async () => { if (!cur || !confirm('撤下後前台不再顯示速報（回數會保留，下次發布接續）。確定？')) return; try { await set(ref(db, `live/${year}`), { ...cur, off: true }); alert('已撤下（回數與名次紀錄保留，下次發布會接續）'); refresh(); } catch { alert('失敗'); } };
  const b3 = el('button', B + 'bg-white text-slate-700 border border-slate-300', '修正回數');
  b3.onclick = async () => { if (!st) return alert('還沒有速報紀錄'); const n = parseInt(prompt('把目前這一回改成第幾回？（只改數字，名次不變）', st.round || 1), 10); if (!(n >= 1)) return; try { await set(ref(db, `live/${year}/round`), n); alert('已改成第 ' + n + ' 回'); refresh(); } catch { alert('失敗'); } };
  row.append(b1, b2, b3); box.append(pv, row);
  // 備份還原：data/live/restore-年份.json（回數＋時間＋各獎項名次）存在時，可把它寫回成「上一回」，目前這回順延一號
  try { const bk = await (await fetch(`data/live/restore-${year}.json`, { cache: 'no-store' })).json();
    if (bk?.cats && bk.round && (!st?.prev || st.prev.round !== bk.round)) {
      const b4 = el('button', B + 'bg-white text-slate-700 border border-slate-300', `還原備份的第 ${bk.round} 回為上一回`);
      b4.onclick = async () => { if (!st?.cats) return alert('先發布一次速報，再還原'); if (!confirm(`把備份的第 ${bk.round} 回（${new Date(bk.t).toLocaleString('zh-TW', { hour12: false })}）設為「上一回」，目前這回改成第 ${bk.round + 1} 回？`)) return;
        try { await set(ref(db, `live/${year}`), { ...st, off: null, round: bk.round + 1, prev: { round: bk.round, t: bk.t, cats: bk.cats } }); alert('已還原'); refresh(); } catch { alert('失敗'); } };
      row.append(b4); }
  } catch {}
  // 宣傳圖：用「已發布」的速報畫（只有名次，和前台一致）。圖是在你的瀏覽器裡畫的，不會多讀資料庫
  const dl = el('div', 'mt-4 pt-3 border-t border-amber-200');
  dl.append(el('h4', 'font-black text-sm', '下載宣傳圖（社群用，1080×1350）'));
  if (!cur?.cats) dl.append(el('p', 'text-sm text-slate-600 my-1', '先發布速報，才能下載宣傳圖（圖上的內容會和前台速報一致）。'));
  else {
    let lg = 'zh'; const lrow = el('div', 'flex gap-2 my-2'), msg = el('p', 'text-sm text-slate-600 my-1', ''), grid = el('div', 'flex flex-wrap gap-2');
    const lbs = [['zh', '中文'], ['ja', '日本語']].map(([k, n]) => { const b = el('button', B + 'border border-amber-300', n); b.onclick = () => { lg = k; lbs.forEach(([kk, bb]) => paint(bb, kk === k)); render(); }; return [k, b]; });
    const paint = (b, on) => { b.className = B + (on ? 'bg-amber-400 text-slate-900' : 'bg-white text-slate-700 border border-amber-300'); };
    lbs.forEach(([k, b]) => { paint(b, k === lg); lrow.append(b); });
    const have = cats.filter(c => (cur.cats[c.id] || []).length);
    let busy = false;
    const make = async (only, save = true) => { const m = await import('./live-card.js?v=20270101a'); const cv = await m.makeLiveCard({ lang: lg, year, live: cur, cats, items: songs, only }); const blob = await m.canvasBlob(cv);
      if (save) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `hinata-live-r${cur.round || 1}-${lg}-${only === '_all' ? 'overview' : only}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); } return blob; };
    const run = async (only, label) => { if (busy) return; busy = true; msg.textContent = `製作中：${label}…`; try { await make(only); msg.textContent = `已下載：${label}`; } catch (e) { console.error(e); msg.textContent = '製作失敗，請再按一次'; } busy = false; };
    const render = () => { grid.replaceChildren();
      const bc = el('button', B + 'bg-sky-500 text-white', '總覽封面（各獎項第 1 名）'); bc.onclick = () => run('_all', '總覽封面'); grid.append(bc);
      have.forEach(c => { const b = el('button', B + 'bg-white border border-sky-300 text-sky-800', c.name[lg] || c.name.zh); b.onclick = () => run(c.id, c.name[lg] || c.name.zh); grid.append(b); });
      const ba = el('button', B + 'bg-slate-800 text-white', `全部下載（${have.length + 1} 張）`);
      ba.onclick = async () => { if (busy) return; busy = true; try { const list = ['_all', ...have.map(c => c.id)]; for (let i = 0; i < list.length; i++) { msg.textContent = `製作中 ${i + 1} / ${list.length}…`; await make(list[i]); await new Promise(r => setTimeout(r, 400)); } msg.textContent = `已下載 ${list.length} 張（瀏覽器若詢問「允許下載多個檔案」請按允許）`; } catch (e) { console.error(e); msg.textContent = '製作失敗，請再按一次'; } busy = false; };
      grid.append(ba); };
    render(); dl.append(lrow, grid, msg, el('p', 'text-xs text-slate-500', `依第 ${cur.round} 回已發布的速報製作；重新發布後圖片會跟著更新。日文版會用日文獎項名稱與標籤。`));
  }
  box.append(dl); root.append(box);
}

// ---- 數據分析：每日新增、時段、獎項參與率、完整度、理由與分享、語言、可疑匿名票 ----
// 舊票沒有 createdAt（2026/11/9 之前投的），用 updatedAt 代替，數字會標示「估計」
const TZ = 'Asia/Taipei', dayOf = ts => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(ts),
  hourOf = ts => +new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', hourCycle: 'h23' }).format(ts), pct = (a, b) => b ? Math.round(a * 1000 / b) / 10 : 0;
const AN_CSS = `.an{margin-top:32px;padding:18px;border-radius:20px;background:#F4F9FD;border:1px solid #D6E8F5;color:#1F3552;font-family:inherit}
.an h3{font-size:20px;font-weight:900;margin:0}.an .an-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px}.an .an-xl{min-height:40px;border-radius:12px;padding:0 14px;font-weight:800;font-size:14px;background:#1F7FBF;color:#fff;border:0;cursor:pointer}.an .an-sub{font-size:13px;color:#4A6178;margin:0 0 14px}
.an .an-kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-bottom:16px}
.an .an-kpi{background:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 2px 8px rgba(31,53,82,.08)}.an .an-kpi b{display:block;font-size:26px;font-weight:900;line-height:1.2}.an .an-kpi span{font-size:12px;color:#4A6178;font-weight:700}
.an .an-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px}
.an .an-card{background:#fff;border-radius:16px;padding:14px;box-shadow:0 2px 8px rgba(31,53,82,.08)}.an .an-card h4{margin:0 0 8px;font-size:15px;font-weight:900}.an .an-card p{margin:6px 0 0;font-size:12px;color:#4A6178}
.an .an-cv{position:relative;height:240px}.an .an-cv.tall{height:auto}
.an table{width:100%;border-collapse:collapse;font-size:13px}.an td,.an th{padding:6px 4px;border-top:1px solid #EEF3F8;text-align:left;vertical-align:top}.an th{font-size:12px;color:#4A6178}
.an .an-tag{display:inline-block;background:#FFE3EA;color:#C2335A;border-radius:99px;padding:0 8px;font-size:12px;font-weight:800}`;
const xlsxJs = () => window.XLSX ? Promise.resolve() : new Promise((ok, no) => { const s = el('script'); s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
async function analyticsPanel(root, { db, cats, songs, year, votes, all = {}, goog = {} }) {
  if (!document.getElementById('an-css')) { const st = el('style'); st.id = 'an-css'; st.textContent = AN_CSS; document.head.append(st); }
  const V = Object.entries(votes).map(([uid, v]) => ({ uid, ...v, t0: v.createdAt || v.updatedAt || 0, est: !v.createdAt, ch: Object.fromEntries(Object.entries(v.choices || {}).map(([c, a]) => [c, Object.values(a || {})]).filter(([, a]) => a.length)) })).filter(v => v.t0);
  const n = V.length, nG = V.filter(v => v.via === 'google').length, nEst = V.filter(v => v.est).length;
  let sr = {}; try { sr = (await get(ref(db, `songReasons/${year}`))).val() || {}; } catch {}
  const why = {}, whyCodes = new Set(); Object.values(sr).forEach(m => Object.entries(m || {}).forEach(([code, r]) => { whyCodes.add(code); Object.keys(r?.c || {}).forEach(c => { why[c] = (why[c] || 0) + 1; }); }));
  const today = dayOf(Date.now()), days = [], byDay = {}, upDay = {};
  V.forEach(v => { const d = dayOf(v.t0); byDay[d] = (byDay[d] || 0) + 1; if (!v.est && v.updatedAt && v.updatedAt - v.createdAt > 60000) { const u = dayOf(v.updatedAt); upDay[u] = (upDay[u] || 0) + 1; } });
  if (n) { const start = Math.min(...V.map(v => v.t0)); for (let t = start; dayOf(t) <= today; t += 864e5) { const d = dayOf(t); if (days.at(-1) !== d) days.push(d); } if (days.at(-1) !== today) days.push(today); }
  let acc = 0; const cum = days.map(d => (acc += byDay[d] || 0)), last7 = days.slice(-7).reduce((s, d) => s + (byDay[d] || 0), 0);
  const hours = Array(24).fill(0); V.forEach(v => { hours[hourOf(v.t0)]++; });
  const filled = V.map(v => Object.keys(v.ch).length), maxF = Math.max(1, ...filled), hist = Array.from({ length: maxF }, (_, i) => filled.filter(f => f === i + 1).length);
  const withL = V.filter(v => v.l), nJa = withL.filter(v => v.l === 'ja').length, nShare = V.filter(v => v.share).length;
  const box = el('section', 'an'); root.append(box);
  const xb = el('button', 'an-xl', '📥 下載 Excel'); xb.onclick = () => exportXlsx().catch(() => alert('下載失敗，請稍後再試'));
  const hd = el('div', 'an-hd'); hd.append(el('h3', '', '數據分析'), xb);
  box.append(hd, el('p', 'an-sub', `時間以台灣時間計。${nEst ? `有 ${nEst} 張票是記錄「第一次投票時間」之前投的，以最後更新時間估計，每日數字僅供參考。` : ''}`));
  const kpis = el('div', 'an-kpis'); box.append(kpis);
  const kpiRows = [[n, '投票人數'], [`${nG}／${n - nG}`, 'Google／匿名'], [byDay[today] || 0, '今天新增'], [last7, '近 7 天新增'],
   [n ? (filled.reduce((s, f) => s + f, 0) / n).toFixed(1) : 0, '平均投了幾個獎項'], [`${pct(whyCodes.size, n)}%`, `寫推薦理由（${whyCodes.size} 人）`],
   [`${pct(nShare, n)}%`, `公開分享頁（${nShare} 人）`], [withL.length ? `${pct(nJa, withL.length)}%` : '—', `日文介面（有紀錄的 ${withL.length} 人中）`]];
  kpiRows.forEach(([v, l]) => { const k = el('div', 'an-kpi'); k.append(el('b', '', String(v)), el('span', '', l)); kpis.append(k); });
  const grid = el('div', 'an-grid'); box.append(grid);
  const card = (title, note, tall) => { const c = el('div', 'an-card'), w = el('div', 'an-cv' + (tall ? ' tall' : '')), cv = el('canvas'); w.append(cv); c.append(el('h4', '', title), w); if (note) c.append(el('p', '', note)); grid.append(c); return [cv, w]; };
  const charts = [];
  const mk = (cv, cfg) => { if (window.Chart) charts.push(new Chart(cv, { ...cfg, options: { maintainAspectRatio: false, plugins: { legend: { display: !!cfg.legend } }, ...(cfg.options || {}) } })); };
  const [c1] = card('每日新增投票人數與累計', '長條：當天新增（左軸）；折線：累計人數（右軸）');
  mk(c1, { type: 'bar', legend: true, data: { labels: days.map(d => d.slice(5)), datasets: [{ type: 'bar', label: '當天新增', data: days.map(d => byDay[d] || 0), backgroundColor: '#7EC2E8', yAxisID: 'y' }, { type: 'line', label: '累計', data: cum, borderColor: '#1F3552', backgroundColor: '#1F3552', pointRadius: 2, tension: .25, yAxisID: 'y1' }] },
    options: { scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, y1: { beginAtZero: true, position: 'right', grid: { drawOnChartArea: false }, ticks: { precision: 0 } } } } });
  const [c2] = card('每天有改票的人數', '投票後又回來修改的人，依「最後一次改票」的日期計；只算有記錄第一次投票時間的票');
  mk(c2, { type: 'bar', data: { labels: days.map(d => d.slice(5)), datasets: [{ data: days.map(d => upDay[d] || 0), backgroundColor: '#F5E050' }] }, options: { scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } } });
  const [c3] = card('投票時段（幾點投的）', '可以參考這個決定發社群文的時間');
  mk(c3, { type: 'bar', data: { labels: hours.map((_, h) => `${h}`), datasets: [{ data: hours, backgroundColor: '#7EC2E8' }] }, options: { scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } } });
  const [c4] = card('每人投了幾個獎項', '橫軸是投了幾個獎項，縱軸是人數');
  mk(c4, { type: 'bar', data: { labels: hist.map((_, i) => `${i + 1}`), datasets: [{ data: hist, backgroundColor: '#1F3552' }] }, options: { scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } } });
  const part = cats.map(c => { const vs = V.filter(v => v.ch[c.id]); return { c, rate: pct(vs.length, n), avg: vs.length ? (vs.reduce((s, v) => s + v.ch[c.id].length, 0) / vs.length).toFixed(1) : '0', why: why[c.id] || 0 }; });
  const [c5, w5] = card('各獎項參與率', '有投這個獎項的人 ÷ 全部投票人數；括號是平均選幾首、寫了幾則理由', true); w5.style.height = (cats.length * 26 + 40) + 'px';
  mk(c5, { type: 'bar', data: { labels: part.map(p => `${p.c.name.zh}（${p.avg} 首・${p.why} 則）`), datasets: [{ data: part.map(p => p.rate), backgroundColor: part.map(p => p.rate >= 50 ? '#7EC2E8' : '#F5B7C5') }] },
    options: { indexAxis: 'y', scales: { x: { min: 0, max: 100, ticks: { callback: v => v + '%' } } } } });
  // 可疑匿名票：內容完全一樣、且至少投了 3 個獎項的匿名票
  const groups = {}; V.filter(v => v.via !== 'google' && Object.keys(v.ch).length >= 3).forEach(v => { const k = JSON.stringify(Object.keys(v.ch).sort().map(c => [c, [...v.ch[c]].sort()])); (groups[k] ||= []).push(v); });
  const sus = Object.values(groups).filter(g => g.length >= 2).sort((a, b) => Object.keys(b[0].ch).length - Object.keys(a[0].ch).length || b.length - a.length);
  const sc = el('div', 'an-card'); sc.style.marginTop = '12px'; sc.append(el('h4', '', `可疑匿名票（內容完全一樣、至少 3 個獎項）：${sus.length} 組`)); box.append(sc);
  if (!sus.length) sc.append(el('p', '', '目前沒有發現。'));
  else { const tb = el('table'); tb.innerHTML = '<tr><th>張數</th><th>獎項數</th><th>時間範圍</th><th>內容（前 3 個獎項）</th></tr>'; sus.slice(0, 30).forEach(g => { const tr = el('tr'), ts = g.map(v => v.t0), fmt = t => new Date(t).toLocaleString('zh-TW', { timeZone: TZ, hour12: false, month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      const td = (x, cls) => { const e = el('td'); if (cls) { const s = el('span', cls, x); e.append(s); } else e.textContent = x; return e; };
      tr.append(td(`${g.length} 張`, 'an-tag'), td(String(Object.keys(g[0].ch).length)), td(`${fmt(Math.min(...ts))} ～ ${fmt(Math.max(...ts))}`), td(Object.entries(g[0].ch).slice(0, 3).map(([c, a]) => `${cats.find(x => x.id === c)?.name.zh || c}：${a.map(i => songs[i]?.title || i).join('、')}`).join('／'))); tb.append(tr); });
    sc.append(tb, el('p', '', '內容一模一樣只是線索：大家都選熱門歌時也會巧合撞票，填的獎項越多越可疑。網站看不到 IP，無法確定是同一人。')); }
  // 下載 Excel：只有統計數字，不含帳號、Email、識別碼
  async function exportXlsx() {
    await xlsxJs(); const X = window.XLSX, wb = X.utils.book_new(), now = new Date(), stamp = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ, dateStyle: 'short', timeStyle: 'short' }).format(now);
    const add = (name, rows, widths) => { const ws = X.utils.aoa_to_sheet(rows); ws['!cols'] = widths.map(w => ({ wch: w })); X.utils.book_append_sheet(wb, ws, name); };
    add('摘要', [['日向坂46 歌曲總選舉 ' + year, ''], ['匯出時間（台灣）', stamp], ['', ''], ['項目', '數值'], ...kpiRows.map(([v, l]) => [l, typeof v === 'number' ? v : String(v)]), ['', ''], ['說明', nEst ? `${nEst} 張票在記錄「第一次投票時間」之前投的，每日數字以最後更新時間估計` : '']], [34, 40]);
    add('每日', [['日期', '當天新增', '累計', '當天有改票的人數'], ...days.map((d, i) => [d, byDay[d] || 0, cum[i], upDay[d] || 0])], [12, 10, 8, 16]);
    add('時段', [['小時（台灣）', '人數'], ...hours.map((c, h) => [`${String(h).padStart(2, '0')}:00`, c])], [12, 8]);
    add('每人投了幾個獎項', [['獎項數', '人數'], ...hist.map((c, i) => [i + 1, c])], [10, 8]);
    add('獎項參與率', [['獎項', '參與人數', '參與率(%)', '平均選幾首', '推薦理由則數'], ...part.map(p => [p.c.name.zh, V.filter(v => v.ch[p.c.id]).length, p.rate, +p.avg, p.why])], [20, 10, 10, 10, 12]);
    const det = [['獎項', '名次', '名稱', '得票（全部）', '得票（僅 Google）']];
    cats.forEach(c => { let prev = null, r = 0; Object.entries(all[c.id] || {}).sort((x, y) => y[1] - x[1]).forEach(([id, cnt], k) => { if (cnt !== prev) { r = k + 1; prev = cnt; } det.push([c.name.zh, r, songs[id]?.title || id, cnt, goog[c.id]?.[id] || 0]); }); });
    add('得票明細', det, [20, 6, 40, 12, 14]);
    add('可疑匿名票', [['張數', '獎項數', '最早', '最晚', '內容'], ...sus.map(g => { const ts = g.map(v => v.t0), f = t => new Intl.DateTimeFormat('sv-SE', { timeZone: TZ, dateStyle: 'short', timeStyle: 'short' }).format(t);
      return [g.length, Object.keys(g[0].ch).length, f(Math.min(...ts)), f(Math.max(...ts)), Object.entries(g[0].ch).map(([c, x]) => `${cats.find(k => k.id === c)?.name.zh || c}：${x.map(i => songs[i]?.title || i).join('、')}`).join('／')]; })], [6, 8, 16, 16, 80]);
    X.writeFile(wb, `hinata46-song-election-${year}_data_${stamp.replace(/[-:]/g, '').replace(' ', '-')}.xlsx`);
  }
}

// ---- 截止時間：寫入 config/年份/deadline（台灣時間）。投票規則靠這個值擋截止後的寫入，新年度開放前一定要先設好 ----
async function deadlinePanel(root, { db, year, eds = {}, filled = [] }) {
  const box = el('div', 'mt-8 bg-white rounded-xl p-4 shadow-sm'); root.append(box);
  box.append(el('h3', 'text-lg font-black mb-2', '截止時間（台灣時間）'));
  if (filled.length) box.append(el('p', 'text-sm text-emerald-700 font-bold mb-2', `已自動補上 ${filled.join('、')} 年的截止時間（各年 12/31 23:59:59）。`));
  const ys = [...new Set([year, ...Object.keys(eds).map(Number).filter(y => y >= year)])].sort(), fmt = ms => ms ? new Date(ms).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', hour12: false }) : '（未設定）';
  const ysel = el('select', 'min-h-[44px] rounded-xl border border-slate-300 px-3'); ys.forEach(y => ysel.append(new Option(y + ' 年', y)));
  const cur = el('p', 'text-sm text-slate-700 my-2'), inp = el('input', 'min-h-[44px] rounded-xl border border-slate-300 px-3'); inp.type = 'datetime-local'; inp.step = 1;
  const load = async () => { let v = 0; try { v = (await get(ref(db, `config/${ysel.value}/deadline`))).val() || 0; } catch {} cur.textContent = `目前設定：${fmt(v)}`;
    inp.value = `${ysel.value}-12-31T23:59:59`; };
  const b = el('button', B + 'bg-sky-500 text-white', '儲存截止時間');
  b.onclick = async () => { if (!inp.value) return; const ms = Date.parse(inp.value + (inp.value.length === 16 ? ':59' : '') + '.999+08:00'); if (!ms) return alert('時間格式不對');
    if (!confirm(`${ysel.value} 年的截止時間設為 ${fmt(ms)}（台灣時間）？`)) return;
    try { await set(ref(db, `config/${ysel.value}/deadline`), ms); await load(); alert('已儲存'); } catch { alert('寫入失敗（請確認是管理員帳號）'); } };
  ysel.onchange = load; const row = el('div', 'flex flex-wrap gap-2'); row.append(ysel, inp, b);
  box.append(cur, row, el('p', 'text-xs text-slate-500 mt-2', '投票開放到這個時間的最後一秒為止。沒設定的年度，進後台時會自動補成那年 12/31 23:59:59；想改時間才需要在這裡改。'));
  await load();
}
