-- =====================================================================
-- biof v27.sql  (дараалал: ... v25 → v26 → v27)  Supabase → SQL Editor дээр бүхлээр нь Run. Дахин ажиллуулж болно.
-- audit.sql-ийн "ANON WRITE GRANT" засвар: дотоод хүснэгтүүд рүү anon/authenticated ШУУД бичих
-- (мөн унших) эрхийг хасна. Сайт эдгээрийг зөвхөн SECURITY DEFINER RPC-ээр (add_view, report_profile,
-- site_status, rl_hit …) ашигладаг тул юу ч эвдрэхгүй. RLS аль хэдийн хамгаалж байгаа — энэ нь давхар хамгаалалт.
-- Аюулгүйн шалгалт: тухайн хүснэгт рүү бичдэг SECURITY INVOKER функц байвал (эрх хасвал эвдэрнэ) тэр хүснэгтийг
-- алгасаад NOTICE хэвлэнэ.
-- =====================================================================

do $$
declare
  t text;
  bad text;
begin
  foreach t in array array['counters', 'reports', 'rl', 'status_cache', 'vlog'] loop
    if to_regclass('public.' || t) is null then
      raise notice 'v27: % хүснэгт байхгүй — алгаслаа', t;
      continue;
    end if;
    select string_agg(p.proname, ', ') into bad
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and not p.prosecdef
      and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))
      and p.prosrc ~* ('\m(insert\s+into|update|delete\s+from)\s+(public\.)?' || t || '\M');
    if bad is not null then
      raise notice 'v27: % — SECURITY INVOKER функц (%) бичдэг тул эрхийг хасаагүй', t, bad;
      continue;
    end if;
    execute format('revoke insert, update, delete, truncate, references, trigger on public.%I from anon, authenticated', t);
    execute format('revoke select on public.%I from anon', t);
    -- reports/counters/rl/status_cache/vlog-ийг клиент шууд уншдаггүй; нэвтэрсэн хүнд ч хэрэггүй
    execute format('revoke select on public.%I from authenticated', t);
    raise notice 'v27: % — шууд эрхийг хаслаа', t;
  end loop;
end $$;

-- add_view / add_click / site_status нь санаатайгаар нийтийн (нэвтрэлтгүй) RPC:
--   add_view  — үзэлтийн тоо, IP/төхөөрөмжөөр хязгаартай (rl_hit, vlog)
--   add_click — холбоос дарсан тоо, IP-ээр минутад 60 (rl2_ok), зөвхөн байгаа профайл
--   site_status — зөвхөн статусын кэш (status_cache) шинэчилнэ
-- Тиймээс auth.uid() шалгах шаардлагагүй. Шалгах бол:
--   select proname, prosrc ~* 'rl_hit|rl2_ok' as rate_limited from pg_proc where proname in ('add_view','add_click','site_status');
