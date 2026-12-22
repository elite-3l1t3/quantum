// biof: хуудас бүрийн толгой/хөл хэсэг, нүүр хуудсыг HTML дотор бэлэн бичнэ (JS ачаалахаас өмнө шууд харагдана, анивчихгүй).
// Хувилбар (main.js V) солих, эсвэл core.js bar()/foot(), home.js homeHTML()-г өөрчлөх бүрд ажиллуулна:  node _dev/prerender.js
// Playwright хэрэгтэй. index.html дахь data-pre нь V-тэй тэнцэхгүй бол сайт өөрөө JS-ээр зурна (эвдрэхгүй).
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const R = path.resolve(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(R, q.url.split('?')[0] === '/' ? 'index.html' : path.normalize(q.url.split('?')[0])); if (!f.startsWith(R) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
  await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch(), p = await b.newPage(), O = `http://localhost:${srv.address().port}`;
  await p.route(u => !String(u).startsWith(O), r => r.abort());
  await p.goto(O + '/'); await p.waitForFunction(() => typeof homeHTML === 'function' && typeof bar === 'function');
  const { nav, foot, home, v } = await p.evaluate(() => ({ nav: bar(), foot: foot(), home: homeHTML(false), v: V }));
  await b.close(); srv.close();
  const A = '<!--PRE-->', Z = '<!--/PRE-->';
  for (const f of ['index', 'settings', 'admin', 'leaderboard', 'letters', 'wrapped', 'status', 'tutorial', 'updates', 'tos', 'privacy']) {
    let s = rd(f + '.html');
    if (f === 'tos' || f === 'privacy') { // баримт: агуулга нь өөрөө HTML дотор бий
      s = s.replace(/<!--PRE-->[\s\S]*?<!--\/PRE-->/g, '').replace(/<div id="app">(<main class="w doc"[\s\S]*<\/main>)\s*<\/div>/, (_, m) => `<div id="app">${A}${nav}${Z}${m}${A}${foot}${Z}</div>`);
    } else {
      const inner = `${A}${nav}<div class="w" id="v"${f === 'index' ? ` data-pre="${v}"` : ''}>${f === 'index' ? home : ''}</div>${foot}${Z}`;
      s = s.includes(A) ? s.replace(/<!--PRE-->[\s\S]*<!--\/PRE-->/, () => inner) : s.replace('<div id="app"></div>', () => `<div id="app">${inner}</div>`);
    }
    if (!s.includes(A)) throw Error(f + ': PRE тэмдэглэгээ орсонгүй');
    fs.writeFileSync(path.join(R, f + '.html'), s);
  }
  console.log('prerender v' + v + ' OK', home.length);
})();
