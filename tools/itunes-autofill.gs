/**
 * 日向坂46 歌曲總選舉：自動補「封面網址」「試聽網址」（iTunes）
 *
 * 裝在 Google 試算表裡（擴充功能 → Apps Script），裝好後：
 *  - 試算表上方會多一個「🎵 自動補資料」選單，可以手動執行。
 *  - 按一次「設定每天自動執行」，之後每天清晨會自動跑，手機新增歌曲也會被補上。
 *
 * 規則（歌曲主表）：
 *  - 有編號、有歌名，但「封面網址」或「試聽網址」空白的列才會處理。
 *  - 「iTunes曲目ID」有填：直接用這個 ID 抓（最準）。
 *  - 沒填：用「日向坂46 ＋歌名」搜尋 iTunes，歌名完全相同才採用；有多個版本時用最早發行的。
 *  - 抓到：填入封面、試聽、曲目 ID，配對狀態寫 matched。
 *  - 抓不到或不確定：配對狀態寫 check（有搜尋結果但名稱對不上）或 notfound（完全沒結果），請人工處理：
 *      到 Apple Music 找到那首歌，網址最後的 ?i= 後面那串數字貼到「iTunes曲目ID」，把配對狀態清空，下次執行就會補上。
 *  - 配對狀態寫 skip 或 manual 的列，永遠不會被動到（例如你手動貼了其他封面）。
 *  - 已經有值的格子不會被覆蓋。
 */
const SHEET_NAME = '歌曲主表';
const ARTIST_RE = /日向坂46|けやき坂46|ひらがなけやき|hinatazaka46|hiragana\s*keyaki/i;

function onOpen() {
  SpreadsheetApp.getUi().createMenu('🎵 自動補資料')
    .addItem('補封面與試聽（iTunes）', 'fillItunes')
    .addItem('設定每天自動執行', 'installDaily')
    .addItem('取消每天自動執行', 'removeDaily')
    .addToUi();
}

function fillItunes() {
  const ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) throw new Error('找不到分頁：' + SHEET_NAME);
  const v = sh.getDataRange().getValues(), h = v[0].map(String);
  const col = k => h.findIndex(x => x.indexOf('(' + k + ')') >= 0);
  const C = { id: col('id'), title: col('title'), art: col('artworkUrl'), pre: col('previewUrl'), tid: col('itunesId'), st: col('itunesStatus') };
  if (Object.values(C).some(i => i < 0)) throw new Error('欄位標題被改過了，找不到需要的欄位（括號裡的英文名稱不能改）');
  let ok = 0, bad = 0;
  const put = (r, c, val) => sh.getRange(r + 1, c + 1).setValue(val);
  for (let r = 1; r < v.length; r++) {
    const row = v[r], title = String(row[C.title] || '').trim(), st = String(row[C.st] || '').trim().toLowerCase();
    if (!row[C.id] || !title || st === 'skip' || st === 'manual') continue;
    if (row[C.art] && row[C.pre]) continue;
    let t = null;
    if (row[C.tid]) t = lookup_(String(row[C.tid]).trim());
    if (!t) {
      if (st === 'check' || st === 'notfound') continue; // 等人工處理，不重複搜尋
      const res = search_(title);
      t = pick_(res, title);
      if (!t) { put(r, C.st, res.length ? 'check' : 'notfound'); bad++; Utilities.sleep(1500); continue; }
    }
    if (!row[C.art] && t.artworkUrl100) put(r, C.art, t.artworkUrl100.replace(/\/\d+x\d+bb\./, '/600x600bb.'));
    if (!row[C.pre] && t.previewUrl) put(r, C.pre, t.previewUrl);
    if (!row[C.tid]) put(r, C.tid, String(t.trackId));
    put(r, C.st, 'matched'); ok++;
    Utilities.sleep(1500); // iTunes 有流量限制，慢慢來
  }
  const msg = `完成：補上 ${ok} 首；需要人工確認 ${bad} 首（配對狀態是 check / notfound 的列）`;
  try { ss.toast(msg, '🎵 自動補資料', 10); } catch (e) {}
  return msg;
}

function lookup_(id) {
  for (const cc of ['jp', 'tw', 'us']) {
    const j = get_('https://itunes.apple.com/lookup?id=' + encodeURIComponent(id) + '&country=' + cc);
    const t = (j && j.results || []).find(x => x.kind === 'song' || x.wrapperType === 'track');
    if (t) return t;
  }
  return null;
}
function search_(title) {
  const j = get_('https://itunes.apple.com/search?term=' + encodeURIComponent('日向坂46 ' + title) + '&country=jp&media=music&entity=song&limit=50');
  return (j && j.results || []).filter(x => ARTIST_RE.test(x.artistName || ''));
}
function pick_(res, title) {
  const n = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[\s!?！？・、。,.'"’“”〜~\-]/g, '');
  const same = res.filter(x => n(x.trackName) === n(title));
  if (!same.length) return null;
  same.sort((a, b) => String(a.releaseDate).localeCompare(String(b.releaseDate)));
  return same[0];
}
function get_(url) {
  try { const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true }); return r.getResponseCode() === 200 ? JSON.parse(r.getContentText()) : null; }
  catch (e) { return null; }
}

function installDaily() {
  removeDaily();
  ScriptApp.newTrigger('fillItunes').timeBased().everyDays(1).atHour(5).create();
  SpreadsheetApp.getActive().toast('已設定：每天清晨 5 點左右自動執行', '🎵 自動補資料', 8);
}
function removeDaily() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'fillItunes').forEach(t => ScriptApp.deleteTrigger(t));
}
