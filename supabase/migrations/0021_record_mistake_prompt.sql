-- Xatolar daftari savol matnini ham saqlaydi. Bir soat ichida xuddi shu javob qayta yuborilsa
-- (qismni tekshirib, keyin testni topshirish) tahlil bekor qilinmaydi.
alter table public.mistakes add column prompt text not null default '';
drop function public.record_mistake(uuid,text,text,text,text,text,boolean,boolean);
create function public.record_mistake(p_user uuid, p_ref text, p_k text, p_skill text, p_qtype text, p_given text, p_sure boolean, p_correct boolean, p_prompt text default '')
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if coalesce(btrim(p_given), '') = '' then return null; end if;
  if p_correct and p_sure is distinct from false then return null; end if;
  insert into public.mistakes as m (user_id, ref, k, skill, qtype, given, sure, was_correct, prompt)
  values (p_user, p_ref, p_k, p_skill, p_qtype, p_given, p_sure, p_correct, left(coalesce(p_prompt,''), 300))
  on conflict (user_id, ref, k) do update set
    given = excluded.given, sure = excluded.sure, was_correct = excluded.was_correct, prompt = excluded.prompt,
    thought = null, cause = null, rule = null, step = 1, due_on = null,
    status = 'needs_review', reviewed_at = null, fixed_at = null
  where not (m.status = 'open' and m.given = excluded.given and m.reviewed_at > now() - interval '1 hour')
  returning m.id into v_id;
  return v_id;
end $$;
revoke all on function public.record_mistake(uuid,text,text,text,text,text,boolean,boolean,text) from public, anon, authenticated;
grant execute on function public.record_mistake(uuid,text,text,text,text,text,boolean,boolean,text) to service_role;
