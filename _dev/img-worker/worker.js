// biof: зураг/файл хадгалах Cloudflare Worker + R2 (img.biof.site). Үнэгүй: 10GB хадгалах, татахад (egress) төлбөргүй.
// Тохиргоо: _dev/img-worker/README.md. Нууц түлхүүр хэрэггүй — Supabase-ийн нэвтрэх токеноор хэрэглэгчийг шалгана.
//   GET  /health                 → "ok"
//   GET  /media/<uid>/<name>     → файл (нийтэд нээлттэй, 1 жил кэш)
//   PUT  /media/<uid>/<name>     → хуулах (зөвхөн эзэмшигч)
//   GET  /list/<uid>             → [{name,size}] (эзэмшигч эсвэл админ)
//   POST /delete {paths:[...]}   → устгах (эзэмшигч эсвэл админ)
const SB = 'https://zyrpzoqdoorekspavocs.supabase.co';
const ORIGINS = ['https://biof.site', 'https://www.biof.site'];
const UID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const NAME = /^(r_(avatar|bg|video|music|cursor)|lr_[a-z0-9]{8}|vr_[a-z0-9]{8})\.(webp|jpg|png|gif|webm|mp4|mov|mp3|ogg|m4a|aac|wav)$/;
const TYPES = ['image/webp', 'image/jpeg', 'image/png', 'image/gif', 'video/webm', 'video/mp4', 'video/quicktime', 'audio/mpeg', 'audio/mp3', 'audio/ogg', 'audio/webm', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/wav', 'audio/x-wav'];
const MAXF = 15 * 1024 * 1024, MAXU = 80 * 1024 * 1024, MAXN = 80; // нэг файл 15MB, нэг хэрэглэгч 80MB / 80 файл

const cors = req => {
  const o = req.headers.get('origin') || '';
  const ok = ORIGINS.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
  return { ...(ok ? { 'Access-Control-Allow-Origin': o } : {}), Vary: 'Origin', 'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS', 'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Max-Age': '86400' };
};
const json = (req, b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors(req), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

// Supabase токеноор хэрэглэгчийг танина (id, role, banned)
async function who(req, env) {
  const a = req.headers.get('authorization') || '';
  if (!/^Bearer\s+\S{20,}/.test(a)) return null;
  const h = { apikey: env.SUPABASE_ANON, Authorization: a };
  const r = await fetch(SB + '/auth/v1/user', { headers: h });
  if (!r.ok) return null;
  const u = await r.json();
  if (!u || !UID.test(u.id || '')) return null;
  const p = await fetch(`${SB}/rest/v1/profiles?id=eq.${u.id}&select=role,banned`, { headers: h }).then(x => x.ok ? x.json() : []).catch(() => []);
  return { id: u.id, admin: p[0] && p[0].role === 'admin', banned: !!(p[0] && p[0].banned) };
}
async function listAll(env, uid) {
  const out = []; let cursor;
  do { const l = await env.BUCKET.list({ prefix: uid + '/', cursor, limit: 1000 }); l.objects.forEach(o => out.push({ name: o.key.slice(uid.length + 1), size: o.size })); cursor = l.truncated ? l.cursor : null; } while (cursor);
  return out;
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), p = url.pathname;
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    if (p === '/health') return new Response('ok', { headers: { ...cors(req), 'Cache-Control': 'no-store' } });
    const m = /^\/media\/([^/]+)\/([^/]+)$/.exec(p);
    if (m && (req.method === 'GET' || req.method === 'HEAD')) {
      const [, uid, name] = m;
      if (!UID.test(uid) || !NAME.test(name)) return new Response('not found', { status: 404 });
      const cache = caches.default, ck = new Request(url.origin + p);
      let res = await cache.match(ck);
      if (!res) {
        const o = await env.BUCKET.get(uid + '/' + name);
        if (!o) return new Response('not found', { status: 404, headers: { 'Cache-Control': 'public, max-age=60' } });
        res = new Response(o.body, { headers: {
          'Content-Type': o.httpMetadata && o.httpMetadata.contentType || 'application/octet-stream',
          'Cache-Control': 'public, max-age=31536000, immutable', 'ETag': o.httpEtag,
          'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox", 'Access-Control-Allow-Origin': '*', 'Cross-Origin-Resource-Policy': 'cross-origin' } });
        ctx.waitUntil(cache.put(ck, res.clone()));
      }
      return res;
    }
    // Доорх бүх үйлдэлд нэвтэрсэн байх шаардлагатай
    const me = await who(req, env);
    if (!me) return json(req, { error: 'auth' }, 401);
    if (m && req.method === 'PUT') {
      const [, uid, name] = m, ct = (req.headers.get('content-type') || '').split(';')[0].trim();
      if (uid !== me.id || me.banned) return json(req, { error: 'denied' }, 403);
      if (!NAME.test(name) || !TYPES.includes(ct)) return json(req, { error: 'type' }, 400);
      const len = +req.headers.get('content-length') || 0;
      if (len > MAXF) return json(req, { error: 'size' }, 413);
      const body = await req.arrayBuffer();
      if (!body.byteLength || body.byteLength > MAXF) return json(req, { error: 'size' }, 413);
      const all = (await listAll(env, uid)).filter(f => f.name !== name);
      if (all.length >= MAXN || all.reduce((a, f) => a + f.size, 0) + body.byteLength > MAXU) return json(req, { error: 'quota' }, 413);
      await env.BUCKET.put(uid + '/' + name, body, { httpMetadata: { contentType: ct, cacheControl: 'public, max-age=31536000, immutable' } });
      ctx.waitUntil(caches.default.delete(new Request(url.origin + p)));
      return json(req, { ok: true });
    }
    const l = /^\/list\/([^/]+)$/.exec(p);
    if (l && req.method === 'GET') {
      if (!UID.test(l[1]) || (l[1] !== me.id && !me.admin)) return json(req, { error: 'denied' }, 403);
      return json(req, await listAll(env, l[1]));
    }
    if (p === '/delete' && req.method === 'POST') {
      let b; try { b = await req.json(); } catch { return json(req, { error: 'json' }, 400); }
      const paths = (Array.isArray(b && b.paths) ? b.paths : []).slice(0, 200).map(String);
      const ok = paths.filter(x => { const [u, n, z] = x.split('/'); return !z && UID.test(u) && NAME.test(n || '') && (u === me.id || me.admin); });
      if (ok.length) { await env.BUCKET.delete(ok); ctx.waitUntil(Promise.all(ok.map(k => caches.default.delete(new Request(url.origin + '/media/' + k))))); }
      return json(req, { ok: true, deleted: ok.length });
    }
    return json(req, { error: 'not found' }, 404);
  }
};
