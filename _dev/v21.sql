-- biof v21.sql (2026-12-05) — biof+ (урьдчилж төлдөг subscription). v20.sql-ийн дараа ажиллуулна. Дахин ажиллуулж болно (аюулгүй).
-- Багц: 7 хоног 1,500₮ · 14 хоног 2,500₮ · 1 сар (30 хоног) 3,900₮ · 3 сар (90 хоног) 9,900₮ · анх удаа 7 хоног 990₮ (нэг бүртгэлд нэг удаа)
-- Автоматаар мөнгө татахгүй: хэрэглэгч дансаар төлж "Төлсөн" дарна → админ нэг товчоор баталгаажуулна → хугацаа нэмэгдэнэ.
-- Pay-to-win БИШ: тэргүүлэгчид, хайлт, баталгаажуулалтад ямар ч давуу тал өгөхгүй. Зөвхөн гадаад төрх, тав тух.
-- АЖИЛЛУУЛАХ: Supabase → SQL Editor → бүтнээр нь хуулж → Run.

-- ───────────── 1) Профайл: biof+ хугацаа, үүсгэн байгуулагч тэмдэг (зөвхөн сервер өөрчилнө — guard хамгаална) ─────────────
alter table profiles add column if not exists plus_until timestamptz;
alter table profiles add column if not exists plus_founder boolean not null default false;
grant select (plus_until, plus_founder, edited_at) on profiles to anon, authenticated;

-- biof+ идэвхтэй эсэх (3 хоногийн хөнгөлөлттэй хугацаатай)
create or replace function biof_plus_on(p_until timestamptz) returns boolean
language sql stable as $$ select coalesce(p_until > now() - interval '3 days', false) $$;

-- ───────────── 2) Захиалга ─────────────
create table if not exists plus_orders(
  id bigserial primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  gift_to uuid references profiles(id) on delete set null,
  code text not null unique,
  plan text not null check (plan in ('intro', 'd7', 'd14', 'm1', 'm3')),
  days int not null check (days between 1 and 366),
  amount int not null check (amount between 0 and 1000000),
  status text not null default 'pending' check (status in ('pending', 'claimed', 'paid', 'rejected', 'expired')),
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  decided_at timestamptz,
  decided_by uuid,
  note text);
create index if not exists plus_orders_user on plus_orders(user_id, id desc);
create index if not exists plus_orders_status on plus_orders(status, id);
alter table plus_orders enable row level security;
revoke all on plus_orders from anon, authenticated;
drop policy if exists "plus own read" on plus_orders;
create policy "plus own read" on plus_orders for select using (user_id = (select auth.uid()) or gift_to = (select auth.uid()) or (select is_admin()));
grant select on plus_orders to authenticated;

-- Үнийн жагсаалт (нэг газар). Үнэ солих бол энд л солино.
create or replace function biof_plus_plan(p text, out days int, out amount int)
language sql immutable as $$
  select d, a from (values ('intro', 7, 990), ('d7', 7, 1500), ('d14', 14, 2500), ('m1', 30, 3900), ('m3', 90, 9900)) v(k, d, a) where k = p
$$;

-- Захиалга үүсгэх: кодтой, 48 цаг хүчинтэй. Бэлэг бол p_gift = хүлээн авагчийн username.
create or replace function plus_order(p_plan text, p_gift text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); pl record; tgt uuid; c text; i int; o plus_orders;
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if uid is null then return jsonb_build_object('error', 'auth'); end if;
  if not exists (select 1 from profiles where id = uid and not banned and username is not null) then return jsonb_build_object('error', 'denied'); end if;
  select * into pl from biof_plus_plan(p_plan);
  if pl.days is null then return jsonb_build_object('error', 'plan'); end if;
  if p_gift is not null and length(trim(p_gift)) > 0 then
    select id into tgt from profiles where username = lower(trim(both '@ ' from p_gift)) and not banned;
    if tgt is null then return jsonb_build_object('error', 'gift_user'); end if;
    if tgt = uid then tgt := null; end if;
  end if;
  if p_plan = 'intro' and (tgt is not null or exists (select 1 from plus_orders where user_id = uid and (plan = 'intro' and status in ('pending', 'claimed', 'paid') or status = 'paid' and gift_to is null))) then
    return jsonb_build_object('error', 'intro_used');
  end if;
  if not rl2_ok('plus:' || uid, 10, 3600) then return jsonb_build_object('error', 'rate'); end if;
  update plus_orders set status = 'expired' where status = 'pending' and created_at < now() - interval '48 hours';
  if (select count(*) from plus_orders where user_id = uid and status in ('pending', 'claimed')) >= 3 then return jsonb_build_object('error', 'too_many'); end if;
  for i in 1..10 loop
    c := 'BIOF-' || (select string_agg(substr(chars, 1 + floor(random() * length(chars))::int, 1), '') from generate_series(1, 5));
    exit when not exists (select 1 from plus_orders where code = c);
  end loop;
  insert into plus_orders(user_id, gift_to, code, plan, days, amount) values (uid, tgt, c, p_plan, pl.days, pl.amount) returning * into o;
  return jsonb_build_object('id', o.id, 'code', o.code, 'amount', o.amount, 'days', o.days, 'plan', o.plan, 'gift', p_gift is not null and tgt is not null);
end $$;
revoke execute on function plus_order(text, text) from public, anon;
grant execute on function plus_order(text, text) to authenticated;

-- "Би төлсөн" — админд харагдана
create or replace function plus_claim(p_id bigint) returns text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return 'auth'; end if;
  update plus_orders set status = 'claimed', claimed_at = now()
   where id = p_id and user_id = auth.uid() and status = 'pending' and created_at > now() - interval '48 hours';
  if not found then return 'none'; end if;
  return 'ok';
end $$;
revoke execute on function plus_claim(bigint) from public, anon;
grant execute on function plus_claim(bigint) to authenticated;

-- Цуцлах (төлөөгүй захиалга)
create or replace function plus_cancel(p_id bigint) returns text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return 'auth'; end if;
  update plus_orders set status = 'expired' where id = p_id and user_id = auth.uid() and status in ('pending', 'claimed');
  return case when found then 'ok' else 'none' end;
end $$;
revoke execute on function plus_cancel(bigint) from public, anon;
grant execute on function plus_cancel(bigint) to authenticated;

-- Админ: баталгаажуулах / татгалзах. Хугацаа үлдсэн бол түүн дээр нэмэгдэнэ. Эхний 100 төлсөн хүн "Үүсгэн байгуулагч".
create or replace function plus_decide(p_id bigint, p_ok boolean, p_note text default null) returns text
language plpgsql security definer set search_path = public as $$
declare o plus_orders; tgt uuid; founders int;
begin
  if not is_admin() then return 'denied'; end if;
  select * into o from plus_orders where id = p_id for update;
  if not found then return 'none'; end if;
  if o.status not in ('pending', 'claimed') then return 'done'; end if;
  if not coalesce(p_ok, false) then
    update plus_orders set status = 'rejected', decided_at = now(), decided_by = auth.uid(), note = left(p_note, 200) where id = p_id;
    insert into mod_log(actor, act, note) values (auth.uid(), 'plus_reject', o.code);
    return 'ok';
  end if;
  tgt := coalesce(o.gift_to, o.user_id);
  update plus_orders set status = 'paid', decided_at = now(), decided_by = auth.uid(), note = left(p_note, 200) where id = p_id;
  update profiles set plus_until = greatest(coalesce(plus_until, now()), now()) + make_interval(days => o.days) where id = tgt;
  select count(distinct coalesce(gift_to, user_id)) into founders from plus_orders where status = 'paid';
  if founders <= 100 then update profiles set plus_founder = true where id = tgt; end if;
  perform biof_push_enq(tgt, case when o.gift_to is not null then 'plus_gift' else 'plus' end, case when o.gift_to is not null then o.user_id else null end);
  insert into mod_log(actor, act, note) values (auth.uid(), 'plus_ok', o.code || ' ' || o.amount);
  return 'ok';
end $$;
revoke execute on function plus_decide(bigint, boolean, text) from public, anon;
grant execute on function plus_decide(bigint, boolean, text) to authenticated;

-- Админ жагсаалт (хэрэглэгчийн нэртэй)
create or replace function plus_admin_list(p_status text default 'open') returns table(
  id bigint, code text, plan text, days int, amount int, status text, created_at timestamptz, claimed_at timestamptz,
  username text, gift_username text, plus_until timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then return; end if;
  return query
    select o.id, o.code, o.plan, o.days, o.amount, o.status, o.created_at, o.claimed_at, u.username::text, g.username::text, coalesce(g.plus_until, u.plus_until)
    from plus_orders o join profiles u on u.id = o.user_id left join profiles g on g.id = o.gift_to
    where case when p_status = 'open' then o.status in ('pending', 'claimed') and o.created_at > now() - interval '48 hours' else true end
    order by (o.status = 'claimed') desc, o.id desc
    limit 100;
end $$;
revoke execute on function plus_admin_list(text) from public, anon;
grant execute on function plus_admin_list(text) to authenticated;

create or replace function plus_admin_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when is_admin() then jsonb_build_object(
    'active', (select count(*) from profiles where plus_until > now()),
    'founders', (select count(*) from profiles where plus_founder),
    'month_sum', (select coalesce(sum(amount), 0) from plus_orders where status = 'paid' and decided_at > date_trunc('month', now())),
    'open', (select count(*) from plus_orders where status in ('pending', 'claimed') and created_at > now() - interval '48 hours')) end
$$;
revoke execute on function plus_admin_stats() from public, anon;
grant execute on function plus_admin_stats() to authenticated;

-- ───────────── 3) Push мэдэгдлийн шинэ төрлүүд ─────────────
do $$ declare r record; begin
  for r in select conname from pg_constraint where conrelid = 'public.push_queue'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%kind%' loop
    execute format('alter table public.push_queue drop constraint %I', r.conname);
  end loop;
end $$;
alter table push_queue add constraint push_queue_kind_v21 check (kind in ('follow', 'like', 'verify', 'plus', 'plus_gift', 'plus_exp'));

-- 3 хоногийн өмнө сануулах (өдөрт нэг удаа). pg_cron байхгүй бол сайт өөрөө баннер харуулна.
create or replace function biof_plus_remind() returns int
language plpgsql security definer set search_path = public as $$
declare r record; n int := 0;
begin
  for r in select id from profiles where plus_until between now() + interval '2 days' and now() + interval '3 days' loop
    perform biof_push_enq(r.id, 'plus_exp', null); n := n + 1;
  end loop;
  return n;
end $$;
revoke execute on function biof_plus_remind() from public, anon, authenticated;
do $$ begin
  create extension if not exists pg_cron;
  perform cron.unschedule(jobid) from cron.job where jobname = 'biof-plus-remind';
  perform cron.schedule('biof-plus-remind', '7 1 * * *', 'select public.biof_plus_remind()');
exception when others then raise notice 'pg_cron тохируулж чадсангүй: % (Database → Extensions → pg_cron асаагаад дахин ажиллуулна уу)', sqlerrm;
end $$;

-- ───────────── 4) Профайлын хамгаалалт: biof+ хязгаар ─────────────
-- Холбоос: энгийн 12, biof+ 25. biof+ онцгой хүрээ/нэрийн эффектийг biof+ биш бол хадгалахгүй.
do $$ declare r record; begin
  for r in select conname from pg_constraint where conrelid = 'public.profiles'::regclass and contype = 'c'
           and pg_get_constraintdef(oid) ilike '%jsonb_array_length%' and pg_get_constraintdef(oid) ilike '%links%' loop
    execute format('alter table public.profiles drop constraint %I', r.conname);
  end loop;
end $$;
create or replace function biof_profile_guard() returns trigger
language plpgsql set search_path = public as $$
declare ok_cols text[] := array['display_name','bio','avatar_url','bg_url','accent','links','theme','updated_at','edited_at'];
  plus boolean;
begin
  if current_user not in ('anon', 'authenticated') then return new; end if;
  if tg_op = 'INSERT' then raise exception 'denied: profiles are created by the server'; end if;
  if (to_jsonb(new) - ok_cols) is distinct from (to_jsonb(old) - ok_cols) then
    raise exception 'denied: protected columns';
  end if;
  if coalesce(old.banned, false) then raise exception 'banned'; end if;
  plus := biof_plus_on(old.plus_until);
  if octet_length(coalesce(new.theme::text, '')) > 16000 then raise exception 'c_len: theme too large'; end if;
  if octet_length(coalesce(new.links::text, '')) > 24000 then raise exception 'c_len: links too large'; end if;
  if jsonb_typeof(new.links) = 'array' and jsonb_array_length(new.links) > (case when plus then 25 else 12 end) then
    raise exception 'c_len: max % links', case when plus then 25 else 12 end;
  end if;
  if new.accent is not null and new.accent !~ '^#[0-9a-fA-F]{6}$' then raise exception 'c_len: accent'; end if;
  if not plus and jsonb_typeof(new.theme) = 'object' then
    if coalesce(new.theme->>'frame', '') in ('aurora', 'prism', 'pulse', 'sunset', 'plat', 'orbit') then new.theme := new.theme - 'frame'; end if;
    if coalesce(new.theme->>'fx', '') in ('aurora', 'holo', 'goldfx') then new.theme := new.theme - 'fx'; end if;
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

select 'v21 ok' as status,
  exists (select 1 from pg_extension where extname = 'pg_cron') as pg_cron_enabled,
  (select count(*) from plus_orders) as orders;
