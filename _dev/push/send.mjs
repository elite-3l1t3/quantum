// biof: push мэдэгдэл илгээгч. GitHub Actions (push.yml) 10 минут тутам ажиллуулна.
// Шаардлагатай GitHub Secret: SB_SERVICE (digest-тэй ижил). Шинэ secret хэрэггүй:
// VAPID түлхүүрийг анх ажиллахдаа үүсгээд Supabase-ийн push_keys хүснэгтэд (зөвхөн service_role) хадгална.
// service_role key-г КОДОНД ХЭЗЭЭ Ч БҮҮ БИЧ.
import { generateKeyPairSync } from 'node:crypto';
import webpush from 'web-push';

const SB = 'https://zyrpzoqdoorekspavocs.supabase.co';
const { SB_SERVICE } = process.env;
if (!SB_SERVICE) { console.log('SB_SERVICE secret алга — алгаслаа.'); process.exit(0); }
const H = { apikey: SB_SERVICE, 'Content-Type': 'application/json', ...(SB_SERVICE.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + SB_SERVICE }) };
const rpc = async (fn, body = {}) => {
  const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: H, body: JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw Object.assign(new Error(`${fn} ${r.status} ${t.slice(0, 300)}`), { status: r.status, body: t });
  return t ? JSON.parse(t) : null;
};

// 1) Түлхүүр (байхгүй бол нэг удаа үүсгэнэ)
let keys;
try { keys = (await rpc('push_get_keys'))[0]; }
catch (x) { if (/push_get_keys|PGRST202|404/.test(x.message)) { console.log('v18.sql хараахан ажиллаагүй — алгаслаа.'); process.exit(0); } throw x; }
if (!keys) {
  const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const j = privateKey.export({ format: 'jwk' }), b = s => Buffer.from(s, 'base64url');
  const pub = Buffer.concat([Buffer.from([4]), b(j.x), b(j.y)]).toString('base64url');
  const stored = await rpc('push_set_keys', { p_pub: pub, p_priv: j.d });
  keys = stored === pub ? { pub, priv: j.d } : (await rpc('push_get_keys'))[0];
  console.log('VAPID түлхүүр үүсгэлээ (нийтийн):', keys.pub.slice(0, 12) + '…');
}
webpush.setVapidDetails('mailto:support@biof.site', keys.pub, keys.priv);

// 2) Дараалал авах (авсан мөрүүд устгагдана)
const rows = await rpc('push_take', { p_limit: 300 });
if (!rows || !rows.length) { console.log('Илгээх мэдэгдэл алга'); process.exit(0); }

const T = {
  mn: { someone: 'Хэн нэгэн', follow: (a, n) => n > 1 ? `${a} болон өөр ${n - 1} хүн таныг дагалаа` : `${a} таныг дагалаа`, like: (a, n) => n > 1 ? `${a} болон өөр ${n - 1} хүн таны хуудсанд ❤ дарлаа` : `${a} таны хуудсанд ❤ дарлаа`, verify: () => 'Баяр хүргэе! Таны хуудас баталгаажлаа ✓', tf: 'Шинэ дагагч', tl: 'Шинэ like', tv: 'Баталгаажлаа', plus: () => 'biof+ идэвхжлээ ✦ Дэмжсэнд баярлалаа!', plus_gift: a => `${a} танд biof+ бэлэглэлээ 🎁`, plus_exp: () => 'biof+ 3 хоногийн дараа дуусна. Сунгах уу?', letter: n => n > 1 ? `Танд ${n} шинэ жилийн захидал ирлээ ✉ Шинэ жилийн шөнө нээгдэнэ.` : 'Танд шинэ жилийн захидал ирлээ ✉ Шинэ жилийн шөнө нээгдэнэ.', ny_open: () => 'Шинэ жил мэнд хүргэе! Захидлууд чинь нээгдлээ ✉', tn: 'Шинэ жилийн захидал' },
  en: { someone: 'Someone', follow: (a, n) => n > 1 ? `${a} and ${n - 1} others followed you` : `${a} followed you`, like: (a, n) => n > 1 ? `${a} and ${n - 1} others liked your page ❤` : `${a} liked your page ❤`, verify: () => 'Congratulations! Your page is verified ✓', tf: 'New follower', tl: 'New like', tv: 'Verified', plus: () => 'biof+ is active ✦ Thank you for your support!', plus_gift: a => `${a} gifted you biof+ 🎁`, plus_exp: () => 'Your biof+ ends in 3 days. Renew?', letter: n => n > 1 ? `You got ${n} New Year letters ✉ They open on New Year's night.` : 'You got a New Year letter ✉ It opens on New Year\'s night.', ny_open: () => 'Happy New Year! Your letters are open ✉', tn: 'New Year letter' },
  ru: { someone: 'Кто-то', follow: (a, n) => n > 1 ? `${a} и ещё ${n - 1} подписались на вас` : `${a} подписался(ась) на вас`, like: (a, n) => n > 1 ? `${a} и ещё ${n - 1} лайкнули вашу страницу ❤` : `${a} лайкнул(а) вашу страницу ❤`, verify: () => 'Поздравляем! Ваша страница подтверждена ✓', tf: 'Новый подписчик', tl: 'Новый лайк', tv: 'Подтверждено', plus: () => 'biof+ активирован ✦ Спасибо за поддержку!', plus_gift: a => `${a} подарил(а) вам biof+ 🎁`, plus_exp: () => 'biof+ закончится через 3 дня. Продлить?', letter: n => n > 1 ? `Вам пришло ${n} новогодних писем ✉ Откроются в новогоднюю ночь.` : 'Вам пришло новогоднее письмо ✉ Откроется в новогоднюю ночь.', ny_open: () => 'С Новым годом! Ваши письма открыты ✉', tn: 'Новогоднее письмо' }
};
const clip = (s, n) => String(s || '').replace(/[\u0000-\u001f]/g, ' ').slice(0, n);
const gone = [], err = []; let sent = 0;
for (const r of rows) {
  for (const s of r.subs || []) {
    const L = T[s.lang] || T.mn, a = clip(r.actor, 40) || L.someone;
    const body = r.kind === 'follow' ? L.follow(a, r.n) : r.kind === 'like' ? L.like(a, r.n) : r.kind === 'plus' ? L.plus() : r.kind === 'plus_gift' ? L.plus_gift(a) : r.kind === 'plus_exp' ? L.plus_exp() : r.kind === 'letter' ? L.letter(r.n) : r.kind === 'ny_open' ? L.ny_open() : L.verify();
    const title = r.kind.startsWith('plus') ? 'biof+' : 'biof · ' + (r.kind === 'letter' || r.kind === 'ny_open' ? L.tn : r.kind === 'follow' ? L.tf : r.kind === 'like' ? L.tl : L.tv);
    const url = r.kind === 'letter' || r.kind === 'ny_open' ? '/letters' : r.kind === 'verify' && r.username ? '/' + r.username : '/settings';
    const payload = JSON.stringify({ t: clip(title, 60), b: clip(body, 180), u: url, tag: 'biof-' + r.kind });
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86400, urgency: 'normal', topic: 'biof' + r.kind });
      sent++;
    } catch (x) {
      if (x.statusCode === 404 || x.statusCode === 410) gone.push(s.id); else { err.push(s.id); console.warn('push алдаа', x.statusCode || '', String(x.body || x.message).slice(0, 160)); }
    }
  }
}
if (gone.length || err.length) await rpc('push_fail', { p_gone: gone, p_err: err });
console.log(`Илгээсэн: ${sent}, хаагдсан төхөөрөмж: ${gone.length}, алдаа: ${err.length}`);
