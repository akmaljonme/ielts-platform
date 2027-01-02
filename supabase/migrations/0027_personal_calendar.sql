create or replace function public.idrok_calendar_feed(link uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
   'minutes',c.initial_minutes,
   'plan',(jsonb_agg(jsonb_build_object(
     'start',s.value->'start','end',s.value->'end','minutes',s.value->'minutes',
     'weekdays',s.value->'weekdays','phases',jsonb_build_array(
       jsonb_build_object('priority',s.value#>'{phases,0,priority}'),
       jsonb_build_object('priority',s.value#>'{phases,1,priority}'),
       jsonb_build_object('priority',s.value#>'{phases,2,priority}')
     )
   )) filter(where s.key='personalPlan'))->0,
   'clock',max(left(s.value #>> '{}',5)) filter(where s.key='study-clock'),
   'exam',max(left(s.value->>'examDate',10)) filter(where s.key='profile'),
   'from',max(left(s.value->>'from',6)) filter(where s.key='studyDuration'),
   'duration',max(left(s.value->>'minutes',3)) filter(where s.key='studyDuration'),
   'days',max(case when s.key='studyLog' and jsonb_typeof(s.value)='array' then jsonb_array_length(s.value) end),
   'last',max(left(s.value->0->>'at',13)) filter(where s.key='studyLog'),
   'version',floor(extract(epoch from max(s.updated_at)))
 )
 from idrok_private.calendar_links c left join public.user_state s
 on s.user_id=c.owner_id and s.key in ('study-clock','profile','studyDuration','studyLog','personalPlan')
 where c.token=link and c.enabled group by c.owner_id,c.initial_minutes
$$;
revoke execute on function public.idrok_calendar_feed(uuid) from public;
grant execute on function public.idrok_calendar_feed(uuid) to anon,authenticated;
