-- No account identifiers or personal notes are returned to a calendar client.
create schema if not exists idrok_private;
revoke all on schema idrok_private from public, anon, authenticated;
create table idrok_private.calendar_links(
 owner_id uuid primary key references auth.users(id) on delete cascade,
 token uuid unique not null default gen_random_uuid(),
 enabled boolean not null default true,
 initial_minutes integer not null check(initial_minutes in (30,60,120))
);
alter table idrok_private.calendar_links enable row level security;
revoke all on idrok_private.calendar_links from public, anon, authenticated;

create function public.idrok_calendar_link(action text, minutes integer default 30)
returns uuid language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); result uuid;
begin
 if me is null then raise exception 'Sign in required'; end if;
 if action='enable' then
  insert into idrok_private.calendar_links(owner_id,initial_minutes) values(me,minutes)
  on conflict(owner_id) do update set enabled=true, initial_minutes=excluded.initial_minutes;
 elsif action='disable' then
  update idrok_private.calendar_links set enabled=false,token=gen_random_uuid() where owner_id=me and enabled;
 elsif action is distinct from 'status' then raise exception 'Bad action'; end if;
 select token into result from idrok_private.calendar_links where owner_id=me and enabled;
 return result;
end $$;
revoke execute on function public.idrok_calendar_link(text,integer) from public,anon;
grant execute on function public.idrok_calendar_link(text,integer) to authenticated;

create function public.idrok_calendar_feed(link uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
   'minutes',c.initial_minutes,
   'clock',max(left(s.value #>> '{}',5)) filter(where s.key='study-clock'),
   'exam',max(left(s.value->>'examDate',10)) filter(where s.key='profile'),
   'from',max(left(s.value->>'from',6)) filter(where s.key='studyDuration'),
   'duration',max(left(s.value->>'minutes',3)) filter(where s.key='studyDuration'),
   'days',max(case when s.key='studyLog' and jsonb_typeof(s.value)='array' then jsonb_array_length(s.value) end),
   'last',max(left(s.value->0->>'at',13)) filter(where s.key='studyLog'),
   'version',floor(extract(epoch from max(s.updated_at)))
 )
 from idrok_private.calendar_links c left join public.user_state s
 on s.user_id=c.owner_id and s.key in ('study-clock','profile','studyDuration','studyLog')
 where c.token=link and c.enabled group by c.owner_id,c.initial_minutes
$$;
revoke execute on function public.idrok_calendar_feed(uuid) from public;
grant execute on function public.idrok_calendar_feed(uuid) to anon,authenticated;
