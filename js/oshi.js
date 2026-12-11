import { genLabel } from './members-sheet.js?v=20261211';
// 本命設定：成員名單、分享卡、編輯畫面（資料來自主站 index.html 的 OSHI_MEMBERS）
export const OSHI_MEMBERS = [
  // 一期生（全員畢業）
  { id: 'kato_shiho', name: '加藤史帆', gen: 1, graduated: true, avatar: 'https://shihokato.com/images/14/ad4/274952f41666ea421c63cba433e96.png' },
  { id: 'sasaki_kumi', name: '佐々木久美', gen: 1, graduated: true, avatar: 'https://kumisasaki.com/images/14/270/e456b246894eaca456ca4f28f7d58.jpg' },
  { id: 'saito_kyoko', name: '齊藤京子', gen: 1, graduated: true, avatar: 'https://lain.bgm.tv/r/400/pic/crt/l/fe/5a/54982_prsn_2Xv66.jpg' },
  { id: 'sasaki_mirei', name: '佐々木美玲', gen: 1, graduated: true, avatar: 'https://lain.bgm.tv/r/400/pic/crt/l/0a/ce/50273_prsn_rKQky.jpg' },
  { id: 'ushio_sarina', name: '潮紗理菜', gen: 1, graduated: true, avatar: 'https://pbs.twimg.com/media/Gebud3kbEAAYFza?format=jpg&name=medium' },
  { id: 'kageyama_yuka', name: '影山優佳', gen: 1, graduated: true, avatar: 'https://pbs.twimg.com/media/GHfiA75aIAApGB2?format=jpg&name=900x900' },
  { id: 'higashimura_mei', name: '東村芽依', gen: 1, graduated: true, avatar: 'https://pbs.twimg.com/media/G6utDrxa0AI1nKo?format=jpg&name=medium' },
  { id: 'takamoto_ayaka', name: '高本彩花', gen: 1, graduated: true, avatar: 'https://cdn.idolverse.tv/members/photos/2026/06/f553b1fb-4479-47ad-9ea9-2e0d2c3bd8d3.webp' },
  { id: 'takase_mana', name: '高瀬愛奈', gen: 1, graduated: true, avatar: 'https://pub-ce81db85078f428e84825b9267b26b5c.r2.dev/%E6%88%90%E5%93%A1%E9%A0%AD%E5%83%8F/manafi2.jpg' },
  { id: 'iguchi_mao', name: '井口眞緒', gen: 1, graduated: true, avatar: 'https://pbs.twimg.com/media/HLk8uLJWQAAKiNg?format=webp&name=large' },
  { id: 'nagahama_neru', name: '長濱ねる', gen: 1, graduated: true, avatar: 'https://pbs.twimg.com/media/Gxjxgb3bsAAVsio?format=png&name=900x900' },
  { id: 'kakizaki_memi', name: '柿崎芽実', gen: 1, graduated: true, avatar: 'https://cdn.hinatazaka46.com/images/14/3b3/774d0334ec1fc84ab60426408d706.jpg' },
  // 二期生（金村、小坂現役，其餘畢業）
  { id: 'nibu_akari', name: '丹生明里', gen: 2, graduated: true, avatar: 'https://akarinibu.com/images/14/631/aa26978eabf303ccc494ee07276ca.jpg' },
  { id: 'kanamura_miku', name: '金村美玖', gen: 2, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/ce8/27d3cdf85a9b6c4cf7550f02268b0/800_800_102400.jpg' },
  { id: 'watanabe_miho', name: '渡邉美穂', gen: 2, graduated: true, avatar: 'https://pbs.twimg.com/media/HLgAbUVbEAA9JSW?format=jpg&name=medium' },
  { id: 'kosaka_nao', name: '小坂菜緒', gen: 2, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/051/33c12865773283a9d981ed3942e3f/800_800_102400.jpg' },
  { id: 'matsuda_konoka', name: '松田好花', gen: 2, graduated: true, avatar: 'https://pbs.twimg.com/media/HCUE1YrakAI42Uu?format=jpg&name=large' },
  { id: 'tomita_suzuka', name: '富田鈴花', gen: 2, graduated: true, avatar: 'https://pbs.twimg.com/media/HEycF6xakAArzJO?format=jpg&name=medium' },
  { id: 'kawata_hina', name: '河田陽菜', gen: 2, graduated: true, avatar: 'https://pbs.twimg.com/media/HN4XeMjaQAAkqO8?format=jpg&name=medium' },
  { id: 'hamagishi_hiyori', name: '濱岸ひより', gen: 2, graduated: true, avatar: 'https://pbs.twimg.com/media/Gp1RaalbcAA74D8?format=jpg&name=large' },
  { id: 'miyata_manamo', name: '宮田愛萌', gen: 2, graduated: true, avatar: 'https://pbs.twimg.com/media/HBBkg_lbsAADjdu?format=jpg&name=medium' },
  // 三期生（全員現役）
  { id: 'kamimura_hinano', name: '上村ひなの', gen: 3, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/52b/3e937eaf84ab9d00614370354ff4a/800_800_102400.jpg' },
  { id: 'takahashi_mikuni', name: '髙橋未来虹', gen: 3, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/714/1b1d32155c2d6589061f4b9ba6852/800_800_102400.jpg' },
  { id: 'morimoto_mari', name: '森本茉莉', gen: 3, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/acb/4c7dbd928d6b98fc1132fdbbbaaa1/800_800_102400.jpg' },
  { id: 'yamaguchi_hinata', name: '山口陽世', gen: 3, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/6dc/314b1708020ead9ceccd72270ebe0/800_800_102400.jpg' },
  // 四期生（岸帆夏辭退）
  { id: 'shogenji_yoko', name: '正源司陽子', gen: 4, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/165/1a92a40f996f43ce58b2b701d46ef/800_800_102400.jpg' },
  { id: 'fujishima_kaho', name: '藤嶌果歩', gen: 4, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/064/fde79c3b07861b47854268d3e1f04/800_800_102400.jpg' },
  { id: 'konishi_nanami', name: '小西夏菜実', gen: 4, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/a89/bb9815aa9372bd297b499c1c3d6d2/800_800_102400.jpg' },
  { id: 'hiraoka_mizuki', name: '平岡海月', gen: 4, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/a3c/2c6a4ff4776e4129636e0596d3f7d/800_800_102400.jpg' },
  { id: 'yamashita_haruka', name: '山下葉留花', gen: 4, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/1ed/655cf99f1faf4ac729156f33e7758/800_800_102400.jpg' },
  { id: 'miyachi_sumire', name: '宮地すみれ', gen: 4, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/386/776c165ad6849527c84b842dc2869/800_800_102400.jpg' },
  { id: 'shimizu_rio', name: '清水理央', gen: 4, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/e96/5acbcebcbb08f1b0e509d05ee11a6/800_800_102400.jpg' },
  { id: 'ishizuka_tamaki', name: '石塚瑶季', gen: 4, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/5be/f67d7647a1c5ee45b523bd8f54f9c/800_800_102400.jpg' },
  { id: 'hirao_honoka', name: '平尾帆夏', gen: 4, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/1be/9448762a37c3cd47360b7116843c2/800_800_102400.jpg' },
  { id: 'takeuchi_kirari', name: '竹内希来里', gen: 4, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/743/e04bbae745c7a0e0f4533e8de34f6/800_800_102400.jpg' },
  { id: 'watanabe_rina', name: '渡辺莉奈', gen: 4, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/26a/42e27bbb19997f4165e50b93e49db/800_800_102400.jpg' },
  { id: 'kishi_honoka', name: '岸帆夏', gen: 4, graduated: true, avatar: 'https://cdn.hinatazaka46.com/images/14/e22/d9519737a208a9a987383d8a953f4/200_320_102400.jpg' }, // 辭退，非畢業卒業
  // 五期生（全員現役）
  { id: 'ono_manami', name: '大野愛実', gen: 5, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/470/ed3d7041d7849d03027bc53177234/800_800_102400.jpg' },
  { id: 'katayama_saki', name: '片山紗希', gen: 5, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/eeb/9017dc75d5fdfbee93780aebd9fdd/800_800_102400.jpg' },
  { id: 'sato_yu', name: '佐藤優羽', gen: 5, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/37b/f66d43760157d8da05872b14a4e3d/800_800_102400.jpg' },
  { id: 'matsuo_sakura', name: '松尾桜', gen: 5, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/c81/eedeb7f985b4229d29af233e62177/800_800_102400.jpg' },
  { id: 'takai_rika', name: '高井俐香', gen: 5, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/83b/bb5b993fc209561fbbda61beebc11/800_800_102400.jpg' },
  { id: 'ota_mizuki', name: '大田美月', gen: 5, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/3ad/e07febee32edf17721f512802ee4b/800_800_102400.jpg' },
  { id: 'sakai_niina', name: '坂井新奈', gen: 5, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/fc5/d14c63e95fbc0ebb286ed7c74657a/800_800_102400.jpg' },
  { id: 'kuramori_hinano', name: '蔵盛妃那乃', gen: 5, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/87a/d8d55ec8231575bac16a9a9164cc1/800_800_102400.jpg' },
  { id: 'shimoda_izuki', name: '下田衣珠季', gen: 5, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/e87/8f115c3821a46b01195006059799b/800_800_102400.jpg' },
  { id: 'tsuruzaki_nika', name: '鶴崎仁香', gen: 5, graduated: false, avatar: 'https://cdn.hinatazaka46.com/images/14/468/a512adc17581d6f50cdd3205557e2/800_800_102400.jpg' },
  ];

export const GEN_LABELS = { zh: { 1: '一期生', 2: '二期生', 3: '三期生', 4: '四期生', 5: '五期生' }, ja: { 1: '一期生', 2: '二期生', 3: '三期生', 4: '四期生', 5: '五期生' } };
export const OS_T = {
  zh: { title: '本命設定', mOshi: '♥ 本命', mWatch: '☀ 在意成員', hOshi: '點成員頭像加入／移除本命，可複選，各自記錄陪伴起始日', hWatch: '點成員頭像加入／移除在意名單，可複選',
    tEdit: '編輯', tCard: '分享卡', none: '尚未選擇本命，在下方名單點選成員吧', days: n => `陪伴 ${n} 天`, picked: n => `已選 ${n}`, rm: '移除', since: '陪伴起始日', close: '關閉',
    cardTtl: '我的日向坂', since2: '加推日', cOshi: '本命', cWatch: '在意成員', cNone: '尚未選擇本命', cNoneW: '尚未選擇', more: n => `還有 ${n} 位`, gen: '期生', making: '圖卡產生中…', save: '儲存／分享圖卡', saved: '已儲存', fail: '儲存失敗，請稍後再試', saveErr: '儲存本命設定失敗，請確認網路後再試', nick: '我', tag: '#日向坂46　#本命' },
  ja: { title: '推しメン設定', mOshi: '♥ 推し', mWatch: '☀ 気になる', hOshi: 'メンバーをタップして推しを追加／解除（複数可）。推し始めた日も記録できます', hWatch: 'メンバーをタップして気になるメンバーを追加／解除（複数可）',
    tEdit: '編集', tCard: 'シェアカード', none: 'まだ推しがいません。下の一覧から選んでください', days: n => `推して ${n} 日`, picked: n => `${n}人`, rm: '削除', since: '推し始めた日', close: '閉じる',
    cardTtl: 'わたしの日向坂', since2: '推し始め', cOshi: '推し', cWatch: '気になるメンバー', cNone: 'まだ推しがいません', cNoneW: 'まだいません', more: n => `ほか ${n} 人`, gen: '期生', making: 'カード作成中…', save: 'カードを保存／シェア', saved: '保存しました', fail: '保存に失敗しました', saveErr: '保存に失敗しました。通信を確認してもう一度お試しください', nick: '私', tag: '#日向坂46　#推し' }
};
export const daysSince = s => { if (!s) return 0; const d = Math.floor((Date.now() - new Date(s).getTime()) / 864e5); return d > 0 ? d : 0; };
export const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const byId = Object.fromEntries(OSHI_MEMBERS.map(m => [m.id, m]));
// 用 Google 試算表（js/members-sheet.js）讀到的名單取代內建名單；新的期別會自動補上標籤
export function applySheetMembers(list) {
  if (!Array.isArray(list) || !list.length) return;
  OSHI_MEMBERS.splice(0, OSHI_MEMBERS.length, ...list.map(m => ({ id: m.id, name: m.name, gen: m.gen, graduated: m.graduated, avatar: m.photo })));
  Object.keys(byId).forEach(k => delete byId[k]);
  OSHI_MEMBERS.forEach(m => { byId[m.id] = m; });
  OSHI_MEMBERS.forEach(m => { for (const l of ['zh', 'ja']) if (!GEN_LABELS[l][m.gen]) GEN_LABELS[l][m.gen] = genLabel(m.gen); });
}
export const memberOf = id => byId[id];
export const cleanState = s => { const map = {}, watch = {}; Object.entries(s?.map || {}).forEach(([k, v]) => { if (byId[k] && /^\d{4}-\d{2}-\d{2}$/.test(v)) map[k] = v; }); Object.keys(s?.watch || {}).forEach(k => { if (byId[k]) watch[k] = true; }); return { map, watch }; };

// 成員照片分散在不同網站：先直接載入，被擋就透過 images.weserv.nl 轉一手，再不行就畫姓名首字
const once = (src, cors, ms = 8000) => new Promise(r => { const i = new Image(); if (cors) i.crossOrigin = 'anonymous'; const t = setTimeout(() => r(null), ms); i.onload = () => { clearTimeout(t); r(i); }; i.onerror = () => { clearTimeout(t); r(null); }; i.src = src; });
const cache = {};
export const loadAvatar = url => !url ? Promise.resolve(null) : (cache[url] ||= (async () => (await once(url, true)) || (await once('https://images.weserv.nl/?w=480&url=' + encodeURIComponent(url.replace(/^https?:\/\//, '')), true)))());

// ---------- 編輯畫面 ----------
export function oshiHTML(st, ui, lang, esc) {
  const T = OS_T[lang], gens = [...new Set(OSHI_MEMBERS.map(m => m.gen))];
  const av = (m, cls) => `<span class="oa ${cls}" data-i="${esc(m.name.slice(0, 1))}">${m.avatar ? `<img src="${esc(m.avatar)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span>`;
  const ids = Object.keys(st.map).sort((a, b) => OSHI_MEMBERS.indexOf(byId[a]) - OSHI_MEMBERS.indexOf(byId[b]));
  const list = ids.length ? ids.map(id => { const m = byId[id]; return `<div class="osr">${av(m, 'oa44 pk')}<div class="osn"><b>${esc(m.name)}</b><div><span class="osd">${T.days(daysSince(st.map[id]))}</span><input type="date" class="osdi" aria-label="${T.since}" value="${esc(st.map[id])}" max="${today()}" data-osd="${esc(id)}"></div></div><button class="osx" data-os="rm:${esc(id)}" aria-label="${T.rm}">✕</button></div>`; }).join('')
    : `<div class="osnone">${T.none}</div>`;
  const grid = gens.map(g => { const ms = OSHI_MEMBERS.filter(m => m.gen === g), n = ms.filter(m => m.id in st.map || st.watch[m.id]).length;
    return `<details class="osg" data-gen="${g}"${ui.open.has(g) ? ' open' : ''}><summary><span>${GEN_LABELS[lang][g]}</span>${n ? `<em>${T.picked(n)}</em>` : ''}</summary><div class="osgrid">${ms.map(m => { const o = m.id in st.map, w = !!st.watch[m.id];
      return `<button class="osm" data-os="tog:${esc(m.id)}" aria-pressed="${o || w}">${av(m, 'oa56' + (o ? ' pk' : w ? ' sk' : ''))}${o ? '<i class="bd pk">♥</i>' : w ? '<i class="bd sk">☀</i>' : ''}<span>${esc(m.name)}</span></button>`; }).join('')}</div></details>`; }).join('');
  return `<div class="t" style="font-size:20px">${T.title}</div>
    <div class="segs" role="group" style="margin:12px 0 4px"><button class="btn sg${ui.tab === 'edit' ? ' on' : ''}" data-os="tab:edit">${T.tEdit}</button><button class="btn sg${ui.tab === 'card' ? ' on' : ''}" data-os="tab:card">${T.tCard}</button></div>
    ${ui.tab === 'edit' ? `<div class="oslist">${list}</div>
      <div class="segs" role="group" style="margin:10px 0 4px"><button class="btn sg${ui.mode === 'oshi' ? ' on' : ''}" data-os="mode:oshi">${T.mOshi}</button><button class="btn sg${ui.mode === 'watch' ? ' on' : ''}" data-os="mode:watch">${T.mWatch}</button></div>
      <p class="tg2" style="margin:2px 0 8px">${ui.mode === 'oshi' ? T.hOshi : T.hWatch}</p><div class="osgs">${grid}</div>`
    : `<div class="oscard"><img id="osimg" alt="" hidden><div id="osld" class="tg2">${T.making}</div></div><button id="ossv" class="btn go" data-os="save" disabled style="margin-top:12px">${T.save}</button>`}
    <button class="btn cls" data-m="x" style="margin-top:12px">${T.close}</button>`;
}

// ---------- 分享卡（天空藍底、黃色筆刷標題、白色圓角面板、底部雲朵＋QR code） ----------
const NAVY = '#1F3552', RING = '#9FD0F0';
const assetCache = {};
// 圖卡用的小圖都在本站：網路忙時（例如頁面同時在載很多封面）也要等到載完，最多 30 秒；失敗不記住，下次再試
const asset = n => (assetCache[n] ||= once(new URL(`../img/oshi/${n}.png`, import.meta.url).href, false, 30000).then(im => { if (!im) delete assetCache[n]; return im; }));
// 粉圓字型只有一種粗細（Regular）。直接要求 700～900 會讓瀏覽器自己「假加粗」，每支手機加粗程度不同，
// 有的會粗到筆畫糊在一起。所以畫圖卡時一律用 Regular 字重，再用同字色描邊模擬粗體，各裝置看起來都一樣。
export function steadyBold(g) {
  const P = CanvasRenderingContext2D.prototype, fd = Object.getOwnPropertyDescriptor(P, 'font'); let w = 400, sz = 16;
  Object.defineProperty(g, 'font', { configurable: true, get() { return fd.get.call(this); },
    set(v) { const m = /^\s*(\d{3}|bold|normal)?\s*(\d+(?:\.\d+)?)px\s+(.*)$/.exec(String(v)); if (!m) return fd.set.call(this, v);
      w = m[1] === 'bold' ? 700 : +m[1] || 400; sz = +m[2]; fd.set.call(this, `400 ${m[2]}px ${m[3]}`); } });
  g.fillText = function (t, x, y, mw) { if (w > 500) { this.save(); this.lineJoin = 'round'; this.lineCap = 'round'; this.strokeStyle = this.fillStyle; this.lineWidth = sz * (w >= 900 ? .06 : w >= 800 ? .045 : w >= 700 ? .035 : .025); mw == null ? this.strokeText(t, x, y) : this.strokeText(t, x, y, mw); this.restore(); }
    return mw == null ? P.fillText.call(this, t, x, y) : P.fillText.call(this, t, x, y, mw); };
  return g;
}
export const decoImgs = names => Promise.all(names.map(asset));
export const preloadOshi = () => Promise.all(ASSETS.map(asset)); // 打開本命設定時先在背景下載，切到分享卡時通常已經好了
// 投票網址的 QR code（29×29，直接畫在圖卡上，不用另外下載圖片，避免被擋或載入失敗而變成空白）
const QR_HEX = '1fcf2e7f,1052fa41,174b645d,1747475d,1755625d,104def41,1fd5557f,0007de00,15494b12,0c021949,17478cf7,013c19a2,085b3dcb,121681c9,047c594b,1e00d91a,08d27b4b,018850cd,114985b3,0d932f3a,11fb3bf0,001c9317,1fc54b5b,1041ed1b,17575df3,1744d137,17584a39,104bffa2,1fd0bb83'.split(',');
export function drawQR(g, x, y, size, col = '#1F3552') {
  const n = QR_HEX.length, s = size / n; g.save(); g.fillStyle = '#fff'; g.fillRect(x, y, size, size); g.fillStyle = col;
  QR_HEX.forEach((h, r) => { const bits = parseInt(h, 16).toString(2).padStart(n, '0'); for (let c = 0; c < n; c++) if (bits[c] === '1') g.fillRect(x + c * s, y + r * s, Math.ceil(s), Math.ceil(s)); });
  g.restore();
} // 投票分享圖卡也用同一套素材
const ASSETS = ['cloud-big', 'cloud-light', 'cloud-sm', 'cloud-mass', 'cloud-r', 'cloud-sm2', 'brush-y', 'heart-l', 'heart-s', 'star-y', 'star-b', 'spark-1', 'spark-3', 'swoosh'];
export async function makeOshiCard(o) {
  const { lang, st, nick, host } = o, T = OS_T[lang], W = 1080, H = 1350;
  const F = '"VoteRound","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = steadyBold(cv.getContext('2d'));
  try { await document.fonts.load('40px VoteRound', Object.values(T).filter(v => typeof v === 'string').join('') + (nick || '') + OSHI_MEMBERS.map(m => m.name).join('') + '0123456789#：'); } catch {} // 罕用字在補字包，先載好再畫
  const sortIds = ids => ids.sort((a, b) => OSHI_MEMBERS.indexOf(byId[a]) - OSHI_MEMBERS.indexOf(byId[b]));
  const oIds = sortIds(Object.keys(st.map)), wIds = sortIds(Object.keys(st.watch));
  const TOP = 250, LIMIT = 1146, OC = 10, oShow = oIds.slice(0, OC), hero = oShow.length === 1;
  const L = n => n <= 1 ? [1, 170] : n === 2 ? [2, 140] : n === 3 ? [3, 108] : n === 4 ? [4, 84] : n <= 6 ? [3, 84] : n <= 8 ? [4, 72] : [5, 62];
  const [per, rBase] = L(oShow.length), rows = Math.max(1, Math.ceil(oShow.length / per)), wn0 = wIds.length;
  const wrBase = wn0 <= 4 ? 78 : wn0 <= 12 ? 62 : 52, wPer = wn0 <= 4 ? 4 : wn0 <= 12 ? 6 : 7, wMax = Math.min(wn0, 21), wNeed = Math.max(1, Math.ceil(wMax / wPer));
  let r, cellH, p1, wr, wCell, p2, wRows;
  for (const s of [1, .92, .84, .76, .68, .6, .52, .46, .4]) { // 內容多時整體縮小，確保放得進畫面
    r = Math.round(rBase * s); cellH = Math.round(r * 2.63 + 118 + 40 * Math.min(1, s + .1)); p1 = hero ? 76 + 300 : 76 + (oShow.length ? rows * cellH : 70) + 14;
    wr = Math.round(wrBase * s); wCell = Math.round(wr * 2.2 + 62); p2 = 76 + (wn0 ? wNeed * wCell : 56) + 12; wRows = wNeed;
    if (TOP + p1 + 22 + p2 <= LIMIT) break; }
  while (TOP + p1 + 22 + p2 > LIMIT && wRows > 1) { wRows--; p2 = 76 + wRows * wCell + 12; }
  const lo = Math.max(0, LIMIT - (TOP + p1 + 22 + p2)), sh = lo * .28, gap = 22 + lo * .3; // 還有空間就把面板稍微撐開
  const wShow = wIds.slice(0, wRows * wPer);
  const [oi, wi, ...as] = await Promise.all([Promise.all(oShow.map(id => loadAvatar(byId[id].avatar))), Promise.all(wShow.map(id => loadAvatar(byId[id].avatar))), ...ASSETS.map(asset)]);
  const A = Object.fromEntries(ASSETS.map((n, i) => [n, as[i]]));
  const put = (k, cx, cy, w, rot = 0, al = 1, sy = 1) => { const im = A[k]; if (!im) return; const h = w * im.height / im.width; g.save(); g.globalAlpha = al; g.translate(cx, cy); g.rotate(rot * Math.PI / 180); g.scale(1, sy); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); };
  const fit = (s, w, size, weight) => { let z = size; g.font = `${weight} ${z}px ${F}`; while (z > 14 && g.measureText(s).width > w) { z -= 2; g.font = `${weight} ${z}px ${F}`; } return z; };
  const ctext = (s, cx, y, w, size, weight, color) => { g.fillStyle = color; const z = fit(s, w, size, weight); g.textAlign = 'center';
    g.fillText(s, cx, y); g.textAlign = 'left'; };
  const pill = (txt, cx, cy, size) => { g.font = `900 ${size}px ${F}`; const w = g.measureText(txt).width + size * 1.4, h = size * 1.7; g.fillStyle = '#F5E050'; g.beginPath(); g.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); g.fill();
    g.fillStyle = NAVY; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, cx, cy + 1); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; };
  const face = (img, m, cx, cy, rad, tilt) => { g.save(); g.translate(cx, cy); g.rotate(tilt);
    g.shadowColor = 'rgba(31,53,82,.2)'; g.shadowBlur = rad * .16; g.shadowOffsetY = rad * .05; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, rad * 1.1, 0, 7); g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = Math.max(3, rad * .07); g.strokeStyle = RING; g.beginPath(); g.arc(0, 0, rad * 1.1, 0, 7); g.stroke();
    g.save(); g.beginPath(); g.arc(0, 0, rad, 0, 7); g.clip();
    if (img) { const s = Math.max(rad * 2 / img.width, rad * 2 / img.height), w = img.width * s, h = img.height * s; g.drawImage(img, -w / 2, -rad - (h - rad * 2) * .2, w, h); }
    else { g.fillStyle = '#BFE3F5'; g.fillRect(-rad, -rad, rad * 2, rad * 2); g.fillStyle = '#1F7FBF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${rad * .8}px ${F}`; g.fillText(m.name.slice(0, 1), 0, 2); }
    g.restore(); g.restore(); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; };
  // ---- 背景與標題
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#CFE8F9'); gr.addColorStop(1, '#EAF6FD'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  put('cloud-big', 150, 74, 260, 0, .95); put('cloud-light', 930, 200, 170, 0, .9); put('cloud-sm', 70, 215, 110, 0, .8);
  put('star-b', 56, 150, 34, -10); put('star-y', 860, 36, 40, 8); put('spark-1', 940, 70, 30); put('spark-3', 90, 190, 54, 0, .9);
  put('brush-y', 540, 90, 640, 4.5, .95, .62); ctext(T.cardTtl, 540, 118, 560, 92, 900, NAVY); put('heart-l', 888, 62, 56, 10); put('star-b', 190, 150, 28, -8);
  if (nick) ctext(nick, 540, 196, 720, 50, 900, NAVY);
  // ---- 面板
  const panel = (y, h) => { g.save(); g.shadowColor = 'rgba(31,53,82,.14)'; g.shadowBlur = 20; g.shadowOffsetY = 6; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(40, y, 1000, h, 36); g.fill(); g.restore(); };
  const label = (txt, y, fill) => { g.font = `900 42px ${F}`; const w = g.measureText(txt).width; g.fillStyle = fill; g.beginPath(); g.roundRect(60, y + 16, w + 48, 62, 31); g.fill(); g.fillStyle = NAVY; g.fillText(txt, 84, y + 62); };
  const more = (n, y) => { g.fillStyle = '#1F7FBF'; g.font = `800 28px ${F}`; g.textAlign = 'right'; g.fillText(T.more(n), 1000, y + 70); g.textAlign = 'left'; };
  const since = id => `${T.since2}：${st.map[id].replace(/-/g, '.')}`;
  // 本命
  const y1 = TOP + sh; panel(y1, p1); label('♥ ' + T.cOshi, y1, '#FBE45A');
  if (!oShow.length) { g.fillStyle = '#7C93A8'; g.textAlign = 'center'; g.font = `800 34px ${F}`; g.fillText(T.cNone, W / 2, y1 + 76 + 52); g.textAlign = 'left'; put('star-b', 150, y1 + 150, 30); put('heart-s', 930, y1 + 130, 44, 10); }
  if (hero) { // 只有一位本命：大頭像在左，名字與陪伴天數在右
    const id = oShow[0], m = byId[id], rad = 128, cx = 40 + 70 + rad * 1.1 + 8, cy = y1 + 76 + 150;
    face(oi[0], m, cx, cy, rad, 0);
    const tx = cx + rad * 1.1 + 70, tw = 1040 - tx - 30; fit(m.name, tw, 84, 900); const nw = Math.min(tw, g.measureText(m.name).width);
    put('swoosh', tx + nw / 2, cy - 4, nw + 30, 0, .9, .6); // 彩帶先畫，名字蓋在上面
    g.fillStyle = NAVY; fit(m.name, tw, 84, 900); g.fillText(m.name, tx, cy - 22);
    pill(T.days(daysSince(st.map[id])), tx + 150, cy + 56, 38);
    g.fillStyle = '#4A6178'; g.font = `700 28px ${F}`; g.fillText(since(id), tx, cy + 128);
    put('star-y', 975, y1 + 120, 36, 10); put('heart-s', 960, y1 + 300, 44, -8);
  } else oShow.forEach((id, k) => { const m = byId[id], row = Math.floor(k / per), inRow = Math.min(per, oShow.length - row * per), cw = 1000 / per, x0 = 40 + (1000 - inRow * cw) / 2, cx = x0 + (k % per) * cw + cw / 2, cy = y1 + 76 + row * cellH + r * 1.1 + 6;
    face(oi[k], m, cx, cy, r, ((k % 3) - 1) * .035);
    ctext(m.name, cx, cy + r * 1.1 + 68, cw - 24, Math.round(r * .3 + 10), 900, NAVY);
    const ps = Math.round(r * .2 + 12), py = cy + r * 1.1 + 68 + Math.round(r * .26 + 22); pill(T.days(daysSince(st.map[id])), cx, py, ps);
    g.fillStyle = '#4A6178'; g.font = `700 ${Math.round(r * .12 + 14)}px ${F}`; g.textAlign = 'center'; g.fillText(since(id), cx, py + ps * .85 + 26); g.textAlign = 'left'; });
  if (oIds.length > OC) more(oIds.length - OC, y1);
  // 在意成員
  const y2 = y1 + p1 + gap; panel(y2, p2); label('☀ ' + T.cWatch, y2, '#BFE0F6');
  if (!wShow.length) { g.fillStyle = '#7C93A8'; g.textAlign = 'center'; g.font = `800 30px ${F}`; g.fillText(T.cNoneW, W / 2, y2 + 76 + 40); g.textAlign = 'left'; }
  wShow.forEach((id, k) => { const m = byId[id], row = Math.floor(k / wPer), inRow = Math.min(wPer, wShow.length - row * wPer), cw = 1000 / wPer, x0 = 40 + (1000 - inRow * cw) / 2, cx = x0 + (k % wPer) * cw + cw / 2, cy = y2 + 76 + row * wCell + wr * 1.1 + 14;
    face(wi[k], m, cx, cy, wr, 0); ctext(m.name, cx, cy + wr * 1.1 + 32, cw - 8, Math.round(wr * .4 + 4), 800, NAVY); });
  if (wIds.length > wShow.length) more(wIds.length - wShow.length, y2);
  // ---- 頁尾：雲朵、QR code、標籤與網址
  put('cloud-mass', 240, H - 30, 620); put('cloud-r', 930, H - 24, 330, 0, .95); put('cloud-sm2', 640, H - 4, 190, 0, .9); put('star-y', 1020, 1196, 34, 8); put('star-b', 40, 1208, 28);
  const qs = 145, qy = H - qs - 24; // 29 格 × 5px，整數倍放大才不會糊
  g.save(); g.shadowColor = 'rgba(31,53,82,.22)'; g.shadowBlur = 14; g.shadowOffsetY = 4; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(50, qy - 10, qs + 20, qs + 20, 22); g.fill(); g.restore();
  drawQR(g, 60, qy, qs);
  const outl = (txt, x, y, size, col) => { g.font = `800 ${size}px ${F}`; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = 'rgba(255,255,255,.95)'; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y); };
  outl('#日向坂46', 60 + qs + 40, qy + 62, 44, NAVY); outl(host, 60 + qs + 40, qy + 116, 28, '#35516F');
  return cv;
}
