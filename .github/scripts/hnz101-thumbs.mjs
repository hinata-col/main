// 101 點燈頁：每隔幾小時去各平台重新拿一次貼文預覽圖的「網址」（不下載、不保存照片本身），
// 寫進 data/101-thumbs.json。脆的圖片網址有時效，這樣前台的預覽圖就不會過期。
import { readFile, writeFile } from 'node:fs/promises';
const DB = 'https://hnz-vote-default-rtdb.asia-southeast1.firebasedatabase.app/hnz101/posts.json';
const OUT = 'data/101-thumbs.json';
const UA = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)';
const keyOf = p => p.kind + ':' + ((p.url.match(/\/(?:post|status|p|reel|tv|shorts)\/([^/?#]+)|[?&]v=([\w-]{11})/) || []).slice(1).find(Boolean) || p.url.toLowerCase());
const dec = s => String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d));
const meta = (html, k) => { const m = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${k}["'][^>]*content=["']([^"']*)["']`, 'i')) || html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${k}["']`, 'i')); return m ? dec(m[1]) : ''; };
async function og(url) {
  const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'zh-TW,ja;q=0.8,en;q=0.6' }, redirect: 'follow' });
  if (!r.ok) throw new Error(r.status);
  const h = await r.text();
  // Threads 的 og:image 常是「貼文截圖卡」（t39.92108），優先找貼文裡真正的照片（t51.xxxx-15；-19 是大頭貼，略過）
  const raw = h.replace(/\\u0026/g, '&').replace(/\\\//g, '/').replace(/&amp;/g, '&');
  const media = [...raw.matchAll(/https:\/\/scontent[^"'\s<>)]+?\/v\/t51\.\d+-15\/[^"'\s<>)]+/g)].map(m => m[0]);
  const og1 = meta(h, 'og:image');
  return { img: media[0] || og1, card: /t39\.92108/.test(og1) && !media[0], title: meta(h, 'og:title'), text: meta(h, 'og:description') };
}
async function xInfo(p) {
  const id = (p.url.match(/status\/(\d+)/) || [])[1];
  const r = await fetch('https://api.fxtwitter.com/status/' + id); if (!r.ok) throw new Error(r.status);
  const t = (await r.json()).tweet || {};
  const m = t.media || {}, img = m.photos?.[0]?.url || m.videos?.[0]?.thumbnail_url || m.mosaic?.formats?.jpeg || '';
  return { img, name: t.author?.name || '', text: t.text || '' };
}
const nameFrom = (title, who) => { const m = String(title || '').match(/^(.*?)\s*\((@[\w.]+)\)/); return m ? m[1].trim() : ''; };
const clean = t => String(t || '').replace(/^.*?on (?:Threads|Instagram)[:：]?\s*/i, '').replace(/^["“]|["”]$/g, '').trim().slice(0, 200);

const posts = Object.values((await (await fetch(DB)).json()) || {}).filter(p => p && p.url && p.kind);
let old = {}; try { old = JSON.parse(await readFile(OUT, 'utf8')); } catch {}
const out = {};
for (const p of posts) {
  const k = keyOf(p);
  try {
    let info;
    if (p.kind === 'yt') { const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(p.url)); if (!r.ok) throw new Error(r.status); const j = await r.json(); info = { img: 'https://i.ytimg.com/vi/' + keyOf(p).slice(3) + '/hqdefault.jpg', name: j.author_name || '', text: j.title || '' }; }
    else if (p.kind === 'x') info = await xInfo(p);
    else { const o = await og(p.url); info = { img: o.img, card: !!o.card, name: nameFrom(o.title, p.who), text: clean(o.text) }; }
    if (!/^https:\/\//.test(info.img || '')) throw new Error('no image');
    out[k] = { img: info.img, card: !!info.card, name: info.name || old[k]?.name || '', text: info.text || old[k]?.text || '', at: Date.now() };
  } catch (e) {
    if (old[k]) out[k] = old[k];   // 這次抓不到就沿用上次的
    console.log('skip', k, e.message);
  }
  await new Promise(r => setTimeout(r, 800));
}
await writeFile(OUT, JSON.stringify(out, null, 1) + '\n');
console.log('done', Object.keys(out).length, '/', posts.length, 'card-only', Object.values(out).filter(v => v.card).length);
