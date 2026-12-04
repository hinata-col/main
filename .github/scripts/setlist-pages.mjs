// 依試算表「LIVE清單」，替每個活動產生自己的分享頁 setlist-代號.html 和縮圖 img/og-setlist-代號.png。
// 為什麼要另外一頁：LINE、X 抓縮圖時看不到網址 # 後面的內容，每個活動要有自己的網址才能有自己的縮圖。
// 在 GitHub Actions 上每天執行一次（也可以手動 Run workflow）。
// 規則：縮圖已經存在就不會覆蓋（你可以上傳自己做的圖蓋掉）；分享頁裡有 AUTO 記號才會更新（拿掉記號就不會再動它）。
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const ROOT = process.cwd(), SITE = 'https://hinata-col.github.io/main/', AUTO = '<!-- AUTO: setlist-pages（要手動改這頁就刪掉這行）-->';
const SKIP = new Set(['hinachri2026']); // 這些活動用原本的 setlist.html
const libTmp = path.join(os.tmpdir(), 'vote-lib.mjs'); fs.copyFileSync(path.join(ROOT, 'js/vote-lib.js'), libTmp);
const { parseLiveIndex, SL_FONTS } = await import(libTmp);
import { execSync } from 'node:child_process';
// 縮圖要用的 Google 字型：下載 TTF 裝進系統（GitHub 上跑時才會做）
const got = new Set(); async function gfont(f) { if (!f?.gf || got.has(f.gf) || process.env.LOCAL_INDEX) return !!f?.gf && got.has(f.gf); try { const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${f.gf}`)).text(); const dir = path.join(os.homedir(), '.fonts'); fs.mkdirSync(dir, { recursive: true }); let i = 0; for (const m of css.matchAll(/url\((https:[^)]+)\)/g)) fs.writeFileSync(path.join(dir, f.gf.replace(/[^a-z0-9]/gi, '') + (i++) + '.ttf'), Buffer.from(await (await fetch(m[1])).arrayBuffer())); execSync('fc-cache -f'); got.add(f.gf); return true; } catch (e) { console.log('字型下載失敗', f.fam, e.message); return false; } }
const E = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/vote/editions.json'), 'utf8'));
const now = Date.now(), ys = Object.keys(E.editions).filter(k => !E.editions[k].opens || Date.parse(E.editions[k].opens) <= now).sort(), ed = E.editions[ys.at(-1)];
const src = ed.sources || {}; if (!src.liveIndex) { console.log('editions.json 沒有 liveIndex，略過'); process.exit(0); }
const getText = async u => { if (process.env.LOCAL_INDEX) return fs.readFileSync(process.env.LOCAL_INDEX, 'utf8'); const r = await fetch(u); if (!r.ok) throw new Error('讀不到 LIVE清單 ' + r.status); return r.text(); };
const evs = parseLiveIndex(await getText(src.liveIndex), src.songs || '');
const x = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const _m = 0;
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
let sharp = null; const getSharp = async () => sharp ??= (await import('sharp')).default;
let n = 0;
for (const ev of evs) {
  if (SKIP.has(ev.code)) continue;
  const A = ev.theme.a || '#2A6B43', D = ev.theme.d || '#1F3D2B', G = ev.theme.g || '#CDBB93';
  const img = `img/og-setlist-${ev.code}.png`, page = `setlist-${ev.code}.html`, title = `${ev.short} LIVE試聴セトリ｜LIVE 試聽歌單`;
  const desc = `${ev.name}のセトリを30秒試聴でチェック。／ 各場歌單，每首都能試聽。ファン有志による非公式企画。`;
  if (!fs.existsSync(path.join(ROOT, img))) {
    const fo = SL_FONTS[ev.theme.font], S = `'Noto Serif CJK JP','Noto Serif CJK TC',serif`, base = !ev.theme.font || fo?.og === 'serif' || fo?.css?.includes('Mincho') ? S : `'Noto Sans CJK JP','Noto Sans CJK TC',sans-serif`;
    const F = (fo?.fam && await gfont(fo)) ? `'${fo.fam}',${base}` : base;
    const TT = ev.title || 'Setlist', lat = !/[^\x00-\x7f]/.test(TT), SUB = ev.sub || 'LIVE 試聽歌單';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(A, '#ffffff', .08)}"/><stop offset="1" stop-color="${mix(A, D, .6)}"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#g)"/>
${({
  ring: `<g fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="36">${[520, 600, 680].map(r => `<circle cx="1320" cy="300" r="${r}"/>`).join('')}</g>`,
  ray: `<g fill="#fff" fill-opacity=".06">${Array.from({ length: 36 }, (_, i) => { const a = i * 10 * Math.PI / 180, b = (i * 10 + 3) * Math.PI / 180; return `<polygon points="600,-80 ${600 + 2000 * Math.cos(a)},${-80 + 2000 * Math.sin(a)} ${600 + 2000 * Math.cos(b)},${-80 + 2000 * Math.sin(b)}"/>`; }).join('')}</g>`,
  dot: `<defs><pattern id="p" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="2.2" fill="#fff" fill-opacity=".1"/></pattern></defs><rect width="1200" height="630" fill="url(#p)"/>`,
  stripe: `<defs><pattern id="p" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="20" fill="#fff" fill-opacity=".05"/></pattern></defs><rect width="1200" height="630" fill="url(#p)"/>`,
  none: '' })[ev.theme.pat || 'none'] ?? ''}
<rect x="18" y="18" width="1164" height="594" fill="none" stroke="${G}" stroke-width="3"/>
<text x="600" y="205" text-anchor="middle" ${lat ? `font-family="'DejaVu Serif',serif" font-style="italic" font-size="${TT.length > 9 ? Math.max(70, Math.round(1300 / TT.length)) : 150}"` : `font-family="${F}" font-weight="900" font-size="${Math.min(110, Math.round(1000 / TT.length))}"`} fill="${G}">${x(TT)}</text>
<text x="600" y="318" text-anchor="middle" font-family="${F}" font-weight="700" font-size="${ev.short.length > 14 ? 46 : 56}" fill="#fff">${x(ev.short)} LIVE試聴セトリ</text>
<text x="600" y="382" text-anchor="middle" font-family="${S}" font-size="30" letter-spacing="${SUB.length > 14 ? 4 : 10}" fill="${mix(G, '#ffffff', .4)}">${x(SUB)}</text>
<text x="600" y="446" text-anchor="middle" font-family="${F}" font-size="${ev.name.length > 30 ? 24 : 28}" fill="#fff" fill-opacity=".92">${x(ev.name)}</text>
<polygon points="477,490 743,490 725,536 459,536" fill="${G}"/>
<text x="600" y="523" text-anchor="middle" font-family="${F}" font-weight="700" font-size="26" fill="${D}">全曲30秒試聴</text>
<text x="600" y="588" text-anchor="middle" font-family="${F}" font-size="20" fill="#fff" fill-opacity=".75">日向坂46 楽曲総選挙 ｜ ファン有志による非公式企画</text></svg>`;
    await (await getSharp())(Buffer.from(svg)).png().toFile(path.join(ROOT, img)); n++; console.log('縮圖', img);
  }
  const old = fs.existsSync(path.join(ROOT, page)) ? fs.readFileSync(path.join(ROOT, page), 'utf8') : null;
  if (old && !old.includes(AUTO)) continue; // 有人手動改過，不動
  const html = `<!doctype html>
${AUTO}
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="${A}">
<title>${x(title)}</title>
<meta name="description" content="${x(desc)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${x(title)}">
<meta property="og:description" content="${x(desc)}">
<meta property="og:image" content="${SITE}${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="${SITE}setlist-${ev.code}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE}${img}">
<link rel="icon" type="image/png" sizes="32x32" href="img/icons/favicon-32.png">
<script>
// 縮圖／文字由這一頁提供；真人打開時直接轉到歌單頁（vote#setlist/${ev.code}/場次）
(function () { var c = '${ev.code}', h = location.hash.replace(/^#/, '').replace(/^setlist\\/?/, ''); if (h.split('/')[0] !== c) h = c + (h ? '/' + h : ''); location.replace('vote#setlist/' + h); })();
</script>
</head>
<body style="font-family:sans-serif;background:${A};color:#fff;text-align:center;padding:40px 16px">
<p><a href="vote#setlist/${ev.code}" style="color:#fff">${x(ev.short)} LIVE試聴セトリ → 開く／前往歌單</a></p>
</body>
</html>
`;
  if (html !== old) { fs.writeFileSync(path.join(ROOT, page), html); n++; console.log('分享頁', page); }
}
console.log(`活動 ${evs.length} 個，更新 ${n} 個檔案`);
