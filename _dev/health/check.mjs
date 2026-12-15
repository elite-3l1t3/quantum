// biof: эрүүл мэндийн шалгалт (GitHub Actions → health.yml, гараар ажиллуулна).
// Нууц түлхүүрийг ХЭЗЭЭ Ч хэвлэхгүй — зөвхөн төлөв (OK/алдаа) хэвлэнэ.
const SB = 'https://zyrpzoqdoorekspavocs.supabase.co';
const { SB_SERVICE, RESEND_KEY, SB_ANON } = process.env;
const say = (k, v) => console.log(`${k.padEnd(28)} ${v}`);
const cut = s => String(s).replace(/[A-Za-z0-9_-]{30,}/g, '…').slice(0, 220);
// 1) 4 оронтой кодын функц
try {
  const r = await fetch(`${SB}/functions/v1/login-code`, { method: 'POST', headers: { apikey: SB_ANON, Authorization: 'Bearer ' + SB_ANON, 'Content-Type': 'application/json', Origin: 'https://biof.site' }, body: JSON.stringify({ act: 'ping' }) });
  const t = await r.text();
  say('login-code function', `${r.status} ${cut(t)}`);
  if (r.status === 404) say('  →', 'Функц DEPLOY хийгдээгүй (нэр нь яг "login-code" байх ёстой)');
  if (r.status === 401) say('  →', 'Verify JWT асаалттай эсвэл түлхүүр буруу — функцийн тохиргооноос "Verify JWT"-г унтраа');
} catch (e) { say('login-code function', 'ERR ' + cut(e)); }
// 2) Resend түлхүүр (GitHub secret — 7 хоногийн имэйл)
if (RESEND_KEY) {
  const r = await fetch('https://api.resend.com/domains', { headers: { Authorization: 'Bearer ' + RESEND_KEY } });
  const t = await r.text();
  say('GitHub RESEND_KEY', r.ok ? 'OK' : /restricted/.test(t) ? 'OK (зөвхөн илгээх эрхтэй)' : `${r.status} ${cut(t)}`);
} else say('GitHub RESEND_KEY', 'байхгүй');
// 3) v23.sql ажилласан уу
if (SB_SERVICE) {
  const H = { apikey: SB_SERVICE, 'Content-Type': 'application/json', ...(SB_SERVICE.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + SB_SERVICE }) };
  for (const [fn, body] of [['biof_email_owner', { p_email: 'nobody@example.invalid' }], ['biof_is_verified', { p_role: 'user', p_badges: [] }]]) {
    const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: H, body: JSON.stringify(body) });
    say('SQL ' + fn, r.ok ? 'OK' : `${r.status} ${cut(await r.text())}`);
  }
} else say('SB_SERVICE', 'байхгүй');
