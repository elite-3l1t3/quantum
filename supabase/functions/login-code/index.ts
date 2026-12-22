// biof: 4 оронтой нэвтрэх код (Supabase Edge Function, нэр: "login-code").
// Supabase-ийн өөрийн код 6+ оронтой тул бид өөрсдөө 4 оронтой санамсаргүй код үүсгэж, гоё имэйлээр (Resend) илгээнэ.
// Код зөв бол Supabase-ийн admin API-аар нэг удаагийн нэвтрэх токен (magiclink hashed_token) үүсгэж апп руу буцаана.
//
// Тохиргоо (Supabase → Edge Functions → Secrets):
//   RESEND_KEY  — Resend API түлхүүр (имэйл илгээх). SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY нь автоматаар байдаг.
// SQL: _dev/v23.sql (login_codes хүснэгт, login_code_new / login_code_check / biof_email_owner функцууд).
//
// Үйлдлүүд (POST JSON):
//   {act:"send",   email, purpose:"login"|"change", lang}  → {ok:true} | {ok:false, error}
//   {act:"verify", email, code, purpose}                    → {ok:true, token_hash, type} (login) | {ok:true} (change) | {ok:false, error, left?}
//   {act:"sync"}  (нэвтэрсэн) — Discord дээрх имэйл өөрчлөгдсөн бол biof бүртгэлийн имэйлийг шинэчилнэ → {ok:true, changed}
// Аюулгүй байдал (_dev/v26.sql): код өөрөө хадгалагдахгүй (HMAC hash), 10 минут хүчинтэй, нэг кодонд 3 оролдлого.
// Имэйлд 1 цагт 6 / өдөрт 10 / 7 хоногт 25 буруу → түгжинэ. IP-д 1 цагт 15 / өдөрт 40 буруу → түгжинэ.
// Код илгээх: имэйлд 1/мин, 5/цаг, 10/өдөр; IP-д 12/цаг, 30/өдөр; сайтад нийт 80/өдөр (Resend квот).
// Буруу код бүрт хариуг 0.6–1 сек удаашруулна (brute-force-ийг удаашруулна).

const SB = Deno.env.get("SUPABASE_URL")!;
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND = Deno.env.get("RESEND_KEY") || "";
const FROM = Deno.env.get("MAIL_FROM") || "biof <login@biof.site>";
const REPLY = "support@biof.site"; // хүн хариу бичвэл тусламжийн хаяг руу очно
const H = { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" };
const ORIGINS = ["https://biof.site", "https://www.biof.site"];
const EMRX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cors(req: Request): Record<string, string> {
  const o = req.headers.get("origin") || "";
  const ok = ORIGINS.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
  return {
    ...(ok ? { "Access-Control-Allow-Origin": o } : {}),
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
  };
}
const out = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "no-store" } });

async function rpc(fn: string, body: unknown) {
  const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: "POST", headers: H, body: JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${fn} ${r.status} ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}
async function admin(path: string, method: string, body?: unknown) {
  const r = await fetch(`${SB}/auth/v1/admin/${path}`, { method, headers: H, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  let j: any = null;
  try { j = t ? JSON.parse(t) : null; } catch { /* */ }
  return { ok: r.ok, status: r.status, j };
}
async function authUser(req: Request) {
  const a = req.headers.get("authorization") || "";
  if (!/^Bearer\s+\S+/.test(a)) return null;
  const r = await fetch(`${SB}/auth/v1/user`, { headers: { apikey: KEY, Authorization: a } });
  if (!r.ok) return null;
  const u = await r.json();
  return u && u.id ? u : null;
}

const enc = new TextEncoder();
let hk: CryptoKey | null = null;
async function hmac(s: string) {
  hk ??= await crypto.subtle.importKey("raw", enc.encode("biof-login-code:" + KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const b = new Uint8Array(await crypto.subtle.sign("HMAC", hk, enc.encode(s)));
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
}
// Бүрэн санамсаргүй 4 оронтой код (тэнцүү магадлалтай; 1111, 1234 гэх мэт хэт амархныг алгасна)
function newCode() {
  for (;;) {
    const a = new Uint16Array(1);
    crypto.getRandomValues(a);
    if (a[0] >= 60000) continue;
    const c = String(a[0] % 10000).padStart(4, "0");
    if (/^(\d)\1{3}$/.test(c) || "0123456789".includes(c) || "9876543210".includes(c)) continue;
    return c;
  }
}

const TX: Record<string, Record<string, string>> = {
  mn: {
    subj: "biof код: {c}", hi: "Таны нэвтрэх код", chg: "Имэйл солих код", lead: "Доорх кодыг biof дээр оруулна уу.",
    exp: "Код 10 минут хүчинтэй бөгөөд зөвхөн нэг удаа ашиглагдана.", warn: "Хэрэв та хүсээгүй бол энэ имэйлийг үл тоомсорлоорой — таны бүртгэл аюулгүй.",
    never: "biof-ийн ажилтан танаас энэ кодыг хэзээ ч асуухгүй. Хэнд ч бүү хэлээрэй.", foot: "biof — Бүх холбоосоо нэг хаяг дээр",
  },
  en: {
    subj: "biof code: {c}", hi: "Your sign-in code", chg: "Email change code", lead: "Enter this code on biof.",
    exp: "The code is valid for 10 minutes and can be used once.", warn: "If you didn't request this, you can ignore this email — your account is safe.",
    never: "biof staff will never ask you for this code. Don't share it with anyone.", foot: "biof — All your links in one place",
  },
  ru: {
    subj: "Код biof: {c}", hi: "Ваш код для входа", chg: "Код для смены email", lead: "Введите этот код на biof.",
    exp: "Код действует 10 минут и только один раз.", warn: "Если вы не запрашивали код, просто проигнорируйте это письмо — ваш аккаунт в безопасности.",
    never: "Сотрудники biof никогда не спрашивают этот код. Никому его не сообщайте.", foot: "biof — Все ваши ссылки в одном месте",
  },
};
function mail(code: string, lang: string, change: boolean) {
  const t = TX[lang] || TX.mn;
  const boxes = [...code].map((d) =>
    `<td style="padding:0 5px"><div style="width:58px;height:70px;line-height:70px;border-radius:16px;background:#1b1a17;border:1px solid #3a3326;color:#f6f0e4;font:800 36px/70px 'Segoe UI',Roboto,Arial,sans-serif;text-align:center">${d}</div></td>`
  ).join("");
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>${t.subj.replace("{c}", code)}</title></head>
<body style="margin:0;padding:0;background:#09090a">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${t.hi}: ${code}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#09090a;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:460px;background:#121214;border:1px solid #26231d;border-radius:24px;overflow:hidden">
<tr><td style="height:4px;background:linear-gradient(90deg,#8a6a2a,#e2b858,#8a6a2a);font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td align="center" style="padding:32px 28px 8px">
<img src="https://biof.site/icon-192.png" width="64" height="64" alt="biof" style="display:block;border:0;border-radius:18px">
<div style="margin-top:18px;color:#f6f0e4;font:800 22px/1.3 'Segoe UI',Roboto,Arial,sans-serif">${change ? t.chg : t.hi}</div>
<div style="margin-top:8px;color:#a8a294;font:400 15px/1.5 'Segoe UI',Roboto,Arial,sans-serif">${t.lead}</div>
</td></tr>
<tr><td align="center" style="padding:22px 16px 6px"><table role="presentation" cellpadding="0" cellspacing="0"><tr>${boxes}</tr></table></td></tr>
<tr><td align="center" style="padding:14px 28px 4px;color:#e2b858;font:600 13px/1.5 'Segoe UI',Roboto,Arial,sans-serif">⏱ ${t.exp}</td></tr>
<tr><td style="padding:18px 28px 6px"><div style="background:#1a1916;border-radius:14px;padding:14px 16px;color:#a8a294;font:400 13px/1.55 'Segoe UI',Roboto,Arial,sans-serif">🔒 ${t.never}<br><br>${t.warn}</div></td></tr>
<tr><td align="center" style="padding:20px 28px 28px;color:#6f6a60;font:400 12px/1.5 'Segoe UI',Roboto,Arial,sans-serif"><a href="https://biof.site" style="color:#e2b858;text-decoration:none;font-weight:700">biof.site</a><br>${t.foot}</td></tr>
</table></td></tr></table></body></html>`;
  const text = `${change ? t.chg : t.hi}: ${code}\n\n${t.exp}\n${t.never}\n${t.warn}\n\nbiof.site`;
  return { subject: t.subj.replace("{c}", code), html, text };
}
async function sendMail(to: string, m: { subject: string; html: string; text: string }) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + RESEND, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, reply_to: REPLY, to: [to], subject: m.subject, html: m.html, text: m.text }),
  });
  if (!r.ok) throw new Error("resend " + r.status + " " + (await r.text()).slice(0, 200));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return out(req, { ok: false, error: "method" }, 405);
  let b: any = {};
  try { b = await req.json(); } catch { return out(req, { ok: false, error: "json" }, 400); }
  const act = String(b.act || "");
  try {
    /* ---- Discord-ын имэйл өөрчлөгдсөн бол biof бүртгэлийн имэйлийг шинэчлэх ---- */
    if (act === "ping") return out(req, { ok: true, mail: !!RESEND });
    if (act === "sync") {
      const u = await authUser(req);
      if (!u) return out(req, { ok: false, error: "auth" });
      const ids: any[] = Array.isArray(u.identities) ? u.identities : [];
      const dc = ids.find((x) => x.provider === "discord");
      const d = dc?.identity_data || (u.app_metadata?.provider === "discord" ? u.user_metadata : null);
      const ne = String(d?.email || "").trim().toLowerCase();
      if (!dc && u.app_metadata?.provider !== "discord") return out(req, { ok: true, changed: false });
      if (!EMRX.test(ne) || ne.length > 120 || d?.email_verified === false) return out(req, { ok: true, changed: false });
      if (ne === String(u.email || "").toLowerCase()) return out(req, { ok: true, changed: false });
      const owner = await rpc("biof_email_owner", { p_email: ne });
      if (owner && owner !== u.id) return out(req, { ok: true, changed: false, error: "taken" });
      const r = await admin(`users/${u.id}`, "PUT", { email: ne, email_confirm: true });
      return out(req, { ok: r.ok, changed: r.ok, ...(r.ok ? {} : { error: "update" }) });
    }

    const email = String(b.email || "").trim().toLowerCase();
    const purpose = b.purpose === "change" ? "change" : "login";
    if (!EMRX.test(email) || email.length > 120) return out(req, { ok: false, error: "email" });
    let uid: string | null = null;
    if (purpose === "change") {
      const u = await authUser(req);
      if (!u) return out(req, { ok: false, error: "auth" });
      if (String(u.email || "").toLowerCase() === email) return out(req, { ok: false, error: "same" });
      uid = u.id;
    }

    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
    const ipH = ip ? (await hmac("ip|" + ip)).slice(0, 24) : null;

    if (act === "send") {
      if (!RESEND) return out(req, { ok: false, error: "nomail" }, 503);
      const code = newCode();
      const r = await rpc("login_code_new", {
        p_email: email, p_hash: await hmac(purpose + "|" + email + "|" + code), p_purpose: purpose, p_user: uid,
        p_ip: ipH,
      });
      if (r !== "ok") return out(req, { ok: false, error: r });
      const lang = ["mn", "en", "ru"].includes(b.lang) ? b.lang : "mn";
      await sendMail(email, mail(code, lang, purpose === "change"));
      return out(req, { ok: true, len: 4 });
    }

    if (act === "verify") {
      const code = String(b.code || "").replace(/\D/g, "");
      if (!/^\d{4}$/.test(code)) return out(req, { ok: false, error: "bad", left: null });
      const ch = { p_email: email, p_hash: await hmac(purpose + "|" + email + "|" + code), p_purpose: purpose, p_user: uid };
      // v26.sql: IP-тэй хувилбар. SQL хараахан ажиллаагүй бол хуучин 4 параметртэй рүү.
      let r: any;
      try { r = await rpc("login_code_check", { ...ch, p_ip: ipH }); } catch { r = await rpc("login_code_check", ch); }
      if (r?.r !== "ok") {
        if (r?.r === "bad" || r?.r === "expired") await new Promise((ok) => setTimeout(ok, 600 + Math.random() * 400));
        return out(req, { ok: false, error: r?.r || "bad", left: r?.left ?? null });
      }
      if (purpose === "change") {
        const u = await admin(`users/${uid}`, "PUT", { email, email_confirm: true });
        return out(req, u.ok ? { ok: true } : { ok: false, error: u.status === 422 ? "taken" : "update" });
      }
      // Нэвтрэх: бүртгэлгүй бол шинээр үүсгэнэ (баталгаажсан имэйлтэй) → нэг удаагийн нэвтрэх токен
      if (!r.uid) {
        const c = await admin("users", "POST", { email, email_confirm: true });
        if (!c.ok && c.status !== 422) {
          const m = JSON.stringify(c.j || "");
          return out(req, { ok: false, error: /email_closed/.test(m) ? "email_closed" : /closed|reg/.test(m) ? "closed" : "create" });
        }
      }
      const g = await admin("generate_link", "POST", { type: "magiclink", email });
      const th = g.j?.hashed_token ?? g.j?.properties?.hashed_token;
      if (!g.ok || !th) return out(req, { ok: false, error: "link" });
      return out(req, { ok: true, token_hash: th, type: g.j?.verification_type ?? g.j?.properties?.verification_type ?? "magiclink" });
    }
    return out(req, { ok: false, error: "act" }, 400);
  } catch (x) {
    console.error(String(x));
    return out(req, { ok: false, error: "server" }, 500);
  }
});
