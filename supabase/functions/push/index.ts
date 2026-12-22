// biof: push мэдэгдэл илгээгч (Supabase Edge Function, нэр: "push").
// push_queue-д мөр нэмэгдэх бүрд v20.sql-ийн триггер (pg_net) энэ функцийг дуудна → мэдэгдэл хэдэн секундэд хүрнэ.
// SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY нь Supabase-д автоматаар байдаг (нэмж тохируулах хэрэггүй).
// Дуудсан хүн юу ч өөрчилж чадахгүй: зөвхөн хүлээгдэж буй мэдэгдлийг илгээнэ.
import webpush from "npm:web-push@3.6.7";
import { generateKeyPairSync } from "node:crypto";

const SB = Deno.env.get("SUPABASE_URL")!;
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const H = { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" };

async function rpc(fn: string, body: unknown = {}) {
  const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: "POST", headers: H, body: JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${fn} ${r.status} ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}

type Sub = { id: number; endpoint: string; p256dh: string; auth: string; lang: string };
type Row = { user_id: string; kind: string; n: number; actor: string | null; username: string | null; subs: Sub[] };

const T: Record<string, any> = {
  mn: { someone: "Хэн нэгэн", follow: (a: string, n: number) => n > 1 ? `${a} болон өөр ${n - 1} хүн таныг дагалаа` : `${a} таныг дагалаа`, like: (a: string, n: number) => n > 1 ? `${a} болон өөр ${n - 1} хүн таны хуудсанд ❤ дарлаа` : `${a} таны хуудсанд ❤ дарлаа`, verify: () => "Баяр хүргэе! Таны хуудас баталгаажлаа ✓", tf: "Шинэ дагагч", tl: "Шинэ like", tv: "Баталгаажлаа", plus: () => "biof+ идэвхжлээ ✦ Дэмжсэнд баярлалаа!", plus_gift: (a: string) => `${a} танд biof+ бэлэглэлээ 🎁`, plus_exp: () => "biof+ 3 хоногийн дараа дуусна. Сунгах уу?", letter: (n: number) => n > 1 ? `Танд ${n} шинэ жилийн захидал ирлээ ✉ Шинэ жилийн шөнө нээгдэнэ.` : "Танд шинэ жилийн захидал ирлээ ✉ Шинэ жилийн шөнө нээгдэнэ.", ny_open: () => "Шинэ жил мэнд хүргэе! Захидлууд чинь нээгдлээ ✉", tn: "Шинэ жилийн захидал" },
  en: { someone: "Someone", follow: (a: string, n: number) => n > 1 ? `${a} and ${n - 1} others followed you` : `${a} followed you`, like: (a: string, n: number) => n > 1 ? `${a} and ${n - 1} others liked your page ❤` : `${a} liked your page ❤`, verify: () => "Congratulations! Your page is verified ✓", tf: "New follower", tl: "New like", tv: "Verified", plus: () => "biof+ is active ✦ Thank you for your support!", plus_gift: (a: string) => `${a} gifted you biof+ 🎁`, plus_exp: () => "Your biof+ ends in 3 days. Renew?", letter: (n: number) => n > 1 ? `You got ${n} New Year letters ✉ They open on New Year's night.` : "You got a New Year letter ✉ It opens on New Year's night.", ny_open: () => "Happy New Year! Your letters are open ✉", tn: "New Year letter" },
  ru: { someone: "Кто-то", follow: (a: string, n: number) => n > 1 ? `${a} и ещё ${n - 1} подписались на вас` : `${a} подписался(ась) на вас`, like: (a: string, n: number) => n > 1 ? `${a} и ещё ${n - 1} лайкнули вашу страницу ❤` : `${a} лайкнул(а) вашу страницу ❤`, verify: () => "Поздравляем! Ваша страница подтверждена ✓", tf: "Новый подписчик", tl: "Новый лайк", tv: "Подтверждено", plus: () => "biof+ активирован ✦ Спасибо за поддержку!", plus_gift: (a: string) => `${a} подарил(а) вам biof+ 🎁`, plus_exp: () => "biof+ закончится через 3 дня. Продлить?", letter: (n: number) => n > 1 ? `Вам пришло ${n} новогодних писем ✉ Откроются в новогоднюю ночь.` : "Вам пришло новогоднее письмо ✉ Откроется в новогоднюю ночь.", ny_open: () => "С Новым годом! Ваши письма открыты ✉", tn: "Новогоднее письмо" },
};
const KINDS = ["follow", "like", "verify", "plus", "plus_gift", "plus_exp", "letter", "ny_open"];
const clip = (s: unknown, n: number) => String(s ?? "").replace(/[\u0000-\u001f]/g, " ").slice(0, n);

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("POST only", { status: 405 });
  try {
    let keys = (await rpc("push_get_keys"))?.[0];
    if (!keys) {
      const { privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
      const j: any = privateKey.export({ format: "jwk" });
      const b = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
      const raw = new Uint8Array([4, ...b(j.x), ...b(j.y)]);
      const pub = btoa(String.fromCharCode(...raw)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      const stored = await rpc("push_set_keys", { p_pub: pub, p_priv: j.d });
      keys = stored === pub ? { pub, priv: j.d } : (await rpc("push_get_keys"))[0];
    }
    webpush.setVapidDetails("mailto:support@biof.site", keys.pub, keys.priv);
    const rows: Row[] = (await rpc("push_take", { p_limit: 300 })) || [];
    const gone: number[] = [], err: number[] = [];
    let sent = 0;
    for (const r of rows) {
      if (!KINDS.includes(r.kind)) continue; // танихгүй төрлийг буруу текстээр илгээхгүй
      const ny = r.kind === "letter" || r.kind === "ny_open";
      for (const s of r.subs || []) {
        const L = T[s.lang] || T.mn, a = clip(r.actor, 40) || L.someone;
        const body = r.kind === "follow" ? L.follow(a, r.n) : r.kind === "like" ? L.like(a, r.n) : r.kind === "plus" ? L.plus() : r.kind === "plus_gift" ? L.plus_gift(a) : r.kind === "plus_exp" ? L.plus_exp() : r.kind === "letter" ? L.letter(r.n) : r.kind === "ny_open" ? L.ny_open() : L.verify();
        const title = r.kind.startsWith("plus") ? "biof+" : "biof · " + (ny ? L.tn : r.kind === "follow" ? L.tf : r.kind === "like" ? L.tl : L.tv);
        const url = ny ? "/letters" : r.kind === "verify" && r.username ? "/" + r.username : "/settings";
        try {
          await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
            JSON.stringify({ t: clip(title, 60), b: clip(body, 180), u: url, tag: "biof-" + r.kind }),
            { TTL: 86400, urgency: "normal", topic: "biof" + r.kind });
          sent++;
        } catch (x: any) {
          if (x?.statusCode === 404 || x?.statusCode === 410) gone.push(s.id); else err.push(s.id);
        }
      }
    }
    if (gone.length || err.length) await rpc("push_fail", { p_gone: gone, p_err: err });
    return new Response(JSON.stringify({ sent, gone: gone.length, err: err.length }), { headers: { "Content-Type": "application/json" } });
  } catch (x) {
    console.error(x);
    return new Response(JSON.stringify({ error: String((x as Error).message || x).slice(0, 200) }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
});
