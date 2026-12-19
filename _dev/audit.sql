-- biof аюулгүй байдлын аудит (ЗӨВХӨН УНШИНА — юу ч өөрчлөхгүй).
-- Supabase → SQL Editor дээр ажиллуулна. Үр дүн хоосон байвал асуудалгүй.

-- 1) RLS унтраалттай public хүснэгтүүд (бүгд асаалттай байх ёстой)
select 'RLS OFF' as issue, c.relname as name
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity
union all
-- 2) anon (нэвтрээгүй) SELECT эрхтэй + "true" бодлоготой хувийн хүснэгт
select 'ANON CAN READ', tablename || ' (' || policyname || ')'
from pg_policies
where schemaname = 'public'
  and tablename in ('profile_private', 'appeals', 'login_codes', 'login_fails', 'ny_letters', 'push_subs', 'push_keys', 'push_queue', 'verify_req', 'plus_orders')
  and cmd in ('SELECT', 'ALL') and ('anon' = any(roles) or 'public' = any(roles))
  -- auth.uid()/is_mod()/is_admin() шалгадаг бодлого нэвтрээгүй хүнд юу ч өгөхгүй тул алгасна
  and coalesce(qual, 'true') !~* 'auth\.uid\(\)|is_mod\(\)|is_admin\(\)'
union all
-- 3) anon/authenticated ажиллуулж болох SECURITY DEFINER функц, дотроо auth.uid()/is_mod()/is_admin шалгалтгүй, бичдэг
select 'DEFINER NO AUTH CHECK', p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')'
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prosecdef
  and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))
  and p.prosrc ~* '\m(insert|update|delete)\M'
  and p.prosrc !~* 'auth\.uid\(\)|is_mod\(\)|is_admin'
  -- санаатай нийтийн, хурд хязгаартай RPC (үзэлт, дарсан тоо, статусын кэш)
  and not (p.proname in ('add_view', 'add_click') and p.prosrc ~* 'rl_hit|rl2_ok')
  and p.proname <> 'site_status'
union all
-- 4) search_path тохируулаагүй SECURITY DEFINER функц (search_path халдлагаас хамгаалах)
select 'DEFINER NO search_path', p.proname
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prosecdef
  and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')
union all
-- 5) anon шууд INSERT/UPDATE/DELETE эрхтэй хүснэгт
select 'ANON WRITE GRANT', table_name || ' ' || string_agg(privilege_type, ',')
from information_schema.role_table_grants
where table_schema = 'public' and grantee = 'anon' and privilege_type in ('INSERT', 'UPDATE', 'DELETE')
group by table_name
order by 1, 2;
