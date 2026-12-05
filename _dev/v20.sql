-- biof v20.sql (2026-12-05) — PUSH МЭДЭГДЛИЙГ ШУУД ИЛГЭЭХ. v18 (болон v19)-ийн дараа ажиллуулна. Дахин ажиллуулж болно.
-- Мэдэгдэл дараалалд орох агшинд Edge Function "push"-ийг дуудна (pg_net) → хэдэн секундэд хүрнэ.
-- Урьдчилан: Supabase → Edge Functions дээр "push" нэртэй функц (supabase/functions/push/index.ts) deploy хийсэн байх.
-- Энд байгаа түлхүүр нь сайтын кодонд аль хэдийн байдаг НИЙТИЙН (anon) түлхүүр — нууц биш.
-- АЖИЛЛУУЛАХ: Supabase → SQL Editor → бүтнээр нь хуулж → Run.

do $$ begin
  create extension if not exists pg_net;
exception when others then raise notice 'pg_net идэвхжүүлж чадсангүй: % (Database → Extensions → pg_net асаана уу)', sqlerrm;
end $$;

create or replace function biof_push_kick() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from ins) then return null; end if;
  begin
    perform net.http_post(
      url := 'https://zyrpzoqdoorekspavocs.supabase.co/functions/v1/push',
      body := '{}'::jsonb,
      headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp5cnB6b3Fkb29yZWtzcGF2b2NzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI1ODk4OTIsImV4cCI6MjEwODE2NTg5Mn0.ilCd_6g1W7G4S9N3iYXBRwjOEqgYInysBLcH6h233as'),
      timeout_milliseconds := 8000);
  exception when others then null;  -- мэдэгдэл бүтэлгүйтсэн ч like/дагах хэзээ ч гацахгүй (GitHub нөөц илгээгч дараа нь илгээнэ)
  end;
  return null;
end $$;
revoke execute on function biof_push_kick() from public, anon, authenticated;

drop trigger if exists push_kick on push_queue;
create trigger push_kick after insert on push_queue referencing new table as ins
  for each statement execute function biof_push_kick();

select 'v20 ok' as status,
  exists (select 1 from pg_extension where extname = 'pg_net') as pg_net_enabled,
  exists (select 1 from push_keys) as push_keys_ready;
