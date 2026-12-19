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
// 4) RLS шалгалт: нэвтрээгүй хүн (anon key) хувийн хүснэгтүүдийг REST-ээр уншиж/бичиж чадах ёсгүй.
//    Зөвхөн уншиж оролдоно, мөрийн агуулгыг ХЭЗЭЭ Ч хэвлэхгүй (тоо л хэвлэнэ). Бичих тест нь хүчингүй өгөгдлөөр, амжилтгүй болох ёстой.
if (SB_ANON) {
  const A = { apikey: SB_ANON, Authorization: 'Bearer ' + SB_ANON, 'Content-Type': 'application/json', Prefer: 'count=exact' };
  let bad = 0;
  const priv = ['profile_private', 'appeals', 'login_codes', 'login_fails', 'ny_letters', 'push_subs', 'push_keys', 'push_queue', 'verify_req', 'flags', 'reports', 'mod_log', 'admin_log', 'plus_orders', 'invites'];
  for (const t of priv) {
    const r = await fetch(`${SB}/rest/v1/${t}?select=*&limit=1`, { headers: A });
    const body = await r.text();
    let n = null; try { n = JSON.parse(body).length; } catch { /* */ }
    const total = (r.headers.get('content-range') || '').split('/')[1];
    const leak = r.ok && (n > 0 || (total && total !== '0' && total !== '*'));
    if (leak) bad++;
    say('RLS anon ' + t, r.status === 404 ? 'хүснэгт байхгүй' : leak ? `⚠ НЭЭЛТТЭЙ (${total || n} мөр харагдана)` : r.ok ? 'OK (0 мөр)' : `OK (хаалттай ${r.status})`);
  }
  // profiles нь нийтийн, гэхдээ имэйл зэрэг хувийн багана байх ёсгүй
  {
    const r = await fetch(`${SB}/rest/v1/profiles?select=*&limit=1`, { headers: A });
    const j = r.ok ? await r.json().catch(() => []) : [];
    const keys = j[0] ? Object.keys(j[0]) : [];
    const sens = keys.filter(k => /mail|phone|ip|secret|token|ban_reason|password/i.test(k));
    if (sens.length) bad++;
    say('profiles (нийтийн) баганууд', sens.length ? '⚠ хувийн багана: ' + sens.join(', ') : `OK (${keys.length} багана)`);
  }
  // Бичих оролдлого (anon): бүгд татгалзагдах ёстой
  for (const [t, row] of [['ny_letters', { body: 'rls-test' }], ['profile_private', { id: '00000000-0000-0000-0000-000000000000' }], ['login_codes', { email: 'rls@test.invalid', code_hash: 'x' }]]) {
    const r = await fetch(`${SB}/rest/v1/${t}`, { method: 'POST', headers: { ...A, Prefer: 'return=minimal' }, body: JSON.stringify(row) });
    if (r.ok) bad++;
    say('RLS anon insert ' + t, r.ok ? '⚠ БИЧИЖ ЧАДЛАА' : `OK (татгалзсан ${r.status})`);
  }
  // Нэвтрээгүй үед хамгаалагдсан RPC-үүд юу ч өгөх ёсгүй
  for (const [fn, body] of [['ny_inbox', {}], ['ny_sent', {}], ['ny_reports', {}], ['admin_usage', {}], ['push_take', { p_limit: 1 }], ['login_code_new', { p_email: 'x@x.xx', p_hash: 'x', p_purpose: 'login', p_user: null, p_ip: null }]]) {
    const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: A, body: JSON.stringify(body) });
    const t = await r.text();
    let empty = false; try { const j = JSON.parse(t); empty = j == null || (Array.isArray(j) && !j.length) || ['auth', 'denied'].includes(j); } catch { /* */ }
    const leak = r.ok && !empty;
    if (leak) bad++;
    say('RPC anon ' + fn, r.status === 404 ? 'байхгүй' : leak ? '⚠ ӨГӨГДӨЛ БУЦААЛАА' : r.ok ? 'OK (хоосон)' : `OK (хаалттай ${r.status})`);
  }
  say('RLS ДҮН', bad ? `⚠ ${bad} асуудал олдлоо` : 'OK — хувийн өгөгдөл нэвтрээгүй хүнд хаалттай');
  if (bad) process.exitCode = 1;
}
