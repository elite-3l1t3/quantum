-- =====================================================================
-- biof v25.sql — Шинэ жилийн захидал (дугтуй). Supabase → SQL Editor → бүхлээр нь хуулж Run. Дахин ажиллуулж болно.
-- Хүн найзынхаа хуудсан дээр захидал бичнэ. Захидал битүүмжлэгдэж, 2027-01-01 00:00 (Улаанбаатар)-д нээгдэнэ.
-- Илгээгч заавал нэвтэрсэн байна (дээрэлхэлтээс хамгаалах). Хүлээн авагчид нэрээ нууж болно, гэхдээ
-- мэдэгдэл (report) гарвал админ, модератор илгээгчийг харна. Бүх захидал 2027-03-01-нд автоматаар устна.
-- =====================================================================

create table if not exists ny_letters(
  id bigint generated always as identity primary key,
  to_id uuid not null references profiles(id) on delete cascade,
  from_id uuid not null references profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  anon boolean not null default true,
  env text not null default 'red' check (env in ('red', 'green', 'blue', 'gold', 'pink', 'snow')),
  stamp text not null default 'star' check (stamp in ('star', 'tree', 'snow', 'gift', 'heart', 'moon')),
  reported boolean not null default false,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists ny_letters_to on ny_letters(to_id, created_at desc);
create index if not exists ny_letters_from on ny_letters(from_id, created_at desc);
alter table ny_letters enable row level security;
-- бодлого үүсгэхгүй: шууд хандах эрхгүй, зөвхөн доорх функцээр
revoke all on ny_letters from public, anon, authenticated;

-- Хугацаа: нээгдэх, бичих эцсийн, устах
create or replace function ny_cfg() returns jsonb
language sql immutable as $$
  select jsonb_build_object('open', '2027-01-01 00:00+08'::timestamptz, 'until', '2027-01-08 00:00+08'::timestamptz,
                            'purge', '2027-03-01 00:00+08'::timestamptz, 'year', 2027)
$$;
grant execute on function ny_cfg() to anon, authenticated;

-- Захидал илгээх → 'ok' | auth | closed | noname | banned | none | off | len | rate | many | full | style
create or replace function ny_send(p_to text, p_body text, p_anon boolean, p_env text, p_stamp text) returns text
language plpgsql security definer set search_path = public as $$
declare me profiles; t profiles; b text := btrim(coalesce(p_body, ''));
begin
  if auth.uid() is null then return 'auth'; end if;
  if now() >= (ny_cfg()->>'until')::timestamptz then return 'closed'; end if;
  select * into me from profiles where id = auth.uid();
  if not found or me.username is null then return 'noname'; end if;
  if coalesce(me.banned, false) then return 'banned'; end if;
  select * into t from profiles where username = lower(btrim(coalesce(p_to, '')));
  if not found or coalesce(t.banned, false) then return 'none'; end if;
  if coalesce(t.theme->>'nyoff', '') = 'true' then return 'off'; end if;
  if char_length(b) < 1 or char_length(b) > 1000 then return 'len'; end if;
  if p_env not in ('red', 'green', 'blue', 'gold', 'pink', 'snow') or p_stamp not in ('star', 'tree', 'snow', 'gift', 'heart', 'moon') then return 'style'; end if;
  if not rl2_ok('ny:ip:' || req_ip(), 40, 86400) then return 'rate'; end if;
  if (select count(*) from ny_letters where from_id = me.id and created_at > now() - interval '1 day') >= 30 then return 'rate'; end if;
  if (select count(*) from ny_letters where from_id = me.id and to_id = t.id) >= 3 then return 'many'; end if;
  if (select count(*) from ny_letters where to_id = t.id) >= 500 then return 'full'; end if;
  insert into ny_letters(to_id, from_id, body, anon, env, stamp) values (t.id, me.id, b, coalesce(p_anon, true), p_env, p_stamp);
  return 'ok';
end $$;
revoke execute on function ny_send(text, text, boolean, text, text) from public, anon;
grant execute on function ny_send(text, text, boolean, text, text) to authenticated;

-- Ирсэн захидлууд. Шинэ жил болохоос өмнө агуулга, илгээгчийг СЕРВЕР өгөхгүй (битүүмжлэл).
create or replace function ny_inbox()
returns table(id bigint, env text, stamp text, created_at timestamptz, sealed boolean, body text, from_name text, from_user text, anon boolean, read_at timestamptz)
language sql stable security definer set search_path = public as $$
  select l.id, l.env, l.stamp, l.created_at, now() < (ny_cfg()->>'open')::timestamptz,
    case when now() >= (ny_cfg()->>'open')::timestamptz then l.body end,
    case when now() >= (ny_cfg()->>'open')::timestamptz and not l.anon then coalesce(nullif(btrim(f.display_name), ''), f.username) end,
    case when now() >= (ny_cfg()->>'open')::timestamptz and not l.anon then f.username end,
    l.anon, l.read_at
  from ny_letters l left join profiles f on f.id = l.from_id
  where l.to_id = auth.uid()
  order by l.created_at desc
  limit 500
$$;
revoke execute on function ny_inbox() from public, anon;
grant execute on function ny_inbox() to authenticated;

-- Илгээсэн захидлууд (өөрийн бичсэнийг харна)
create or replace function ny_sent()
returns table(id bigint, to_user text, to_name text, env text, stamp text, created_at timestamptz, body text, anon boolean, opened boolean)
language sql stable security definer set search_path = public as $$
  select l.id, t.username, coalesce(nullif(btrim(t.display_name), ''), t.username), l.env, l.stamp, l.created_at, l.body, l.anon, l.read_at is not null
  from ny_letters l join profiles t on t.id = l.to_id
  where l.from_id = auth.uid()
  order by l.created_at desc
  limit 200
$$;
revoke execute on function ny_sent() from public, anon;
grant execute on function ny_sent() to authenticated;

-- Уншсан гэж тэмдэглэх (зөвхөн нээгдсэний дараа)
create or replace function ny_read(p_id bigint) returns text
language plpgsql security definer set search_path = public as $$
begin
  if now() < (ny_cfg()->>'open')::timestamptz then return 'sealed'; end if;
  update ny_letters set read_at = coalesce(read_at, now()) where id = p_id and to_id = auth.uid();
  return case when found then 'ok' else 'none' end;
end $$;
revoke execute on function ny_read(bigint) from public, anon;
grant execute on function ny_read(bigint) to authenticated;

-- Устгах: хүлээн авагч хэзээ ч; илгээгч зөвхөн нээгдээгүй (уншаагүй) үед буцааж авна
create or replace function ny_delete(p_id bigint) returns text
language plpgsql security definer set search_path = public as $$
begin
  delete from ny_letters where id = p_id and (to_id = auth.uid() or (from_id = auth.uid() and read_at is null));
  return case when found then 'ok' else 'none' end;
end $$;
revoke execute on function ny_delete(bigint) from public, anon;
grant execute on function ny_delete(bigint) to authenticated;

-- Мэдэгдэх (хүлээн авагч)
create or replace function ny_report(p_id bigint) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not rl2_ok('nyrep:' || auth.uid(), 20, 86400) then return 'rate'; end if;
  update ny_letters set reported = true where id = p_id and to_id = auth.uid();
  return case when found then 'ok' else 'none' end;
end $$;
revoke execute on function ny_report(bigint) from public, anon;
grant execute on function ny_report(bigint) to authenticated;

-- Админ/модератор: мэдэгдсэн захидлууд
create or replace function ny_reports()
returns table(id bigint, body text, from_user text, to_user text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select l.id, l.body, f.username, t.username, l.created_at
  from ny_letters l join profiles f on f.id = l.from_id join profiles t on t.id = l.to_id
  where l.reported and is_mod()
  order by l.created_at desc limit 200
$$;
grant execute on function ny_reports() to authenticated;

create or replace function ny_mod(p_id bigint, p_del boolean) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not is_mod() then return 'denied'; end if;
  if p_del then delete from ny_letters where id = p_id; else update ny_letters set reported = false where id = p_id; end if;
  return case when found then 'ok' else 'none' end;
end $$;
grant execute on function ny_mod(bigint, boolean) to authenticated;

-- Push мэдэгдэл: шинэ захидал ирэхэд (илгээгчийг нууна) ба шинэ жилийн шөнө нээгдэхэд
do $$ declare r record; begin
  for r in select conname from pg_constraint where conrelid = 'public.push_queue'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%kind%' loop
    execute format('alter table public.push_queue drop constraint %I', r.conname);
  end loop;
end $$;
alter table push_queue add constraint push_queue_kind_v25 check (kind in ('follow', 'like', 'verify', 'plus', 'plus_gift', 'plus_exp', 'letter', 'ny_open'));

create or replace function biof_push_letter() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from push_queue where user_id = new.to_id and kind = 'letter') then
    perform biof_push_enq(new.to_id, 'letter', null);
  end if;
  return null;
end $$;
drop trigger if exists push_on_letter on ny_letters;
create trigger push_on_letter after insert on ny_letters for each row execute function biof_push_letter();

create or replace function ny_new_year() returns int
language plpgsql security definer set search_path = public as $$
declare r record; n int := 0;
begin
  for r in select distinct to_id from ny_letters loop perform biof_push_enq(r.to_id, 'ny_open', null); n := n + 1; end loop;
  return n;
end $$;
revoke execute on function ny_new_year() from public, anon, authenticated;

create or replace function ny_purge() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if now() < (ny_cfg()->>'purge')::timestamptz then return 0; end if;
  delete from ny_letters; get diagnostics n = row_count; return n;
end $$;
revoke execute on function ny_purge() from public, anon, authenticated;

-- 2026-12-31 16:01 UTC = 2027-01-01 00:01 Улаанбаатар; устгалт өдөр бүр
do $$ begin
  perform cron.unschedule('biof-ny-open') where exists (select 1 from cron.job where jobname = 'biof-ny-open');
  perform cron.unschedule('biof-ny-purge') where exists (select 1 from cron.job where jobname = 'biof-ny-purge');
  perform cron.schedule('biof-ny-open', '1 16 31 12 *', 'select ny_new_year()');
  perform cron.schedule('biof-ny-purge', '23 3 * * *', 'select ny_purge()');
exception when others then raise notice 'pg_cron алга: %', sqlerrm;
end $$;

insert into reserved(username) values ('letters'), ('letter'), ('dugtui') on conflict do nothing;

notify pgrst, 'reload schema';
