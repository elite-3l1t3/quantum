-- biof v23.sql (2026-12-05) — biof+ ХААГДЛАА, ДАВУУ ТАЛ НЬ "БАТАЛГААЖСАН" ТЭМДЭГТ ШИЛЖЛЭЭ, 4 ОРОНТОЙ НЭВТРЭХ КОД.
-- v22.sql-ийн дараа ажиллуулна. Дахин ажиллуулж болно (аюулгүй).
-- 1) biof+ шинэ захиалга авахгүй (plus_order/plus_claim/plus_cancel хаагдана). Хуучин захиалгууд буцаан олголтын
--    бүртгэлд зориулж хадгалагдана (Нягтлан бодох бүртгэлийн хуулийн дагуу), 1 жилийн дараа устгана.
-- 2) 25 холбоос, онцгой хүрээ/нэрний эффект → баталгаажсан (verified) хэрэглэгч эсвэл админд.
-- 3) login_codes: имэйлээр ирэх 4 оронтой код (зөвхөн hash хадгална, 10 минут хүчинтэй, 1 өдрийн дараа устгана).
--    Зөвхөн "login-code" Edge Function (service role) уншиж бичнэ — хэрэглэгчид шууд хандах эрхгүй.
-- АЖИЛЛУУЛАХ: Supabase → SQL Editor → бүтнээр нь хуулж → Run.

-- ---------- 1) biof+ хаах ----------
do $$ begin
  if to_regprocedure('plus_order(text,text)') is not null then
    revoke execute on function plus_order(text, text) from public, anon, authenticated; end if;
  if to_regprocedure('plus_claim(bigint)') is not null then
    revoke execute on function plus_claim(bigint) from public, anon, authenticated; end if;
  if to_regprocedure('plus_cancel(bigint)') is not null then
    revoke execute on function plus_cancel(bigint) from public, anon, authenticated; end if;
  -- төлөгдөөгүй захиалгуудыг хаана (төлсөн/шалгаж буйг админ буцаан олгоно)
  if to_regclass('public.plus_orders') is not null then
    update plus_orders set status = 'expired' where status = 'pending';
  end if;
end $$;
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'biof-plus-remind';
  end if;
end $$;

-- ---------- 2) Профайлын хамгаалалт: баталгаажсан хэрэглэгчид 25 холбоос, онцгой хүрээ/эффект ----------
create or replace function biof_is_verified(p_role text, p_badges text[]) returns boolean
language sql immutable as $$
  select coalesce(p_role, '') = 'admin'
      or exists (select 1 from unnest(coalesce(p_badges, '{}'::text[])) b where lower(b) = 'verified')
$$;

create or replace function biof_profile_guard() returns trigger
language plpgsql set search_path = public as $$
declare ok_cols text[] := array['display_name','bio','avatar_url','bg_url','accent','links','theme','updated_at','edited_at'];
  vf boolean;
begin
  if current_user not in ('anon', 'authenticated') then return new; end if;
  if tg_op = 'INSERT' then raise exception 'denied: profiles are created by the server'; end if;
  if (to_jsonb(new) - ok_cols) is distinct from (to_jsonb(old) - ok_cols) then
    raise exception 'denied: protected columns';
  end if;
  if coalesce(old.banned, false) then raise exception 'banned'; end if;
  vf := biof_is_verified(old.role, old.badges);
  if octet_length(coalesce(new.theme::text, '')) > 16000 then raise exception 'c_len: theme too large'; end if;
  if octet_length(coalesce(new.links::text, '')) > 24000 then raise exception 'c_len: links too large'; end if;
  if jsonb_typeof(new.links) = 'array' and jsonb_array_length(new.links) > (case when vf then 25 else 12 end) then
    raise exception 'c_len: max % links', case when vf then 25 else 12 end;
  end if;
  if new.accent is not null and new.accent !~ '^#[0-9a-fA-F]{6}$' then raise exception 'c_len: accent'; end if;
  if not vf and jsonb_typeof(new.theme) = 'object' then
    if coalesce(new.theme->>'frame', '') in ('fire', 'ice', 'sakura', 'galaxy', 'aurora', 'prism', 'pulse', 'sunset', 'plat', 'orbit')
       and coalesce(new.theme->>'frame', '') is distinct from coalesce(old.theme->>'frame', '') then
      new.theme := new.theme - 'frame';
    end if;
    if coalesce(new.theme->>'fx', '') in ('aurora', 'holo', 'goldfx')
       and coalesce(new.theme->>'fx', '') is distinct from coalesce(old.theme->>'fx', '') then
      new.theme := new.theme - 'fx';
    end if;
  end if;
  if not biof_upd_ok() then raise exception 'rate'; end if;
  if (new.display_name, new.bio, new.avatar_url, new.bg_url, new.accent, new.links, new.theme)
     is distinct from (old.display_name, old.bio, old.avatar_url, old.bg_url, old.accent, old.links, old.theme) then
    new.edited_at := now();
  else
    new.edited_at := old.edited_at;
  end if;
  return new;
end $$;
drop trigger if exists zz_profile_guard on profiles;
create trigger zz_profile_guard before insert or update on profiles for each row execute function biof_profile_guard();

-- ---------- 3) 4 оронтой нэвтрэх код ----------
create table if not exists login_codes(
  id bigint generated always as identity primary key,
  email text not null,
  code_hash text not null,            -- HMAC-SHA256(нууц түлхүүр, имэйл|код) — код өөрөө хадгалагдахгүй
  purpose text not null default 'login' check (purpose in ('login', 'change')),
  user_id uuid,                       -- имэйл солих үед: хэн солиж байгаа
  ip_hash text,                       -- IP-ийн hash (spam хязгаарлалт), IP өөрөө хадгалагдахгүй
  attempts int not null default 0,
  used boolean not null default false,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '10 minutes'
);
create index if not exists login_codes_email on login_codes(email, created_at desc);
create index if not exists login_codes_ip on login_codes(ip_hash, created_at desc);
alter table login_codes enable row level security;
-- бодлого (policy) үүсгэхгүй: anon/authenticated хэн ч уншиж бичиж чадахгүй, зөвхөн service role
revoke all on login_codes from public, anon, authenticated;

-- Зөвхөн Edge Function (service_role) дуудна. Хурдны хязгаар (нэг имэйлд): 60 сек-д 1, цагт 5, өдөрт 10 код;
-- нэг код 5 удаа буруу оруулбал хүчингүй; өдөрт нийт 15 буруу оролдлого → 24 цаг түгжинэ (4 оронтой кодыг таахаас хамгаална).
create or replace function login_code_new(p_email text, p_hash text, p_purpose text, p_user uuid, p_ip text) returns text
language plpgsql security definer set search_path = public as $$
declare em text := lower(trim(p_email)); n1 int; nh int; nd int; bad int; ni int;
begin
  if em !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' or length(em) > 120 then return 'email'; end if;
  if p_purpose not in ('login', 'change') then return 'purpose'; end if;
  if p_purpose = 'login' and not coalesce((select email_open from site where id = 1), true)
     and not exists (select 1 from auth.users where lower(email) = em) then return 'email_closed'; end if;
  if p_purpose = 'change' and exists (select 1 from auth.users where lower(email) = em) then return 'taken'; end if;
  select count(*) filter (where created_at > now() - interval '60 seconds'),
         count(*) filter (where created_at > now() - interval '1 hour'),
         count(*),
         coalesce(sum(attempts), 0)
    into n1, nh, nd, bad from login_codes where email = em and created_at > now() - interval '1 day';
  if bad >= 15 then return 'locked'; end if;
  if n1 >= 1 then return 'wait'; end if;
  if nh >= 5 or nd >= 10 then return 'rate'; end if;
  if p_ip is not null then
    select count(*) into ni from login_codes where ip_hash = p_ip and created_at > now() - interval '1 hour';
    if ni >= 12 then return 'rate'; end if;
  end if;
  update login_codes set used = true where email = em and purpose = p_purpose and not used;
  insert into login_codes(email, code_hash, purpose, user_id, ip_hash) values (em, p_hash, p_purpose, p_user, p_ip);
  return 'ok';
end $$;

create or replace function login_code_check(p_email text, p_hash text, p_purpose text, p_user uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare em text := lower(trim(p_email)); r login_codes; bad int;
begin
  select coalesce(sum(attempts), 0) into bad from login_codes where email = em and created_at > now() - interval '1 day';
  if bad >= 15 then return jsonb_build_object('r', 'locked'); end if;
  select * into r from login_codes where email = em and purpose = p_purpose and not used and expires_at > now()
    and (p_purpose <> 'change' or user_id = p_user) order by id desc limit 1 for update;
  if not found then return jsonb_build_object('r', 'expired'); end if;
  if r.attempts >= 5 then update login_codes set used = true where id = r.id; return jsonb_build_object('r', 'expired'); end if;
  if r.code_hash is distinct from p_hash then
    update login_codes set attempts = attempts + 1 where id = r.id;
    return jsonb_build_object('r', 'bad', 'left', greatest(0, 4 - r.attempts));
  end if;
  update login_codes set used = true where id = r.id;
  return jsonb_build_object('r', 'ok', 'uid', (select id from auth.users where lower(email) = em limit 1));
end $$;

-- Discord-ын имэйл өөрчлөгдсөн бол: тэр имэйлийг өөр хэрэглэгч ашиглаж байгаа эсэх
create or replace function biof_email_owner(p_email text) returns uuid
language sql stable security definer set search_path = public as $$
  select id from auth.users where lower(email) = lower(trim(p_email)) limit 1
$$;

revoke execute on function login_code_new(text, text, text, uuid, text) from public, anon, authenticated;
revoke execute on function login_code_check(text, text, text, uuid) from public, anon, authenticated;
revoke execute on function biof_email_owner(text) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant select, insert, update, delete on login_codes to service_role;
    grant execute on function login_code_new(text, text, text, uuid, text) to service_role;
    grant execute on function login_code_check(text, text, text, uuid) to service_role;
    grant execute on function biof_email_owner(text) to service_role;
  end if;
end $$;

-- Цэвэрлэгээ (цаг тутам): 1 өдрөөс хуучин код, 1 жилээс хуучин biof+ захиалга (буцаан олголтын бүртгэл)
create or replace function biof_login_codes_clean() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  delete from login_codes where created_at < now() - interval '1 day';
  get diagnostics n = row_count;
  if to_regclass('public.plus_orders') is not null then
    execute 'delete from plus_orders where created_at < now() - interval ''1 year''';
  end if;
  return n;
end $$;
revoke execute on function biof_login_codes_clean() from public, anon, authenticated;

do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'biof-login-codes-clean';
    perform cron.schedule('biof-login-codes-clean', '23 * * * *', 'select public.biof_login_codes_clean()');
  end if;
end $$;

select 'v23 ok' as status,
  exists (select 1 from pg_extension where extname = 'pg_cron') as pg_cron_enabled,
  (select count(*) from login_codes) as login_codes;
