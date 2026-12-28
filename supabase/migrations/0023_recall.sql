-- Takrorlash: muddati kelgan savolga javob serverda tekshiriladi (to'g'ri javob brauzerga berilmaydi).
alter table public.mistakes add column options jsonb, add column path text;

create function public.recall_norm(s text) returns text language sql immutable set search_path = '' as $$
  select btrim(regexp_replace(regexp_replace(regexp_replace(lower(btrim(coalesce(s,''))), '[“”"''‘’`]', '', 'g'), '[.,;:!?]+$', ''), '\s+', ' ', 'g'))
$$;

-- O'quvchi o'z xatosiga variantlar va mashq manzilini biriktiradi (faqat ko'rsatish uchun).
create function public.attach_mistake_context(p_items jsonb) returns void
language sql security definer set search_path = '' as $$
  update public.mistakes m set
    options = case when jsonb_typeof(x->'o') = 'array' and length((x->'o')::text) < 3000 then x->'o' end,
    path = case when x->>'path' ~ '^/[a-z]' then left(x->>'path', 200) end
  from jsonb_array_elements(p_items) x
  where m.user_id = auth.uid() and m.ref = x->>'ref' and m.k = x->>'k'
$$;

create function public.answer_recall(p_id uuid, p_answer text, p_sure boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare m public.mistakes; key jsonb; t text; ok boolean;
  text_types text[] := array['sentence-completion','summary-completion','short-answer','form-completion','note-completion','table-completion','text'];
begin
  if btrim(coalesce(p_answer,'')) = '' then raise exception 'answer_required'; end if;
  if p_sure is null then raise exception 'confidence_required'; end if;
  select * into m from public.mistakes where id = p_id and user_id = auth.uid() for update;
  if not found or m.status <> 'open' or m.due_on > public.tashkent_today() then raise exception 'not_due'; end if;
  select items -> m.k into key from public.answer_keys where ref = m.ref;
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

revoke all on function public.attach_mistake_context(jsonb) from public, anon;
revoke all on function public.answer_recall(uuid,text,boolean) from public, anon;
grant execute on function public.attach_mistake_context(jsonb), public.answer_recall(uuid,text,boolean) to authenticated;
