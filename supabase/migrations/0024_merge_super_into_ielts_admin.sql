-- IELTS admin Super Admin huquqlarini oladi. Rollar o'zgartirilmaydi:
-- mavjud super_admin hisoblari ham ishlayveradi.
create or replace function public.is_super()
returns boolean language sql stable security definer set search_path to ''
as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role in ('super_admin', 'ielts_admin'))
$$;

insert into public.role_permissions (role, permission)
select 'ielts_admin', permission from public.role_permissions
where role = 'super_admin' and permission not like 'sat.%'
on conflict do nothing;
