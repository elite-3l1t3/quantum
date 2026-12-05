-- biof v19.sql (2026-12-05) — АЮУЛГҮЙ БАЙДЛЫН ХАТУУЖУУЛАЛТ. v18.sql-ийн дараа ажиллуулна. Дахин ажиллуулж болно (аюулгүй).
-- 1) Файл оруулалт: зөвхөн зураг/видео/дууны өргөтгөл ба MIME төрөл (html, svg, js г.м. хориглоно — фишинг/XSS-ээс сэргийлнэ)
-- 2) Мэдэгдлээр автоматаар нуух: 24 цагаас дээш настай бүртгэлийн мэдэгдлийг л тоолно (олон шинэ бүртгэлээр бусдыг нуухаас сэргийлнэ)
-- 3) Бүх SECURITY DEFINER функцэд search_path заавал (репод байхгүй хуучин функцууд ч хамрагдана)
-- АЖИЛЛУУЛАХ: Supabase → SQL Editor → бүтнээр нь хуулж → Run.

-- ───────────── 1) Storage ─────────────
-- Bucket түвшинд: зөвшөөрөгдсөн MIME төрөл (Supabase өөрөө шалгана)
update storage.buckets set allowed_mime_types = array[
  'image/webp','image/jpeg','image/png','image/gif',
  'video/webm','video/mp4','video/quicktime',
  'audio/mpeg','audio/mp3','audio/mp4','audio/x-m4a','audio/ogg','audio/webm','audio/aac','audio/wav','audio/x-wav']
where id = 'media';

-- Файлын нэр: зөвхөн зөвшөөрөгдсөн өргөтгөл
create or replace function media_ok(p text) returns boolean
language plpgsql stable security definer set search_path = public, storage as $$
declare s record; cnt int; mine bigint; tot bigint; f text;
begin
  if auth.uid() is null then return false; end if;
  if (storage.foldername(p))[1] is distinct from auth.uid()::text then return false; end if;
  if array_length(storage.foldername(p), 1) <> 1 then return false; end if;
  f := storage.filename(p);
  if f !~ '^(avatar|bg|cursor)\.(webp|png|jpg|jpeg|gif)$'
     and f !~ '^(bg|video)\.(webm|mp4|mov)$'
     and f !~ '^music\.(mp3|m4a|ogg|webm|aac|wav)$'
     and f !~ '^lk_[a-z0-9]{8}\.(webp|png|jpg|gif)$' then return false; end if;
  select * into s from site where id = 1;
  if coalesce(s.uploads_open, true) = false then return false; end if;
  if exists (select 1 from profiles where id = auth.uid() and banned) then return false; end if;
  select count(*), coalesce(sum((o.metadata->>'size')::bigint), 0) into cnt, mine
    from storage.objects o where o.bucket_id = 'media' and (storage.foldername(o.name))[1] = auth.uid()::text and o.name <> p;
  if cnt >= 20 or mine > 12 * 1048576 then return false; end if;
  select coalesce(sum((o.metadata->>'size')::bigint), 0) into tot from storage.objects o where o.bucket_id = 'media';
  if tot > 900::bigint * 1048576 then return false; end if;
  return true;
end $$;
revoke execute on function media_ok(text) from public, anon;
grant execute on function media_ok(text) to authenticated;

-- ───────────── 2) Мэдэгдэл (report) ─────────────
create or replace function flag_profile(p_pid uuid, p_cat text, p_note text) returns text
language plpgsql security definer set search_path = public as $$
declare v_ip text := req_ip(); t profiles; s record; n int;
begin
  if p_cat not in ('fake','harass','adult','spam','illegal','hate','other') then return 'invalid'; end if;
  select * into t from profiles where id = p_pid;
  if not found or t.banned then return 'none'; end if;
  if auth.uid() = p_pid then return 'self'; end if;
  if not rl2_ok('flag:ip:' || v_ip, 6, 3600) then return 'rate'; end if;
  if auth.uid() is not null and not rl2_ok('flag:u:' || auth.uid(), 15, 86400) then return 'rate'; end if;
  if exists (select 1 from flags where flags.profile_id = p_pid and flags.created_at > now() - interval '1 day'
             and ((auth.uid() is not null and reporter = auth.uid()) or (auth.uid() is null and flags.ip = v_ip))) then
    return 'dup';
  end if;
  insert into flags(profile_id, reporter, ip, cat, note) values (p_pid, auth.uid(), v_ip, p_cat, left(coalesce(p_note, ''), 300));
  -- Автоматаар нуух: сүүлийн 3 хоногт НЭВТЭРСЭН, 24 цагаас дээш настай, хориглогдоогүй, өөр өөр хүмүүсийн шийдээгүй мэдэгдэл босгоос хэтэрвэл
  select * into s from site where id = 1;
  select count(distinct f.reporter) into n from flags f join profiles r on r.id = f.reporter
    where f.profile_id = p_pid and not f.done and f.created_at > now() - interval '3 days'
      and not r.banned and coalesce(r.created_at, now()) < now() - interval '1 day';
  if n >= greatest(coalesce(s.flag_hide, 5), 2) and t.role <> 'admin'
     and not exists (select 1 from unnest(coalesce(t.badges, '{}'::text[])) b where lower(b) in ('verified','staff')) then
    update profiles set hidden = true where id = p_pid;
  end if;
  return 'ok';
end $$;
grant execute on function flag_profile(uuid, text, text) to anon, authenticated;

-- ───────────── 3) search_path хатуужуулалт ─────────────
do $$
declare r record;
begin
  for r in
    select p.oid::regprocedure as sig
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef
      and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')
  loop
    execute format('alter function %s set search_path = public', r.sig);
    raise notice 'search_path тохирууллаа: %', r.sig;
  end loop;
end $$;

-- ───────────── 4) Хүснэгтийн уншилтын хамгаалалт (RLS) ─────────────
-- likes: хэн хэнд like дарсныг бусад харахгүй (хувийн мэдээлэл). views_daily: зөвхөн эзэн/админ. site: зөвхөн админ. reserved: шууд уншихгүй.
do $$
declare r record;
begin
  for r in select tablename, policyname from pg_policies
           where schemaname = 'public' and tablename in ('likes', 'views_daily', 'site', 'reserved') and cmd in ('SELECT', 'ALL') loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;
alter table likes enable row level security;
create policy "likes own read v19" on likes for select using (user_id = (select auth.uid()));
alter table views_daily enable row level security;
create policy "views own read v19" on views_daily for select using (profile_id = (select auth.uid()) or (select is_admin()));
alter table site enable row level security;
create policy "site admin read v19" on site for select using ((select is_admin()));
alter table reserved enable row level security;
revoke insert, update, delete, truncate on likes, views_daily, site, reserved from anon, authenticated;

-- ───────────── Шалгах тайлан ─────────────
select 'v19 ok' as status,
  (select count(*) from storage.objects where bucket_id = 'media'
     and storage.filename(name) !~ '\.(webp|png|jpg|jpeg|gif|webm|mp4|mov|bin|mp3|m4a|ogg|aac|wav)$') as suspicious_files,
  (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prosecdef
       and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')) as definer_without_search_path,
  (select coalesce(string_agg(c.relname, ', '), 'байхгүй') from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity) as tables_without_rls;
-- tables_without_rls "байхгүй" биш бол тэр жагсаалтыг надад илгээгээрэй (хамгаалалт нэмэх хэрэгтэй эсэхийг шалгана).
-- suspicious_files > 0 бол: select name from storage.objects where bucket_id='media' and storage.filename(name) !~ '\.(webp|png|jpg|jpeg|gif|webm|mp4|mp3|m4a|ogg|aac|wav)$';
