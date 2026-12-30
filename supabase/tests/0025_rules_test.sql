set role authenticated;
do $$
begin
 update public.learning_settings set rules='{"pass":5}';
 if found then raise exception 'settings not protected'; end if;
 if public.learning_student('00000000-0000-0000-0000-000000000001') is not null then raise exception 'student data leaked'; end if;
end $$;
reset role;
create or replace function public.can_admin(p text) returns boolean language sql as $$ select true $$;
set role authenticated;
do $$
begin
 update public.learning_settings set rules='{"pass":19}';
 if not found then raise exception 'admin write failed'; end if;
 if public.learning_student('00000000-0000-0000-0000-000000000001')->>'telegram' is distinct from 'sample' then raise exception 'admin read failed'; end if;
end $$;
reset role;
set test.uid='00000000-0000-0000-0000-000000000009';
insert into public.mistakes(user_id,ref,k,skill,qtype,given,was_correct,status,due_on,prompt,cause)
values(auth.uid(),'z','a2','reading','tfng','FALSE',false,'open',public.tashkent_today(),'first','trap');
update public.mistakes set status='fixed',qtype='tfng',prompt='other',cause='trap' where user_id=auth.uid() and ref='z' and k='a';
set role authenticated;
do $$
declare m record; result jsonb;
begin
 select * into m from public.study_recall() where qtype='tfng';
 if m.variant is null or m.prompt<>'other' then raise exception 'missing variant';end if;
 result:=public.answer_variant(m.id,m.variant,'TRUE',true);
 if result->>'correct' is distinct from 'true' then raise exception 'wrong variant';end if;
end $$;
reset role;
