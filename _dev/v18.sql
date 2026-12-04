-- biof v18.sql (2026-12-04) — PUSH МЭДЭГДЭЛ. v17.sql-ийн дараа ажиллуулна. Дахин ажиллуулж болно (аюулгүй).
-- Хэрэглэгч өөрөө "Мэдэгдэл асаах" дарж, хөтөч зөвшөөрсөн үед л бүртгэгдэнэ (opt-in).
-- Шинэ дагагч, like, баталгаажуулалт хүлээн авсан үед дараалалд орж, GitHub Actions (push.yml) 10 мин тутам илгээнэ.
-- АЖИЛЛУУЛАХ: Supabase → SQL Editor → бүтнээр нь хуулж → Run.

-- 1) Төхөөрөмжийн бүртгэл (endpoint нь push үйлчилгээний хаяг). Клиент шууд хандах эрхгүй, зөвхөн доорх функцээр.
create table if not exists push_subs(
  id bigserial primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  lang text not null default 'mn',
  created_at timestamptz not null default now(),
  fails int not null default 0);
create index if not exists push_subs_user on push_subs(user_id);
alter table push_subs enable row level security;
revoke all on push_subs from anon, authenticated;

-- 2) Илгээх дараалал (нэг хүн нэг төрлөөр нэг удаа — давхар like/unlike-аар спам үүсэхгүй)
create table if not exists push_queue(
  id bigserial primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  kind text not null check (kind in ('follow', 'like', 'verify')),
  actor uuid,
  created_at timestamptz not null default now(),
  unique (user_id, kind, actor));
alter table push_queue enable row level security;
revoke all on push_queue from anon, authenticated;

-- 3) Хэрэглэгчийн сонголт (нууц хүснэгтэд)
alter table profile_private add column if not exists push_prefs jsonb not null default '{"follow":true,"like":true,"verify":true}';

-- 4) Дараалалд нэмэх: зөвхөн мэдэгдэл асаасан, тухайн төрлийг унтраагаагүй хүнд. Нэг хүнд дээд тал нь 100 мөр.
create or replace function biof_push_enq(p_uid uuid, p_kind text, p_actor uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_uid is null or p_uid = p_actor then return; end if;
  if not exists (select 1 from push_subs where user_id = p_uid) then return; end if;
  if coalesce((select (push_prefs->>p_kind)::boolean from profile_private where id = p_uid), true) = false then return; end if;
  if (select count(*) from push_queue where user_id = p_uid) >= 100 then return; end if;
  insert into push_queue(user_id, kind, actor) values (p_uid, p_kind, p_actor) on conflict do nothing;
end $$;
revoke execute on function biof_push_enq(uuid, text, uuid) from public, anon, authenticated;

create or replace function biof_push_follow() returns trigger language plpgsql security definer set search_path = public as $$
begin perform biof_push_enq(new.followee, 'follow', new.follower); return null; end $$;
drop trigger if exists push_on_follow on follows;
create trigger push_on_follow after insert on follows for each row execute function biof_push_follow();

create or replace function biof_push_like() returns trigger language plpgsql security definer set search_path = public as $$
begin perform biof_push_enq(new.profile_id, 'like', new.user_id); return null; end $$;
drop trigger if exists push_on_like on likes;
create trigger push_on_like after insert on likes for each row execute function biof_push_like();

create or replace function biof_push_verify() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'accepted' and old.status is distinct from 'accepted' then perform biof_push_enq(new.user_id, 'verify', null); end if;
  return null;
end $$;
drop trigger if exists push_on_verify on verify_req;
create trigger push_on_verify after update on verify_req for each row execute function biof_push_verify();

-- 5) Клиентийн функцууд
create or replace function push_subscribe(p_endpoint text, p_p256dh text, p_auth text, p_lang text default 'mn') returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return 'auth'; end if;
  if not exists (select 1 from profiles where id = uid and not banned) then return 'denied'; end if;
  if length(coalesce(p_endpoint, '')) > 1000
     or p_endpoint !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com|web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com)/'
  then return 'endpoint'; end if;
  if coalesce(p_p256dh, '') !~ '^[A-Za-z0-9_-]{80,100}={0,2}$' or coalesce(p_auth, '') !~ '^[A-Za-z0-9_-]{16,30}={0,2}$' then return 'keys'; end if;
  if not rl2_ok('psub:' || uid, 20, 3600) then return 'rate'; end if;
  insert into push_subs(user_id, endpoint, p256dh, auth, lang)
  values (uid, p_endpoint, p_p256dh, p_auth, case when p_lang in ('mn', 'en', 'ru') then p_lang else 'mn' end)
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, lang = excluded.lang, fails = 0;
  -- нэг хүнд 5 төхөөрөмж хүртэл (хамгийн хуучныг устгана)
  delete from push_subs where user_id = uid and id not in (select id from push_subs where user_id = uid order by id desc limit 5);
  return 'ok';
end $$;
revoke execute on function push_subscribe(text, text, text, text) from public, anon;
grant execute on function push_subscribe(text, text, text, text) to authenticated;

create or replace function push_unsubscribe(p_endpoint text) returns text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return 'auth'; end if;
  delete from push_subs where endpoint = p_endpoint and user_id = auth.uid();
  if not exists (select 1 from push_subs where user_id = auth.uid()) then delete from push_queue where user_id = auth.uid(); end if;
  return 'ok';
end $$;
revoke execute on function push_unsubscribe(text) from public, anon;
grant execute on function push_unsubscribe(text) to authenticated;

create or replace function push_status() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'subs', (select count(*) from push_subs where user_id = auth.uid()),
    'prefs', coalesce((select push_prefs from profile_private where id = auth.uid()), '{"follow":true,"like":true,"verify":true}'::jsonb))
$$;
revoke execute on function push_status() from public, anon;
grant execute on function push_status() to authenticated;

create or replace function set_push_prefs(p jsonb) returns text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return 'auth'; end if;
  update profile_private set push_prefs = jsonb_build_object(
    'follow', coalesce((p->>'follow')::boolean, true),
    'like',   coalesce((p->>'like')::boolean, true),
    'verify', coalesce((p->>'verify')::boolean, true))
  where id = auth.uid();
  return 'ok';
end $$;
revoke execute on function set_push_prefs(jsonb) from public, anon;
grant execute on function set_push_prefs(jsonb) to authenticated;

-- 6) Илгээгчийн функцууд — ЗӨВХӨН service_role (GitHub Actions). Хэрэглэгч дуудаж чадахгүй.
create or replace function push_take(p_limit int default 300)
returns table(user_id uuid, kind text, n int, actor text, username text, subs jsonb)
language sql volatile security definer set search_path = public as $$
  with taken as (
    delete from push_queue where id in (select id from push_queue order by id limit least(greatest(coalesce(p_limit, 300), 1), 1000))
    returning push_queue.user_id as uid, push_queue.kind as k, push_queue.actor as a, push_queue.id as qid
  ), g as (
    select t.uid, t.k, count(*)::int as cnt, (array_agg(t.a order by t.qid desc))[1] as last_actor from taken t group by t.uid, t.k
  )
  select g.uid, g.k, g.cnt, coalesce(nullif(trim(a.display_name), ''), a.username)::text, p.username::text,
    coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth, 'lang', s.lang)) from push_subs s where s.user_id = g.uid), '[]'::jsonb)
  from g join profiles p on p.id = g.uid left join profiles a on a.id = g.last_actor
$$;
revoke execute on function push_take(int) from public, anon, authenticated;
grant execute on function push_take(int) to service_role;

-- Илгээгээгүй (404/410 = төхөөрөмж мэдэгдэл хаасан) бол устгана; бусад алдаа 5 удаа давтагдвал устгана
create or replace function push_fail(p_gone bigint[], p_err bigint[]) returns void
language sql volatile security definer set search_path = public as $$
  delete from push_subs where id = any(coalesce(p_gone, '{}'));
  update push_subs set fails = fails + 1 where id = any(coalesce(p_err, '{}'));
  delete from push_subs where fails >= 5;
$$;
revoke execute on function push_fail(bigint[], bigint[]) from public, anon, authenticated;
grant execute on function push_fail(bigint[], bigint[]) to service_role;

-- 7) VAPID түлхүүр: GitHub Actions анх ажиллахдаа үүсгээд энд хадгална (нууц түлхүүрийг зөвхөн service_role уншина).
--    Сайт зөвхөн нийтийн түлхүүрийг push_public_key()-ээр авна. Түлхүүр солих шаардлага гарвал: delete from push_keys; delete from push_subs;
create table if not exists push_keys(
  id int primary key default 1 check (id = 1),
  pub text not null,
  priv text not null,
  created_at timestamptz not null default now());
alter table push_keys enable row level security;
revoke all on push_keys from anon, authenticated;

create or replace function push_public_key() returns text
language sql stable security definer set search_path = public as $$ select pub from push_keys where id = 1 $$;
grant execute on function push_public_key() to anon, authenticated;

create or replace function push_get_keys() returns table(pub text, priv text)
language sql stable security definer set search_path = public as $$ select k.pub, k.priv from push_keys k where k.id = 1 $$;
revoke execute on function push_get_keys() from public, anon, authenticated;
grant execute on function push_get_keys() to service_role;

-- Анх удаа л хадгална (давхар ажиллавал эхнийх нь үлдэнэ), хадгалагдсан нийтийн түлхүүрийг буцаана
create or replace function push_set_keys(p_pub text, p_priv text) returns text
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(p_pub, '') !~ '^[A-Za-z0-9_-]{80,90}$' or coalesce(p_priv, '') !~ '^[A-Za-z0-9_-]{40,46}$' then return null; end if;
  insert into push_keys(id, pub, priv) values (1, p_pub, p_priv) on conflict (id) do nothing;
  return (select pub from push_keys where id = 1);
end $$;
revoke execute on function push_set_keys(text, text) from public, anon, authenticated;
grant execute on function push_set_keys(text, text) to service_role;

select 'v18 ok' as status;
