// biof SEO: БҮХ хэрэглэгчийн хуудсыг жинхэнэ HTML (/<нэр>/index.html) болгон үүсгэнэ → 200 статус, Discord/FB preview (OG).
// Тэргүүлэгч/баталгаажсан, агуулгатай хуудсууд л Google-д (sitemap) орно; бусад нь noindex боловч preview зөв гарна.
// GitHub Pages нь /нэр хаягийг 404 статустай буцаадаг тул Google индексэлдэггүй байсан; энэ файлууд 200 статустай.
// Ажиллуулах: node _dev/seo/build.mjs   (GitHub Actions 6 цаг тутам автоматаар)
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const SB = 'https://zyrpzoqdoorekspavocs.supabase.co';
const KEY = process.env.SB_ANON || fs.readFileSync(path.join(ROOT, 'js/core.js'), 'utf8').match(/SB_KEY='([^']+)'/)[1];
const SITE = 'https://biof.site';
const TOP = +process.env.SEO_TOP || 500;
const MAN = path.join(ROOT, '_dev/seo/pages.json');
const MEDIA = SB + '/storage/v1/object/public/media/';

// Таслагдсан emoji (хагас surrogate)-г хасна: эс бөгөөс файл бүр удаа "өөрчлөгдсөн" гэж тооцогдоно
const esc = s => String(s ?? '').replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const okImg = u => typeof u === 'string' && (u.startsWith(MEDIA) || u.startsWith('https://img.biof.site/media/') || u.startsWith('https://cdn.discordapp.com/')) && /^https:\/\/[^\s"'<>()\\]+$/.test(u) ? u : '';
const okUrl = u => typeof u === 'string' && /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u : '';

async function get(q) {
  const r = await fetch(`${SB}/rest/v1/${q}`, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  return r.json();
}

const cols = 'select=id,bid,username,display_name,bio,avatar_url,links,badges,role,views,likes,theme';
const [top, ver] = await Promise.all([
  get(`profiles?${cols}&username=not.is.null&order=views.desc&limit=${TOP}`),
  get(`profiles?${cols}&username=not.is.null&badges=cs.%7Bverified%7D&limit=500`).catch(() => [])
]);
// Бүх хэрэглэгч (1000-аар хуудаслана)
const everyone = [];
for (let o = 0; o < 20000; o += 1000) {
  const r = await get(`profiles?${cols}&username=not.is.null&order=bid.asc&limit=1000&offset=${o}`);
  everyone.push(...r);
  if (r.length < 1000) break;
}
const seen = new Set(), users = [];
for (const p of [...top, ...ver]) {
  if (!p.username || seen.has(p.username) || !/^[a-z0-9_]{2,20}$/.test(p.username)) continue;
  if (p.theme && p.theme.noidx) continue;
  // Нимгэн (агуулгагүй) хуудсыг оруулахгүй: Google "crawled – not indexed" гэж үнэлж, сайтын чанарыг бууруулдаг
  const nl = (Array.isArray(p.links) ? p.links : []).filter(l => l && /^https?:\/\//i.test(l.url || '') && !l.sf && !l.su).length;
  const bl = (p.bio || '').trim().length, tx = (Array.isArray(p.links) ? p.links : []).some(l => l && l.icon === 'txt' && String(l.tx || '').trim().length >= 20);
  if (!(okImg(p.avatar_url) || bl >= 3) || !(nl || bl >= 20 || tx)) continue;
  seen.add(p.username); users.push(p);
}

const prev = fs.existsSync(MAN) ? JSON.parse(fs.readFileSync(MAN, 'utf8')) : {};
const PM = Array.isArray(prev) ? Object.fromEntries(prev.map(n => [n, ''])) : prev; // {нэр: lastmod}
const old = Object.keys(PM);
// Хамгаалалт: сервер хоосон/дутуу хариу өгвөл бүх хуудсыг андуурч устгахгүй
if (old.length >= 20 && everyone.length < old.length / 2) { console.error(`Хэрэглэгч ${everyone.length}, өмнө нь ${old.length} — хариу дутуу байна, юу ч өөрчлөхгүй.`); process.exit(1); }
// Сайтын жинхэнэ файл/хавтастай давхцах нэрийг алгасна
const own = new Set(fs.readdirSync(ROOT).filter(n => !old.includes(n)).map(n => n.replace(/\.html$/, '').toLowerCase()));
const list = users.filter(p => !own.has(p.username));
const IDX = new Set(list.map(p => p.username));
const rest = everyone.filter(p => p.username && /^[a-z0-9_]{2,20}$/.test(p.username) && !IDX.has(p.username) && !own.has(p.username));

const base = fs.readFileSync(path.join(ROOT, '404.html'), 'utf8');
const today = new Date().toISOString().slice(0, 10);

function page(p, rel, idx = true) {
  const name = p.display_name || p.username, url = `${SITE}/${p.username}/`;
  const bio = (p.bio || '').replace(/\s+/g, ' ').trim();
  // Google-ийн тайлбар: bio-ийн эхний үгс (≈155 тэмдэгт, үгийн дундуур тасдахгүй). Bio байхгүй бол ерөнхий тайлбар.
  const cutW = (s, n) => { if (s.length <= n) return s; const c = s.slice(0, n + 1), i = c.lastIndexOf(' '); return (i > n * .6 ? c.slice(0, i) : s.slice(0, n)).replace(/[\s,.;:!?—–-]+$/, '') + '…'; };
  const desc = bio ? cutW(bio, 155) : `${name} (@${p.username}) — Instagram, YouTube, Discord зэрэг бүх холбоос нэг дор. biof`;
  const img = okImg(p.avatar_url) || `${SITE}/og.png`;
  const txts = (Array.isArray(p.links) ? p.links : []).filter(l => l && l.icon === 'txt' && typeof l.tx === 'string' && l.tx.trim()).slice(0, 6).map(l => l.tx.trim().slice(0, 500)); // текст блок
  const links = (Array.isArray(p.links) ? p.links : []).filter(l => okUrl(l && l.url) && !/^mailto:/i.test(l.url) && !l.sf && !l.su).slice(0, 12); // хуваарьтай холбоосыг оруулахгүй
  const title = (name !== p.username ? `${name} (@${p.username})` : `@${p.username}`) + ' · biof';
  const ld = {
    '@context': 'https://schema.org', '@type': 'ProfilePage', url, name: title,
    mainEntity: { '@type': 'Person', name, alternateName: '@' + p.username, description: bio || undefined, image: img, url, sameAs: links.filter(l => /^https:/i.test(l.url)).map(l => l.url) }
  };
  const head = `<title>${esc(title)}</title><meta name="description" content="${esc(desc.slice(0, 300))}"><link rel="canonical" href="${url}">` +
    `<meta property="og:type" content="profile"><meta property="og:site_name" content="biof"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc.slice(0, 300))}"><meta property="og:url" content="${url}"><meta property="og:image" content="${esc(img)}"><meta property="profile:username" content="${esc(p.username)}">` +
    (idx ? '' : '<meta name="robots" content="noindex">') +
    `<meta name="twitter:card" content="summary"><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
  // Харагдах (noscript биш) статик профайл: Googlebot JS ажиллуулдаг тул noscript-ийг хардаггүй байсан.
  // Сайт ачаалагдмагц main.js бүрэн хувилбараар солино (хүмүүст ч шууд контент харагдана).
  const ab = p.theme && p.theme.ab && typeof p.theme.ab === 'object' ? [p.theme.ab.job, p.theme.ab.sch, p.theme.ab.gm].filter(x => typeof x === 'string' && x.trim()).map(x => x.slice(0, 40)) : [];
  const st = p.theme && typeof p.theme.st === 'string' ? p.theme.st.slice(0, 60) : '';
  const loc = p.theme && typeof p.theme.loc === 'string' ? p.theme.loc.slice(0, 30) : '';
  const body = `<div id="app"><main class="seo"><article class="seoc"><img class="av" src="${esc(img)}" alt="${esc(name)}" width="96" height="96" fetchpriority="high"><h1>${esc(name)}</h1>${st ? `<p class="seos">${esc(st)}</p>` : ''}<p class="seou">@${esc(p.username)} · biof.site/${esc(p.username)}${loc ? ' · ' + esc(loc) : ''}</p>${bio ? `<p class="seob">${esc(bio)}</p>` : ''}${txts.map(t => `<p class="seob">${esc(t)}</p>`).join('')}<ul class="seol">${links.map(l => `<li><a href="${esc(l.url)}" rel="nofollow noopener" target="_blank">${esc(l.label || l.url)}</a>${l.ds ? `<small>${esc(String(l.ds).slice(0, 60))}</small>` : ''}</li>`).join('')}</ul>${ab.length ? `<p class="seoa">${ab.map(esc).join(' · ')}</p>` : ''}<p class="seoi">${esc(name)} — biof дээрх хуудас. Instagram, TikTok, YouTube зэрэг бүх холбоос нэг дор.</p></article>${rel.length ? `<nav class="seor" aria-label="Бусад хуудсууд"><h2>Бусад хуудсууд</h2>${rel.map(r => `<a href="/${esc(r.username)}/">${esc(r.display_name || r.username)}</a>`).join('')}</nav>` : ''}<p class="seof"><a href="/">biof — өөрийн хуудсаа үнэгүй үүсгэх</a> · <a href="/leaderboard">Тэргүүлэгчид</a></p></main></div>`;
  return base
    .replace(/<title>[^<]*<\/title>/, () => head) // функц: bio доторх "$'" г.м тэмдэгтийг орлуулах загвар гэж ойлгохгүй
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('<body ', () => /^#[0-9a-f]{6}$/i.test(p.theme && p.theme.set && p.theme.bgc || '') ? `<body style="background-color:${p.theme.bgc}" ` : '<body ')
    .replace('<div id="app"></div>', () => body);
}

const LM = {};
for (const [i, p] of list.entries()) {
  const rel = [1, 2, 3, 5, 8, 13].map(k => list[(i + k) % list.length]).filter((r, j, a) => r && r.username !== p.username && a.findIndex(x => x.username === r.username) === j);
  const dir = path.join(ROOT, p.username), f = path.join(dir, 'index.html'), html = page(p, rel);
  const same = fs.existsSync(f) && fs.readFileSync(f, 'utf8') === html;
  LM[p.username] = same && PM[p.username] ? PM[p.username] : today;
  if (!same) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f, html); }
}
// Бусад хэрэглэгч: noindex, sitemap-д орохгүй (агуулга бага эсвэл Google-ээс нуусан)
for (const [i, p] of rest.entries()) {
  const rel = list.length ? [...new Set([1, 2, 3].map(k => list[(i * 7 + k) % list.length]))] : [];
  const dir = path.join(ROOT, p.username), f = path.join(dir, 'index.html'), html = page(p, rel, false);
  if (!(fs.existsSync(f) && fs.readFileSync(f, 'utf8') === html)) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f, html); }
  LM[p.username] = PM[p.username] || today;
}
const now = new Set([...list, ...rest].map(p => p.username));
for (const n of old) if (!now.has(n) && /^[a-z0-9_]{2,20}$/.test(n)) fs.rmSync(path.join(ROOT, n), { recursive: true, force: true });
fs.writeFileSync(MAN, JSON.stringify(Object.fromEntries(Object.keys(LM).sort().map(k => [k, LM[k]]))));

// Жишээ хуудас (/a): GitHub Pages дээр 404 статустай байсныг 200 болгоно (Google алдаа гэж үзэхгүй)
{
  const demo = base.replace('<title>biof</title>', () => '<title>Жишээ хуудас · biof</title><link rel="canonical" href="' + SITE + '/a">')
    .replace(/<meta name="description"[^>]*>/, () => '<meta name="description" content="biof жишээ хуудас — холбоос, дуу, тэмдэг, хүрээ бүхий хуудас ямар харагдахыг үзээрэй.">');
  fs.mkdirSync(path.join(ROOT, 'a'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'a', 'index.html'), demo);
}

// Хуучин хувилбарын нүүр/тэргүүлэгчдийн жагсаалтыг арилгана (хүмүүст харагдаж байсан)
for (const f of ['index.html', 'leaderboard.html']) {
  const fp = path.join(ROOT, f), s0 = fs.readFileSync(fp, 'utf8');
  if (s0.includes('<!--SEO-->')) fs.writeFileSync(fp, s0.replace(/<!--SEO-->[\s\S]*?<!--\/SEO-->/, '<div id="app"></div>'));
  // Wrapped дууссан бол (2027-01-01) нүүрний урьдчилсан баннерыг арилгана
  { const w0 = fs.readFileSync(fp, 'utf8'); if (Date.now() >= Date.parse('2026-12-31T16:00:00Z') && w0.includes('<!--WR-->')) fs.writeFileSync(fp, w0.replace(/<!--WR-->[\s\S]*?<!--\/WR-->/, '')); }
  // Шинэ жилийн захидлын улирал дууссан бол нүүрний урьдчилсан баннерыг арилгана
  const s1 = fs.readFileSync(fp, 'utf8');
  if (Date.now() >= Date.parse('2027-02-28T16:00:00Z') && s1.includes('<!--NY-->')) fs.writeFileSync(fp, s1.replace(/<!--NY-->[\s\S]*?<!--\/NY-->/, ''));
}

// [хаяг, priority, changefreq, lastmod] — tos/privacy огноог нөхцөл шинэчлэх бүрд солино (js/core.js TERMS_DATE)
const TD = (fs.readFileSync(path.join(ROOT, 'js/core.js'), 'utf8').match(/TERMS_DATE='([\d-]+)'/) || [])[1] || today;
const UD = (fs.readFileSync(path.join(ROOT, 'js/updates.js'), 'utf8').match(/\{d:'([\d-]+)'/) || [])[1] || today;
const stat = [['/', '1.0', 'daily', today], ['/leaderboard', '0.8', 'daily', today], ['/updates', '0.5', 'weekly', UD], ['/a', '0.6', 'monthly', UD], ['/tutorial', '0.5', 'monthly', UD], ['/status', '0.3', 'hourly', today], ['/tos', '0.2', 'yearly', TD], ['/privacy', '0.2', 'yearly', TD]];
// Шинэ жилийн захидал: зөвхөн улирлын үеэр (2027-03-01 хүртэл)
if (Date.now() < Date.parse('2027-02-28T16:00:00Z')) stat.push(['/letters', '0.5', 'daily', today]);
if (Date.now() < Date.parse('2026-12-31T16:00:00Z')) stat.push(['/wrapped', '0.5', 'weekly', '2026-12-22']);
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  stat.map(([u, pr, cf, lm]) => `  <url><loc>${SITE}${u}</loc><lastmod>${lm}</lastmod><changefreq>${cf}</changefreq><priority>${pr}</priority></url>`).join('\n') + '\n' +
  list.map(p => `  <url><loc>${SITE}/${p.username}/</loc><lastmod>${LM[p.username]}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`).join('\n') + '\n</urlset>\n';
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml);
console.log(`SEO: ${list.length} хуудас үүслээ, ${old.filter(n => !now.has(n)).length} устлаа`);
