// 每年 1/1 跨年後，把投票頁 vote.html 的分享縮圖與分享標題換成新年度。
// 縮圖已預先做好：img/og-vote-2027.png ～ og-vote-2030.png（每年換新檔名，X／LINE 才會抓新圖）。
// 某年的圖不存在，就沿用原本的圖，只換標題文字。
import fs from 'node:fs';
const E = JSON.parse(fs.readFileSync('data/vote/editions.json', 'utf8'));
const now = Date.now(), ys = Object.keys(E.editions).filter(k => !E.editions[k].opens || Date.parse(E.editions[k].opens) <= now).sort(), Y = ys.at(-1);
const IMG = 'https://hinata-col.github.io/main/img/';
let h = fs.readFileSync('vote.html', 'utf8'); const old = h;
h = h.replace(/(<meta (?:property="og:title"|property="og:image:alt") content="[^"]*?歌曲總選舉 )\d{4}/g, `$1${Y}`);
if (fs.existsSync(`img/og-vote-${Y}.png`)) h = h.replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*(")/g, `$1${IMG}og-vote-${Y}.png$2`);
if (h === old) console.log('已是', Y, '年度，不用改'); else { fs.writeFileSync('vote.html', h); console.log('分享縮圖與標題換成', Y); }
