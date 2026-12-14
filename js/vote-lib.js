// 純邏輯：CSV 解析、候選項目、篩選、分享連結、文字處理。
// 不依賴 DOM 與 Firebase，所以可以用 Node 單獨測試。

export const MAX = 3;

// ---------- CSV ----------
export function parseCSV(text) {
  text = String(text || '').replace(/^\uFEFF/, '');
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

// 表頭寫成「中文名稱 (key)」，取最後一組半形括號裡的英文當欄位名；沒有括號就用整個表頭。
// 大小寫打錯也認得（例：is_Unit → is_unit），免得整欄標記失效
const KEYS = Object.fromEntries('id title single era is_title is_cw is_mv is_live is_costume is_unit is_hirn is_grad gen composer lyricist artworkUrl previewUrl image_url note artworkOverride itunesId itunesStatus hidden songId ytId rtype'.split(' ').map(k => [k.toLowerCase(), k]));
export const headerKey = h => { h = String(h || '').trim(); const m = h.match(/\(([^()]+)\)\s*$/), k = m ? m[1].trim() : (/^[A-Za-z_][\w]*$/.test(h) ? h : ''); return KEYS[k.toLowerCase()] || k; };

export function rowsToObjects(rows) {
  if (!rows.length) return [];
  const keys = rows[0].map(headerKey), out = [];
  for (const r of rows.slice(1)) {
    if (!r.some(x => String(x).trim())) continue;
    const o = {}; keys.forEach((k, i) => { if (k) o[k] = String(r[i] ?? '').trim(); });
    out.push(o);
  }
  return out;
}

// ---------- LIVE歌單：第1欄＝編號、第2欄＝歌名、第3欄起每欄一個場次（標題＝場次名，儲存格＝演出順序數字）----------
// 歌單頁可選的字型（試算表「LIVE清單」字型欄的下拉選項＝這裡的名稱）。gf＝Google Fonts 的載入參數；沒有 gf 的用手機內建字或網站自帶字
// 日文字型缺部分繁體字（例：聽、單），缺的字會自動用下一個字型補；Bebas Neue／Poppins 只有英文字母
const SANS = '"Hiragino Sans","Noto Sans TC","Noto Sans JP","PingFang TC","Microsoft JhengHei",sans-serif', SERIF = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif TC","Noto Serif JP",serif';
export const SL_FONTS = {
  明朝: { css: SERIF, og: 'serif' }, 圓體: { css: '"VoteRound","Noto Sans TC","PingFang TC",sans-serif', og: 'sans' }, 黑體: { css: SANS, og: 'sans' },
  思源黑體: { fam: 'Noto Sans TC', gf: 'Noto+Sans+TC:wght@400;700;900', css: SANS },
  思源宋體: { fam: 'Noto Serif TC', gf: 'Noto+Serif+TC:wght@400;700;900', css: SERIF },
  霞鶩文楷TC: { fam: 'LXGW WenKai TC', gf: 'LXGW+WenKai+TC:wght@400;700', css: SERIF },
  'jf open粉圓': { fam: 'Huninn', gf: 'Huninn', css: SANS },
  Zen角ゴシックNew: { fam: 'Zen Kaku Gothic New', gf: 'Zen+Kaku+Gothic+New:wght@400;700;900', css: SANS },
  Zen丸ゴシック: { fam: 'Zen Maru Gothic', gf: 'Zen+Maru+Gothic:wght@400;700;900', css: SANS },
  'M PLUS Rounded 1c': { fam: 'M PLUS Rounded 1c', gf: 'M+PLUS+Rounded+1c:wght@400;700;800', css: SANS },
  しっぽり明朝: { fam: 'Shippori Mincho', gf: 'Shippori+Mincho:wght@400;700;800', css: SERIF },
  解星デコール: { fam: 'Kaisei Decol', gf: 'Kaisei+Decol:wght@400;700', css: SERIF },
  'クレー One': { fam: 'Klee One', gf: 'Klee+One:wght@400;600', css: SANS },
  'デラゴシック One': { fam: 'Dela Gothic One', gf: 'Dela+Gothic+One', css: SANS },
  ドットゴシック16: { fam: 'DotGothic16', gf: 'DotGothic16', css: SANS },
  'Bebas Neue': { fam: 'Bebas Neue', gf: 'Bebas+Neue', css: SANS },
  Poppins: { fam: 'Poppins', gf: 'Poppins:wght@400;700;900', css: SANS },
};
export const slFontCss = k => { const f = SL_FONTS[k]; return f ? (f.fam ? `"${f.fam}",` : '') + f.css : ''; };
// 用到才載入（只有選了這個字型的活動頁會下載）
export function slFontLoad(k) { const f = SL_FONTS[k]; if (!f?.gf || typeof document === 'undefined') return Promise.resolve();
  const id = 'gf-' + f.gf.replace(/[^a-z0-9]/gi, ''); if (!document.getElementById(id)) { const l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${f.gf}&display=swap`; document.head.append(l); }
  return Promise.race([Promise.all(['400', '700'].map(w => document.fonts?.load(`${w} 40px "${f.fam}"`, '日向坂ひなたセトリ試聽歌單Setlist'))), new Promise(r => setTimeout(r, 4000))]).catch(() => {}); }
// LIVE清單（活動總表）：第 1 列是標題列；之後一列一個活動。欄位：代號、名稱、簡稱、hashtag、官方網址、歌單分頁網址、主色、深色、點綴色、字型（見上面 SL_FONTS）、大標題（預設 Setlist）、副標題（預設 LIVE 試聽歌單）、背景圖案（同心圓／放射光／圓點／斜紋／無；空白＝無）
// 歌單分頁網址可以貼「發布到網路」的 CSV 網址，或直接貼瀏覽器網址列（含 #gid=數字），會換成同一份試算表的 CSV 網址
const HEX = v => /^#?[0-9a-f]{6}$/i.test(String(v || '').trim()) ? '#' + String(v).trim().replace('#', '').toUpperCase() : '';
export function parseLiveIndex(csv, pubBase = '') {
  const rows = parseCSV(csv); const out = [];
  for (const r of rows.slice(1)) {
    const c = i => String(r[i] ?? '').trim(), code = c(0).toLowerCase();
    if (!/^[a-z0-9][a-z0-9_-]{1,39}$/.test(code)) continue;
    let src = c(5); const g = src.match(/[#&?]gid=(\d+)/);
    if (src && !/output=csv/.test(src) && g && pubBase) src = pubBase.replace(/gid=\d+/, 'gid=' + g[1]);
    if (!src) continue;
    const font = SL_FONTS[c(9)] ? c(9) : '';
    out.push({ code, name: c(1) || c(2) || code, short: c(2) || c(1) || code, tag: c(3), url: /^https?:\/\//.test(c(4)) ? c(4) : '', src,
      theme: { a: HEX(c(6)), d: HEX(c(7)), g: HEX(c(8)), font, pat: ({ 同心圓: 'ring', 放射光: 'ray', 圓點: 'dot', 斜紋: 'stripe', 無: 'none' })[c(12)] || 'none' }, title: c(10).slice(0, 24), sub: c(11).slice(0, 30) });
  }
  return out.reverse(); // 試算表越下面越新 → 網站上排越前面
}
export function parseSetlists(csv) {
  const rows = parseCSV(csv); if (rows.length < 2) return [];
  const meta = k => rows.find(r => String(r[0] ?? '').trim().toLowerCase() === '@' + k) || [];
  const dRow = meta('date'), vRow = meta('venue'), out = [];
  for (let c = 2; c < rows[0].length; c++) {
    const name = String(rows[0][c] || '').trim(); if (!name) continue;
    const list = [];
    for (const r of rows.slice(1)) { const id = String(r[0] ?? '').trim(); if (id.startsWith('@')) continue;
      const n = parseInt(String(r[c] ?? '').trim(), 10), title = String(r[1] ?? '').trim();
      if (n > 0 && (id || title)) list.push({ n, id, title }); }
    list.sort((a, b) => a.n - b.n);
    const date = String(dRow[c] ?? '').trim(), venue = String(vRow[c] ?? '').trim();
    if (list.length || date || venue) out.push({ name, date, venue, list }); // 還沒填曲序的場次也保留（顯示為「尚未開演」）
  }
  return out;
}

// ---------- 基本轉換 ----------
export const truthy = v => /^(y|yes|1|true|是|v|✓|○|隱藏)$/i.test(String(v || '').trim());

export function genTags(v) {
  const out = [];
  String(v || '').split(/[,、，;；\s/]+/).forEach(tok => {
    let m = tok.match(/^gen\s*([1-5])$/i) || tok.match(/^([1-5])\s*期(?:生)?$/);
    if (m && !out.includes('gen' + m[1])) out.push('gen' + m[1]);
  });
  return out;
}

export const YT_RE = /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/;
export const ytId = v => { v = String(v || '').trim(); if (/^[A-Za-z0-9_-]{11}$/.test(v)) return v; const m = v.match(YT_RE); return m ? m[1] : ''; };
export const ytThumb = id => id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '';
export const ytUrl = id => id ? `https://www.youtube.com/watch?v=${id}` : '';

// 相對路徑（例如 img/covers/r05-A.jpg）以頁面網址為基準；完整網址原樣使用。
export function resolveImg(u, base) {
  u = String(u || '').trim(); if (!u) return '';
  if (/^(https?:)?\/\//i.test(u) || /^data:image\//i.test(u)) return u;
  try { return new URL(u, base).href; } catch { return u; }
}

// ---------- 候選項目 ----------
export function normalizeSong(o, base) {
  if (!o.id || !o.title) return null;
  const tags = [];
  if (truthy(o.is_title)) tags.push('title');
  // C/W：只認「共通」（每張 CD 都有）與「通常盤」（只收錄在通常盤）；「待分類」或其他文字都不會進入投票
  const cw = String(o.is_cw || '').trim();
  if (/^通常盤?$/.test(cw)) tags.push('cw', 'cwn'); else if (/^(共通|common)$/i.test(cw)) tags.push('cw', 'cwc'); else if (/^(其他|その他|other)$/i.test(cw)) tags.push('cw', 'cwo');
  if (truthy(o.is_live)) tags.push('live');
  if (truthy(o.is_hirn)) tags.push('hirn');
  if (truthy(o.is_unit)) tags.push('unit');
  if (truthy(o.is_grad)) tags.push('grad'); // 2027 起：卒業曲
  tags.push(...genTags(o.gen));
  return { kind: 'song', id: o.id, title: o.title, single: o.single || '', era: (o.era || '').toLowerCase(), tags,
    composer: o.composer || '', lyricist: o.lyricist || '', previewUrl: o.previewUrl || '', note: o.note || '',
    img: resolveImg(o.artworkOverride || o.artworkUrl, base), hidden: truthy(o.hidden) };
}

export function normalizeMV(o, items, base) {
  if (!o.id) return null;
  const song = items[o.songId], y = ytId(o.ytId), title = song ? song.title : (o.title || '');
  if (!title) return null;
  const sub = song && o.title && o.title !== song.title ? o.title : '';
  const img = resolveImg(o.thumbUrl, base) || ytThumb(y) || song?.img || '';
  return { kind: 'mv', id: o.id, songId: o.songId || '', title, sub, subJa: o.titleJa ? (o.titleJa !== song?.title ? o.titleJa : '') : (ytId(o.ytIdJa) ? '' : sub), ytId: y, ytJa: ytId(o.ytIdJa), img, fallback: song?.img || '', single: song?.single || '',
    era: song?.era || '', tags: [], note: o.note || '', hidden: !!song?.hidden };
}

export const SLIDES = [['jacketA', 'A(Front)', 'A(Front)'], ['backA', 'A(Back)', 'A(Back)'], ['jacketB', 'B(Front)', 'B(Front)'], ['backB', 'B(Back)', 'B(Back)'],
  ['jacketC', 'C(Front)', 'C(Front)'], ['backC', 'C(Back)', 'C(Back)'], ['jacketD', 'D(Front)', 'D(Front)'], ['backD', 'D(Back)', 'D(Back)'],
  ['jacketN', '通常盤(Front)', '通常(Front)'], ['backN', '通常盤(Back)', '通常(Back)'], ['jacketX', '其他', '其他']];

export function normalizeRelease(o, items, base) {
  if (!o.id || !o.title) return null;
  let images = SLIDES.map(([k, label, short]) => ({ url: resolveImg(o[k], base), label, short })).filter(x => x.url);
  if (!images.length) {
    let u = resolveImg(o.artworkOverride, base) || resolveImg(o.artworkUrl, base);
    if (!u) { const s = Object.values(items).find(x => x.kind === 'song' && x.single === o.title && x.img); u = s?.img || ''; }
    if (u) images = [{ url: u, label: '', short: '' }];
  }
  return { kind: 'release', id: o.id, title: o.title, single: o.title, era: (o.era || '').toLowerCase(), rtype: o.rtype || 'single',
    tags: [], images, img: images[0]?.url || '', note: o.note || '', hidden: truthy(o.hidden) };
}

export function buildData({ songs, mv, releases }, base) {
  const items = {}, list = [], warn = [];
  const add = it => { if (!it) return; if (items[it.id]) { warn.push('重複的編號：' + it.id); return; } items[it.id] = it; list.push(it); };
  rowsToObjects(parseCSV(songs)).forEach(o => add(normalizeSong(o, base)));
  rowsToObjects(parseCSV(mv)).forEach(o => add(normalizeMV(o, items, base)));
  rowsToObjects(parseCSV(releases)).forEach(o => add(normalizeRelease(o, items, base)));
  return { items, list, warn };
}

// ---------- 獎項與篩選 ----------
export function match(c, s) {
  const f = c.filter || {};
  if (s.hidden) return false;
  if (f.kind) return s.kind === f.kind;
  if (s.kind !== 'song') return false;
  // 條件可以同時寫（全部都要符合），例：{ tag: 'unit', era: 'hinata' }＝日向坂時期的 Unit 曲
  // exclude：排除帶有這些標籤或時期的歌（2027 的 C/W 曲賞＝不屬於其他獎項的歌）
  const x = f.exclude;
  if (x && ((x.tags || []).some(t => s.tags.includes(t)) || (x.tagPrefix || []).some(p => s.tags.some(t => t.startsWith(p))) || (x.era || []).includes(s.era))) return false;
  if (f.all || f.rest) return true;
  if (!f.tag && !f.tagPrefix && !f.era) return false;
  if (f.tag && !s.tags.includes(f.tag)) return false;
  if (f.tagPrefix && !s.tags.some(t => t.startsWith(f.tagPrefix))) return false;
  if (f.era && s.era !== f.era) return false;
  return true;
}

export function buildTabs(cats, groups = []) {
  const tabs = [], seen = {};
  cats.forEach(c => {
    if (c.group) {
      let t = seen[c.group];
      if (!t) { const g = groups.find(x => x.id === c.group) || {}; t = seen[c.group] = { id: c.group, name: g.name || c.name, cats: [] }; tabs.push(t); }
      t.cats.push(c);
    } else tabs.push({ id: c.id, name: c.name, cats: [c] });
  });
  return tabs;
}

// ---------- 文字 ----------
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const escBr = s => esc(s).replace(/\r?\n/g, '<br>');

// 備註：保留換行，http/https 網址變成可點的連結；其他內容一律當純文字。
export function linkify(text) {
  const t = String(text || ''), re = /https?:\/\/[^\s<>"'）)」』]+/g; let out = '', last = 0, m;
  while ((m = re.exec(t))) {
    let u = m[0]; const trail = u.match(/[.,;:!?、。，！？]+$/); if (trail) u = u.slice(0, -trail[0].length);
    out += escBr(t.slice(last, m.index)) + `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u)}</a>`;
    last = m.index + u.length; re.lastIndex = last;
  }
  return out + escBr(t.slice(last));
}

// ---------- 分享連結 ----------
// 新格式 #v=2026~title:s2h.s1w~mv:m23&n=暱稱；編號壓成 36 進位（s089→s2h、mv-s075→m23、r07→r7）。
// 舊格式 #r=… 仍可讀取，所以已經傳出去的連結不會失效。
const pad = (n, w) => String(n).padStart(w, '0');
function encId(id) {
  let m;
  if ((m = id.match(/^s(\d+)$/)) && pad(+m[1], 3) === m[1]) return 's' + (+m[1]).toString(36);
  if ((m = id.match(/^mv-s(\d+)$/)) && pad(+m[1], 3) === m[1]) return 'm' + (+m[1]).toString(36);
  if ((m = id.match(/^r(\d+)$/)) && pad(+m[1], 2) === m[1]) return 'r' + (+m[1]).toString(36);
  return 'x' + id;
}
function decId(tok) {
  const k = tok[0], v = tok.slice(1), n = parseInt(v, 36);
  if (k === 'x') return v;
  if (!/^[0-9a-z]+$/.test(v) || !Number.isFinite(n)) return '';
  return k === 's' ? 's' + pad(n, 3) : k === 'm' ? 'mv-s' + pad(n, 3) : k === 'r' ? 'r' + pad(n, 2) : '';
}

// 最短格式 #w=2026~<獎項序號><每個編號2碼>~…：獎項用在清單中的順序（0-9a-z），編號依獎項類型還原（歌曲 s###／MV mv-s###／封面 r##）。
// 所以 editions.json 的獎項順序不要調整，新獎項只能加在最後面。任何一個編號不符合規則時，自動改用 #v 格式。
const KIND = { mv: ['mv-s', 3], release: ['r', 2] };
const kindOf = c => KIND[c.filter?.kind] || ['s', 3];
function compactBody(cats, sel) {
  const out = [];
  for (let i = 0; i < cats.length; i++) {
    const ids = sel[cats[i].id]; if (!ids?.length) continue;
    if (i > 35) return null;
    const [pre, w] = kindOf(cats[i]); let s = i.toString(36);
    for (const id of ids) {
      if (!id.startsWith(pre)) return null; const d = id.slice(pre.length), n = +d;
      if (!/^\d+$/.test(d) || pad(n, w) !== d || n > 1295) return null; s += n.toString(36).padStart(2, '0');
    }
    out.push(s);
  }
  return out.join('~');
}
export function encodeShare(base, year, cats, sel, nick) {
  const cb = compactBody(cats, sel), nk = nick ? '&n=' + encodeURIComponent(nick) : '';
  if (cb != null) return base + '#w=' + year + '~' + cb + nk;
  const body = cats.filter(c => sel[c.id]?.length).map(c => c.id + ':' + sel[c.id].map(encId).join('.')).join('~');
  return base + '#v=' + year + '~' + body + (nick ? '&n=' + encodeURIComponent(nick) : '');
}

export function decodeShare(hash, cats, items) {
  hash = String(hash);
  if (hash.startsWith('#w=')) {
    const [main, nk] = hash.slice(3).split('&n='), parts = main.split('~'), year = parts.shift(), picks = {};
    let nick = ''; try { nick = decodeURIComponent(nk || '').slice(0, 20); } catch {}
    parts.forEach(p => {
      const c = cats[parseInt(p[0], 36)]; if (!c || !/^[0-9a-z]+$/.test(p)) return;
      const [pre, w] = kindOf(c), ids = [];
      for (let k = 1; k + 1 < p.length; k += 2) ids.push(pre + pad(parseInt(p.slice(k, k + 2), 36), w));
      const ok = ids.filter(i => items[i] && !items[i].hidden).slice(0, MAX); if (ok.length) picks[c.id] = ok;
    });
    return { year, nick, picks };
  }
  const isNew = hash.startsWith('#v=');
  const [main, nk] = hash.slice(3).split('&n='), parts = isNew ? main.split('~') : null, picks = {};
  let year, body; if (isNew) { year = parts.shift(); } else [year, body] = main.split('~');
  let nick = ''; try { nick = decodeURIComponent(nk || '').slice(0, 20); } catch {}
  const pairs = isNew ? parts : (body || '').split(';');
  pairs.forEach(p => {
    const [c, v] = p.split(':');
    if (!v || !cats.some(x => x.id === c)) return;
    const raw = isNew ? v.split('.').map(decId) : v.split(',');
    const ids = raw.filter(i => i && items[i] && !items[i].hidden).slice(0, MAX); if (ids.length) picks[c] = ids;
  });
  return { year, nick, picks };
}

// ---------- 日期 ----------
export function daysLeft(deadline, now = Date.now()) { const ms = deadline - now; return ms <= 0 ? 0 : Math.ceil(ms / 86400000); }

export function fmtDeadline(ts) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date(ts)).map(x => [x.type, x.value]));
  return `${p.year}/${p.month}/${p.day} ${p.hour}:${p.minute}`;
}

// 留言語言判斷：'zh' / 'ja' / 'any'（不確定，兩種介面都顯示）。
// 中文留言常夾日文人名歌名（なおみほ、ナスカ桑），所以不能「有假名就算日文」：
// 有中文專用字（聽、對、這、是…）且假名不多 → 中文；沒有中文專用字且平假名≥2 → 日文；其餘（純漢字、只有英數）→ any。
// 加上繁體字裡寫法和日文新字體不同的常用字（變、裝、樂、體…日文寫作変、装、楽、体），以及中文語氣詞
const ZH_ONLY = new Set('這們沒麼說聽讓嗎呢吧啊很與對歡於還雖聯關彈这们没么说听让吗很与对欢于还虽联关是了我你就也為會' + '傳圍圖團學實將帶廣從應戀戲條樂樣歲氣滿灣營爾獨當發禮經總聲舉萬蔔蔥蘿號裝覺觀訊讀變讚輕轉邊鄉醬隻雙靈顏顯驗體鬆點齊呀哦啦喔嘛耶');
export function reasonLang(text) {
  const s = String(text || ''); let z = 0, h = 0;
  const a = [...s]; a.forEach((ch, i) => { if (ZH_ONLY.has(ch) || (ch === '但' && a[i + 1] !== 'し')) z++; else if (ch >= '぀' && ch <= 'ゟ') h++; }); // 「但」是中文連接詞；日文只用在「但し」
  if (z >= 1 && z * 5 >= h) return 'zh';
  if (z === 0 && h >= 2) return 'ja';
  return 'any';
}
