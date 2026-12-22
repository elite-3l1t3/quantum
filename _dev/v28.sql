-- =====================================================================
-- biof v28.sql — biof Wrapped 2026. Supabase → SQL Editor → бүхлээр нь хуулж Run. Дахин ажиллуулж болно.
-- Нэг хүсэлтээр зөвхөн ӨӨРИЙН жилийн тоонуудыг (≈1 KB-аас бага) буцаана. Шинэ хүснэгт үүсгэхгүй, юу ч хадгалахгүй.
-- Энэ файлыг ажиллуулаагүй байсан ч Wrapped ажиллана (сайт өөрөө тооцно), гэхдээ хүсэлт олон, "өгсөн" тоонууд гарахгүй.
-- =====================================================================
create or replace function wrapped_me() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    -- өдрийн үзэлт (сүүлийн 35 хоног): [["12-01", 5], …]
    'v', coalesce((select jsonb_agg(jsonb_build_array(to_char(d.day, 'MM-DD'), d.n) order by d.day)
                   from views_daily d where d.profile_id = p.id and d.day > current_date - 35 and d.n > 0), '[]'::jsonb),
    -- хамгийн их дарагдсан 5 холбоос: {hash: тоо}
    'c', coalesce((select jsonb_object_agg(x.k, x.n) from (
                     select c.k, sum(c.n)::int as n from link_clicks c
                     where c.profile_id = p.id and c.day > current_date - 35
                     group by c.k order by 2 desc limit 5) x), '{}'::jsonb),
    -- үзэлтээр хэддүгээрт, нийт хэдэн хуудаснаас
    'r', (select count(*) + 1 from profiles o where o.username is not null and not o.banned and not o.hidden and o.views > p.views),
    't', (select count(*) from profiles o where o.username is not null and not o.banned and not o.hidden),
    'gf', (select count(*) from follows f where f.follower = p.id),
    'gl', (select count(*) from likes l where l.user_id = p.id),
    'li', (select count(*) from ny_letters n where n.to_id = p.id),
    'ls', (select count(*) from ny_letters n where n.from_id = p.id))
  from profiles p
  where p.id = auth.uid() and p.username is not null and not p.banned
$$;
revoke execute on function wrapped_me() from public, anon;
grant execute on function wrapped_me() to authenticated;

-- /wrapped хаягийг хэн ч нэр болгож авахгүй
insert into reserved(username) values ('wrapped'), ('replay'), ('recap') on conflict do nothing;

select 'v28 ok' as status, (select count(*) from profiles where username in ('wrapped', 'replay', 'recap')) as taken; -- taken = 0 байх ёстой
