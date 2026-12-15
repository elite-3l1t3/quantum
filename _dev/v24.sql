-- =====================================================================
-- biof v24.sql — Supabase → SQL Editor → бүхлээр нь хуулж Run. Дахин ажиллуулж болно. (v23-ын дараа)
-- 1) XSS хамгаалалт (сервер тал): javascript:, data:, vbscript: зэрэг аюултай холбоосыг хадгалахаас өмнө цэвэрлэнэ.
--    Холбоос зөвхөн https://, http://, mailto:; зураг/видео нь файлын нэр эсвэл https://.
-- 2) Тэмдгийн гоёл: тэмдэг бүрийн онцгой хүрээ/нэрний эффектийг зөвхөн тухайн тэмдэгтэй хүн тавина (зөвхөн харагдах байдал).
-- =====================================================================

-- Аюултай схемтэй текст мөн эсэх (хоосон зай, удирдах тэмдэгтийг алгасаж шалгана: " java\tscript:" г.м)
create or replace function biof_bad_scheme(s text) returns boolean
language sql immutable as $$
  select regexp_replace(lower(coalesce(s, '')), '[\s\x00-\x1f]+', '', 'g') ~ '^(javascript|vbscript|data|file|blob):'
$$;

-- Нэг холбоос/блокийн объектыг цэвэрлэнэ
create or replace function biof_clean_link(l jsonb) returns jsonb
language plpgsql immutable as $$
declare k text; v jsonb;
begin
  if jsonb_typeof(l) <> 'object' then return null; end if;
  for k, v in select * from jsonb_each(l) loop
    if jsonb_typeof(v) = 'string' and biof_bad_scheme(v #>> '{}') then l := l - k; end if;
  end loop;
  if l ? 'url' and coalesce(l->>'url', '') <> '' and (l->>'url') !~* '^(https?://|mailto:)' then l := l - 'url'; end if;
  if l ? 'img' and (l->>'img') ~ ':' and (l->>'img') !~* '^https://' then l := l - 'img'; end if;
  if l ? 'vid' and (l->>'vid') ~ ':' and (l->>'vid') !~* '^https://' then l := l - 'vid'; end if;
  return l;
end $$;

create or replace function biof_clean_links(a jsonb) returns jsonb
language sql immutable as $$
  select case when jsonb_typeof(a) <> 'array' then a
    else coalesce((select jsonb_agg(c order by o) from (select biof_clean_link(x) c, o from jsonb_array_elements(a) with ordinality t(x, o)) q where c is not null), '[]'::jsonb) end
$$;

-- theme доторх (1-2 түвшний) аюултай схемтэй текстийг хасна
create or replace function biof_clean_theme(t jsonb) returns jsonb
language plpgsql immutable as $$
declare k text; v jsonb; k2 text; v2 jsonb;
begin
  if jsonb_typeof(t) <> 'object' then return t; end if;
  for k, v in select * from jsonb_each(t) loop
    if jsonb_typeof(v) = 'string' and biof_bad_scheme(v #>> '{}') then t := t - k;
    elsif jsonb_typeof(v) = 'object' then
      for k2, v2 in select * from jsonb_each(v) loop
        if jsonb_typeof(v2) = 'string' and biof_bad_scheme(v2 #>> '{}') then t := jsonb_set(t, array[k], (t->k) - k2); end if;
      end loop;
    end if;
  end loop;
  return t;
end $$;

-- Тэмдгийн гоёл ашиглах эрх
create or replace function biof_perk_ok(p_role text, p_badges text[], p_bid bigint, p_views bigint, p_likes bigint, k text) returns boolean
language sql immutable as $$
  select coalesce(p_role, '') = 'admin' or case k
    when 'og' then coalesce(p_bid, 999999) <= 100 or 'og' = any(select lower(b) from unnest(coalesce(p_badges, '{}'::text[])) b)
    when 'views' then coalesce(p_views, 0) >= 1000
    when 'likes' then coalesce(p_likes, 0) >= 50
    else k = any(select lower(b) from unnest(coalesce(p_badges, '{}'::text[])) b) end
$$;

create or replace function biof_profile_guard() returns trigger
language plpgsql set search_path = public as $$
declare ok_cols text[] := array['display_name','bio','avatar_url','bg_url','accent','links','theme','updated_at','edited_at'];
  vf boolean; fk text; xk text;
  fmap jsonb := '{"ogf":"og","bteam":"staff","duo":"partner","studio":"creator","heart":"supporter","diamond":"vip","matrix":"bughunter","pastel":"friend","spot":"views","rose":"likes"}';
  xmap jsonb := '{"retro":"og","brand":"staff","cfx":"creator","warm":"supporter","diam":"vip","term":"bughunter"}';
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
  -- XSS: аюултай холбоосыг цэвэрлэнэ
  if new.avatar_url is not null and new.avatar_url !~* '^https://' and new.avatar_url <> '/icon-512.png' then new.avatar_url := null; end if;
  if new.bg_url is not null and new.bg_url !~* '^https://' then new.bg_url := null; end if;
  new.links := biof_clean_links(new.links);
  new.theme := biof_clean_theme(new.theme);
  if jsonb_typeof(new.theme) = 'object' then
    if not vf then
      if coalesce(new.theme->>'frame', '') in ('fire', 'ice', 'sakura', 'galaxy', 'aurora', 'prism', 'pulse', 'sunset', 'plat', 'orbit')
         and coalesce(new.theme->>'frame', '') is distinct from coalesce(old.theme->>'frame', '') then
        new.theme := new.theme - 'frame';
      end if;
      if coalesce(new.theme->>'fx', '') in ('aurora', 'holo', 'goldfx')
         and coalesce(new.theme->>'fx', '') is distinct from coalesce(old.theme->>'fx', '') then
        new.theme := new.theme - 'fx';
      end if;
    end if;
    -- Тэмдгийн онцгой хүрээ / нэрний эффект
    fk := fmap->>coalesce(new.theme->>'frame', '');
    if fk is not null and coalesce(new.theme->>'frame', '') is distinct from coalesce(old.theme->>'frame', '')
       and not biof_perk_ok(old.role, old.badges, old.bid, old.views, old.likes, fk) then
      new.theme := new.theme - 'frame';
    end if;
    xk := xmap->>coalesce(new.theme->>'fx', '');
    if xk is not null and coalesce(new.theme->>'fx', '') is distinct from coalesce(old.theme->>'fx', '')
       and not biof_perk_ok(old.role, old.badges, old.bid, old.views, old.likes, xk) then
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

notify pgrst, 'reload schema';
