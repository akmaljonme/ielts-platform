-- Bo'sh lokal Postgres'da: psql -v ON_ERROR_STOP=1 -f supabase/tests/0024_admin_test.sql
create schema auth;
create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
create table public.user_roles (user_id uuid primary key, role text not null);
create table public.role_permissions (role text, permission text, primary key (role, permission));
insert into public.user_roles values
 ('00000000-0000-0000-0000-000000000001','super_admin'),('00000000-0000-0000-0000-000000000002','ielts_admin'),
 ('00000000-0000-0000-0000-000000000003','ielts_teacher'),('00000000-0000-0000-0000-000000000004','sat_admin');
insert into public.role_permissions values ('super_admin','roles.manage'),('super_admin','sat.content'),('ielts_admin','ielts.content');
\i supabase/migrations/0024_merge_super_into_ielts_admin.sql
do $$
declare r record;
begin
  for r in select * from (values (1,true),(2,true),(3,false),(4,false),(9,false)) v(n,want) loop
    perform set_config('test.uid', '00000000-0000-0000-0000-00000000000' || r.n, false);
    if public.is_super() is distinct from r.want then raise exception 'user % noto''g''ri', r.n; end if;
  end loop;
  if not exists (select 1 from public.role_permissions where role='ielts_admin' and permission='roles.manage') then raise exception 'perm yo''q'; end if;
  if exists (select 1 from public.role_permissions where role='ielts_admin' and permission like 'sat.%') then raise exception 'sat perm'; end if;
  raise notice 'OK';
end $$;
