-- biof v26: 4 оронтой нэвтрэх кодын хамгаалалтыг чангатгах (brute-force, spam, Resend квот)
-- Supabase → SQL Editor дээр бүтнээр нь ажиллуулна. Дахин ажиллуулахад аюулгүй (idempotent).
--
-- Өмнө нь: нэг кодонд 5 оролдлого, өдөрт 15 буруу → нэг имэйлийг жилээр дайрвал таах магадлал өндөр байсан.
-- Одоо:
--   * нэг кодонд 3 оролдлого
--   * имэйл бүрт: 1 цагт 6, 24 цагт 10, 7 хоногт 25 буруу → тус тус 1 цаг / 24 цаг / 7 хоног түгжинэ
--     (жилд дээд тал нь ~1300 таалт = 10000-аас ~13%, гэхдээ эзэн нь олон зуун код имэйлээр авч анзаарна)
--   * IP бүрт (hash): 1 цагт 15, 24 цагт 40 буруу → түгжинэ (олон имэйлийг зэрэг дайрахаас хамгаална)
--   * код илгээх: имэйлд 1/мин, 5/цаг, 10/өдөр; IP-д 12/цаг, 30/өдөр
--   * нийт сайтад өдөрт 80 код (Resend үнэгүй эрх өдөрт 100 имэйл) → хэтэрвэл 'busy'
-- Түгжигдсэн ч хэрэглэгч Discord-оор нэвтэрч болно.

create table if not exists login_fails(
  id bigint generated always as identity primary key,
  email text not null,
  ip_hash text,
  at timestamptz not null default now()
);
create index if not exists login_fails_email on login_fails(email, at desc);
create index if not exists login_fails_ip on login_fails(ip_hash, at desc);
alter table login_fails enable row level security;
revoke all on login_fails from anon, authenticated;

-- Түгжээ шалгах: null бол түгжээгүй
create or replace function login_lock(p_email text, p_ip text) returns text
language sql stable security definer set search_path = public as $$
  select case
    when (select count(*) from login_fails where email = p_email and at > now() - interval '1 hour') >= 6 then 'locked1h'
    when (select count(*) from login_fails where email = p_email and at > now() - interval '1 day') >= 10 then 'locked'
    when (select count(*) from login_fails where email = p_email and at > now() - interval '7 days') >= 25 then 'locked7d'
    when p_ip is not null and (select count(*) from login_fails where ip_hash = p_ip and at > now() - interval '1 hour') >= 15 then 'iplock'
    when p_ip is not null and (select count(*) from login_fails where ip_hash = p_ip and at > now() - interval '1 day') >= 40 then 'iplock'
    else null end
$$;
revoke execute on function login_lock(text, text) from public, anon, authenticated;

create or replace function login_code_new(p_email text, p_hash text, p_purpose text, p_user uuid, p_ip text) returns text
language plpgsql security definer set search_path = public as $$
declare em text := lower(trim(p_email)); n1 int; nh int; nd int; ni int; nid int; lk text;
begin
  if em !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' or length(em) > 120 then return 'email'; end if;
  if p_purpose not in ('login', 'change') then return 'purpose'; end if;
  if p_hash is null or length(p_hash) < 32 then return 'bad'; end if;
  if p_purpose = 'login' and not coalesce((select email_open from site where id = 1), true)
     and not exists (select 1 from auth.users where lower(email) = em) then return 'email_closed'; end if;
  if p_purpose = 'change' and exists (select 1 from auth.users where lower(email) = em) then return 'taken'; end if;
  lk := login_lock(em, p_ip);
  if lk is not null then return lk; end if;
  select count(*) filter (where created_at > now() - interval '60 seconds'),
         count(*) filter (where created_at > now() - interval '1 hour'),
         count(*)
    into n1, nh, nd from login_codes where email = em and created_at > now() - interval '1 day';
  if n1 >= 1 then return 'wait'; end if;
  if nh >= 5 or nd >= 10 then return 'rate'; end if;
  if p_ip is not null then
    select count(*) filter (where created_at > now() - interval '1 hour'), count(*)
      into ni, nid from login_codes where ip_hash = p_ip and created_at > now() - interval '1 day';
    if ni >= 12 or nid >= 30 then return 'rate'; end if;
  end if;
  if (select count(*) from login_codes where created_at > now() - interval '1 day') >= 80 then return 'busy'; end if;
  update login_codes set used = true where email = em and purpose = p_purpose and not used;
  insert into login_codes(email, code_hash, purpose, user_id, ip_hash) values (em, p_hash, p_purpose, p_user, p_ip);
  return 'ok';
end $$;

-- Шинэ хувилбар: IP-тэй. Буруу бүрийг login_fails-д бичнэ.
create or replace function login_code_check(p_email text, p_hash text, p_purpose text, p_user uuid, p_ip text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare em text := lower(trim(p_email)); r login_codes; lk text;
begin
  lk := login_lock(em, p_ip);
  if lk is not null then return jsonb_build_object('r', lk); end if;
  select * into r from login_codes where email = em and purpose = p_purpose and not used and expires_at > now()
    and (p_purpose <> 'change' or user_id = p_user) order by id desc limit 1 for update;
  if not found then
    insert into login_fails(email, ip_hash) values (em, p_ip);
    return jsonb_build_object('r', 'expired');
  end if;
  if r.attempts >= 3 then update login_codes set used = true where id = r.id; return jsonb_build_object('r', 'expired'); end if;
  if r.code_hash is distinct from p_hash then
    update login_codes set attempts = attempts + 1, used = (attempts + 1 >= 3) where id = r.id;
    insert into login_fails(email, ip_hash) values (em, p_ip);
    return jsonb_build_object('r', 'bad', 'left', greatest(0, 2 - r.attempts));
  end if;
  update login_codes set used = true where id = r.id;
  return jsonb_build_object('r', 'ok', 'uid', (select id from auth.users where lower(email) = em limit 1));
end $$;

-- Хуучин (4 параметртэй) хувилбар: функцийг шинэчлэхээс өмнө ч ажилласаар байх
create or replace function login_code_check(p_email text, p_hash text, p_purpose text, p_user uuid) returns jsonb
language sql security definer set search_path = public as $$
  select login_code_check(p_email, p_hash, p_purpose, p_user, null::text)
$$;

revoke execute on function login_code_new(text, text, text, uuid, text) from public, anon, authenticated;
revoke execute on function login_code_check(text, text, text, uuid, text) from public, anon, authenticated;
revoke execute on function login_code_check(text, text, text, uuid) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant select, insert, update, delete on login_fails to service_role;
    grant execute on function login_lock(text, text) to service_role;
    grant execute on function login_code_new(text, text, text, uuid, text) to service_role;
    grant execute on function login_code_check(text, text, text, uuid, text) to service_role;
    grant execute on function login_code_check(text, text, text, uuid) to service_role;
  end if;
end $$;

-- Цэвэрлэгээ: 1 өдрөөс хуучин код, 7 хоногоос хуучин буруу оролдлого
create or replace function biof_login_codes_clean() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  delete from login_codes where created_at < now() - interval '1 day';
  get diagnostics n = row_count;
  delete from login_fails where at < now() - interval '7 days';
  if to_regclass('public.plus_orders') is not null then
    execute 'delete from plus_orders where created_at < now() - interval ''1 year''';
  end if;
  return n;
end $$;
revoke execute on function biof_login_codes_clean() from public, anon, authenticated;

-- Алдартай хүмүүсийн нэрийг хуурамч хуудаснаас хамгаалах (одоо байгаа хэрэглэгчид нөлөөлөхгүй; админ "Нэр нөөцлөх"-өөр нэмж/чөлөөлнө)
insert into reserved(username) values
  ('juicewrld'), ('juice_wrld'), ('xxxtentacion'), ('lilpeep'), ('drake'), ('eminem'), ('kanyewest'), ('travisscott'),
  ('postmalone'), ('theweeknd'), ('taylorswift'), ('billieeilish'), ('arianagrande'), ('justinbieber'), ('selenagomez'),
  ('rihanna'), ('beyonce'), ('ladygaga'), ('badbunny'), ('snoopdogg'), ('kendricklamar'), ('playboicarti'), ('tupac'),
  ('michaeljackson'), ('cristiano'), ('cristianoronaldo'), ('leomessi'), ('messi'), ('neymar'), ('elonmusk'), ('mrbeast'),
  ('pewdiepie'), ('blackpink'), ('bts'), ('bts_official'), ('jungkook'), ('thehu'), ('the_hu'), ('kimkardashian'),
  ('kyliejenner'), ('therock'), ('barackobama'), ('donaldtrump'), ('ishowspeed'), ('kaicenat'), ('xqc'), ('ninja'), ('shroud')
on conflict do nothing;

select 'v26 ok' as status, (select count(*) from login_fails) as login_fails;
