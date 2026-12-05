-- biof v22.sql (2026-12-05) — ЗУРАГ / ТЕКСТ / ВИДЕО БЛОК. v21.sql-ийн дараа ажиллуулна. Дахин ажиллуулж болно (аюулгүй).
-- 1) Видео блокийн файл: <uid>/vb_xxxxxxxx.webm|mp4 (≤3MB, 45 сек хүртэл — апп өөрөө шахна)
-- 2) Хэрэглэгч бүрийн хязгаар: 20 → 30 файл, 12MB → 20MB (нийт 900MB-ийн хязгаар хэвээр — үнэгүй квотоос хэтрэхгүй)
-- Зургийн блок нь холбоосын дүрстэй ижил lk_xxxxxxxx.webp нэртэй тул тусдаа өөрчлөлт хэрэггүй.
-- АЖИЛЛУУЛАХ: Supabase → SQL Editor → бүтнээр нь хуулж → Run.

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
     and f !~ '^lk_[a-z0-9]{8}\.(webp|png|jpg|gif)$'
     and f !~ '^vb_[a-z0-9]{8}\.(webm|mp4)$' then return false; end if;
  select * into s from site where id = 1;
  if coalesce(s.uploads_open, true) = false then return false; end if;
  if exists (select 1 from profiles where id = auth.uid() and banned) then return false; end if;
  select count(*), coalesce(sum((o.metadata->>'size')::bigint), 0) into cnt, mine
    from storage.objects o where o.bucket_id = 'media' and (storage.foldername(o.name))[1] = auth.uid()::text and o.name <> p;
  if cnt >= 30 or mine > 20 * 1048576 then return false; end if;
  -- видео блокийн файл нэг хэрэглэгчид 4-өөс ихгүй (апп 2 хүртэл зөвшөөрнө; солих үед түр давхцаж болно)
  if f ~ '^vb_' and coalesce((select count(*) from storage.objects o where o.bucket_id = 'media'
       and (storage.foldername(o.name))[1] = auth.uid()::text and storage.filename(o.name) ~ '^vb_' and o.name <> p), 0) >= 4 then
    return false;
  end if;
  select coalesce(sum((o.metadata->>'size')::bigint), 0) into tot from storage.objects o where o.bucket_id = 'media';
  if tot > 900::bigint * 1048576 then return false; end if;
  return true;
end $$;
revoke execute on function media_ok(text) from public, anon;
grant execute on function media_ok(text) to authenticated;

select 'v22 ok' as status,
  (select count(*) from storage.objects where bucket_id = 'media') as files,
  pg_size_pretty((select coalesce(sum((metadata->>'size')::bigint), 0) from storage.objects where bucket_id = 'media')) as used_of_900mb;
