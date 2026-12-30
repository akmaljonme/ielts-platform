-- learning_settings dagi mavjud settings_admin siyosati amal qiladi.
alter table public.learning_settings add column rules jsonb not null default '{}'::jsonb
 check (jsonb_typeof(rules)='object' and octet_length(rules::text)<=4096);
grant update (rules) on public.learning_settings to authenticated;

create function public.learning_student(student uuid) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
   'telegram', p.telegram,
   'target', profile.value->>'target',
   'date', profile.value->>'examDate',
   'reading',coalesce(levels.value->>'reading', placement.value->>'reading'),
   'listening',coalesce(levels.value->>'listening',placement.value->>'listening'),
   'minutes',placement.value->>'minutes',
   'pro', (select expires_at from public.premium_users where user_id=p.id limit 1)
 )
 from public.profiles p
 left join public.user_state profile on profile.user_id=p.id and profile.key='profile'
 left join public.user_state placement on placement.user_id=p.id and placement.key='placement'
 left join public.user_state levels on levels.user_id=p.id and levels.key='studyLevels'
 where p.id=student and public.can_admin('ielts')
$$;
revoke all on function public.learning_student(uuid) from public,anon;
grant execute on function public.learning_student(uuid) to authenticated;

-- O‘sha o‘quvchining avval tuzatilgan, turi va sababi mos savolidan foydalanamiz.
create function public.study_recall() returns table
(id uuid, due_on date, step int, qtype text, prompt text, options jsonb, path text, variant uuid)
language sql stable security invoker set search_path='' as $$
 select m.id,m.due_on,m.step::int,m.qtype,coalesce(v.prompt,m.prompt),
 case when v.id is null then m.options else v.options end,
 case when v.id is null then m.path else v.path end, v.id
 from public.due_mistakes() m left join lateral (
   select a.id,a.prompt,a.options,a.path from public.mistakes a
   where a.user_id=m.user_id and a.id<>m.id and a.skill=m.skill and a.qtype=m.qtype and a.cause=m.cause
    and a.status='fixed' and a.prompt<>'' and a.prompt<>m.prompt
   order by a.fixed_at desc,a.id limit 1
 ) v on true order by m.due_on,m.created_at
$$;
revoke all on function public.study_recall() from public,anon;
grant execute on function public.study_recall() to authenticated;
create function public.answer_variant(p_id uuid,p_variant uuid, p_answer text, p_sure boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare m public.mistakes; key jsonb; t text; ok boolean;
  text_types text[] := array['sentence-completion','summary-completion','short-answer','form-completion','note-completion','table-completion','text'];
begin
  if btrim(coalesce(p_answer,'')) = '' then raise exception 'answer_required'; end if;
  if p_sure is null then raise exception 'confidence_required'; end if;
  select * into m from public.mistakes where id = p_id and user_id = auth.uid() for update;
  if not found or m.status <> 'open' or m.due_on > public.tashkent_today() then raise exception 'not_due'; end if;
  select k.items -> v.k into key from public.mistakes v join public.answer_keys k on k.ref=v.ref
   where v.id=p_variant and v.user_id=auth.uid() and v.status='fixed' and v.skill=m.skill and v.qtype=m.qtype and v.cause=m.cause;
  if not found then raise exception 'invalid_variant'; end if;
  if key is null then raise exception 'no_key'; end if;
  t := key ->> 't';
  if jsonb_typeof(key -> 'a') = 'array' then
    select coalesce(bool_or(case when t = 'norm' or t = any(text_types) then public.recall_norm(a) = public.recall_norm(p_answer) else btrim(a) = btrim(p_answer) end), false)
      into ok from jsonb_array_elements_text(key -> 'a') a;
  elsif t = any(text_types) then
    select coalesce(bool_or(public.recall_norm(a) = public.recall_norm(p_answer)), false)
      into ok from unnest(string_to_array(key ->> 'a', '/')) a where btrim(a) <> '';
  elsif t = 'norm' then ok := public.recall_norm(key ->> 'a') = public.recall_norm(p_answer);
  else ok := btrim(key ->> 'a') = btrim(p_answer);
  end if;
  m := public.apply_recall(p_id, auth.uid(), ok, p_sure);
  return jsonb_build_object('correct', ok, 'status', m.status, 'due_on', m.due_on);
end $$;

revoke all on function public.answer_variant(uuid,uuid,text,boolean) from public,anon;
grant execute on function public.answer_variant(uuid,uuid,text,boolean) to authenticated;
