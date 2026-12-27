-- Faqat lokal bo'sh Postgres uchun: Supabase muhitining soddalashtirilgan nusxasi.
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
create function public.can_admin(p text) returns boolean language sql as $$ select false $$;
grant usage on schema auth, public to anon, authenticated, service_role;
