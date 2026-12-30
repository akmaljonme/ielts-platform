-- Izolyatsiyalangan sinov uchun
create table public.profiles (id uuid primary key,telegram text);
create table public.premium_users(user_id uuid,expires_at timestamptz);
create table public.user_state(user_id uuid,key text,value jsonb,primary key(user_id,key));
insert into public.profiles values ('00000000-0000-0000-0000-000000000001','sample');
