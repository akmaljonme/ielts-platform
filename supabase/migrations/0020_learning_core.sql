-- O'qitish poydevori: xatolar daftari va 1-3-7 takrorlash (shartnoma 7-8-bandlar, qo'llanma 5-6-bo'limlar).
-- Faqat yangi obyektlar qo'shadi, mavjud ma'lumotga tegmaydi.
-- O'quvchi jadvalga to'g'ridan-to'g'ri yoza olmaydi: hamma o'zgarish quyidagi funksiyalar orqali.

create table public.learning_settings (
  id int primary key default 1 check (id = 1),
  recall_days int[] not null default '{1,3,7}'
    check (cardinality(recall_days) = 3 and recall_days[1] > 0 and recall_days[2] > recall_days[1] and recall_days[3] > recall_days[2]),
  max_recall int not null default 10 check (max_recall between 1 and 50)
);
insert into public.learning_settings default values;

create table public.mistakes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ref text not null,
  k text not null,
  skill text not null check (skill in ('reading','listening','writing','speaking')),
  qtype text not null,
  given text not null check (btrim(given) <> ''),
  sure boolean,                      -- mock testda so'ralmaydi
  was_correct boolean not null,
  thought text,
  cause text check (cause in ('vocabulary','paraphrase','misread','trap','time')),
  rule text,
  step int not null default 1 check (step between 1 and 3),
  due_on date,
  status text not null default 'needs_review' check (status in ('needs_review','open','fixed')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  fixed_at timestamptz,
  unique (user_id, ref, k)           -- takror yozuv bo'lmaydi
);
create index mistakes_due on public.mistakes (user_id, status, due_on);

alter table public.mistakes enable row level security;
alter table public.learning_settings enable row level security;
revoke all on public.mistakes, public.learning_settings from anon, authenticated;
grant select on public.mistakes, public.learning_settings to authenticated;
grant update (recall_days, max_recall) on public.learning_settings to authenticated;
create policy mistakes_own on public.mistakes for select to authenticated using (user_id = (select auth.uid()));
create policy settings_read on public.learning_settings for select to authenticated using (true);
create policy settings_admin on public.learning_settings for update to authenticated
  using ((select public.can_admin('ielts'))) with check ((select public.can_admin('ielts')));

create function public.tashkent_today() returns date
language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Tashkent')::date $$;

-- Faqat server (grade funksiyasi): xato yoki "ishonchsiz to'g'ri" javobni daftarga yozadi.
create function public.record_mistake(p_user uuid, p_ref text, p_k text, p_skill text, p_qtype text, p_given text, p_sure boolean, p_correct boolean)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if coalesce(btrim(p_given), '') = '' then return null; end if;   -- bo'sh javob zaiflik emas
  if p_correct and p_sure is distinct from false then return null; end if;
  insert into public.mistakes (user_id, ref, k, skill, qtype, given, sure, was_correct)
  values (p_user, p_ref, p_k, p_skill, p_qtype, p_given, p_sure, p_correct)
  on conflict (user_id, ref, k) do update set
    given = excluded.given, sure = excluded.sure, was_correct = excluded.was_correct,
    thought = null, cause = null, rule = null, step = 1, due_on = null,
    status = 'needs_review', reviewed_at = null, fixed_at = null
  returning id into v_id;
  return v_id;
end $$;

-- O'quvchi: 4 bosqichli tahlilni saqlaydi, shundan keyin takrorlash boshlanadi.
create function public.save_mistake_review(p_id uuid, p_thought text, p_cause text, p_rule text)
returns date language plpgsql security definer set search_path = '' as $$
declare v_due date;
begin
  if length(btrim(coalesce(p_thought,''))) < 3 or length(btrim(coalesce(p_rule,''))) < 3 then
    raise exception 'review_too_short';
  end if;
  if p_cause is null then raise exception 'cause_required'; end if;
  update public.mistakes m set
    thought = left(btrim(p_thought), 1000), cause = p_cause, rule = left(btrim(p_rule), 500),
    status = 'open', step = 1, reviewed_at = now(),
    due_on = public.tashkent_today() + (select recall_days[1] from public.learning_settings)
  where m.id = p_id and m.user_id = auth.uid() and m.status = 'needs_review'
  returning m.due_on into v_due;
  if not found then raise exception 'not_found'; end if;
  return v_due;
end $$;

-- Faqat server: takrorlash javobi. p_today sinov uchun sanani surishga imkon beradi.
create function public.apply_recall(p_id uuid, p_user uuid, p_correct boolean, p_sure boolean, p_today date default null)
returns public.mistakes language plpgsql security definer set search_path = '' as $$
declare m public.mistakes; d int[]; t date := coalesce(p_today, public.tashkent_today()); gap int;
begin
  select * into m from public.mistakes where id = p_id and user_id = p_user for update;
  if not found then raise exception 'not_found'; end if;
  -- muddati kelmagan yoki takroriy yuborilgan javob holatni o'zgartirmaydi
  if m.status <> 'open' or m.due_on > t then return m; end if;
  select recall_days into d from public.learning_settings;
  if not p_correct then
    update public.mistakes set status = 'needs_review', step = 1, due_on = null, thought = null, cause = null, rule = null, reviewed_at = null
      where id = p_id returning * into m;
  elsif p_sure is not true then
    gap := d[m.step] - case when m.step = 1 then 0 else d[m.step - 1] end;
    update public.mistakes set due_on = t + gap where id = p_id returning * into m;
  elsif m.step = 3 then
    update public.mistakes set status = 'fixed', due_on = null, fixed_at = now() where id = p_id returning * into m;
  else
    update public.mistakes set step = m.step + 1, due_on = t + (d[m.step + 1] - d[m.step]) where id = p_id returning * into m;
  end if;
  return m;
end $$;

-- O'quvchi: bugun qaytadigan xatolar, eng eskisi birinchi.
create function public.due_mistakes() returns setof public.mistakes
language sql stable security invoker set search_path = '' as $$
  select * from public.mistakes
  where user_id = auth.uid() and status = 'open' and due_on <= public.tashkent_today()
  order by due_on, created_at
  limit (select max_recall from public.learning_settings)
$$;

revoke all on function public.record_mistake(uuid,text,text,text,text,text,boolean,boolean) from public, anon, authenticated;
revoke all on function public.apply_recall(uuid,uuid,boolean,boolean,date) from public, anon, authenticated;
revoke all on function public.save_mistake_review(uuid,text,text,text) from public, anon;
revoke all on function public.due_mistakes() from public, anon;
grant execute on function public.record_mistake(uuid,text,text,text,text,text,boolean,boolean) to service_role;
grant execute on function public.apply_recall(uuid,uuid,boolean,boolean,date) to service_role;
grant execute on function public.save_mistake_review(uuid,text,text,text) to authenticated;
grant execute on function public.due_mistakes() to authenticated;
