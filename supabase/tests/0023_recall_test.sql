\set ON_ERROR_STOP on
create table public.answer_keys (ref text primary key, items jsonb);
\i 0023_recall.sql
insert into auth.users values ('00000000-0000-0000-0000-000000000009');
set test.uid = '00000000-0000-0000-0000-000000000009';
insert into answer_keys values ('z','{"a":{"a":"TRUE","t":"tfng"},"b":{"a":"Twenty /20","t":"note-completion"},"c":{"a":["The Library"],"t":"norm"}}');
insert into mistakes (user_id,ref,k,skill,qtype,given,was_correct,status,due_on)
  select '00000000-0000-0000-0000-000000000009','z',k,'reading','x','y',false,'open',public.tashkent_today() from unnest(array['a','b','c']) k;
create function public.ans(p text, v text, s boolean) returns text language sql as $$ select answer_recall((select id from mistakes where ref='z' and k=p and user_id=auth.uid()), v, s)::text $$;
do $$
declare f boolean;
begin
  begin perform ans('a','TRUE',null); f := false; exception when others then f := true; end; assert f, 'confidence required';
  assert (ans('a','TRUE',true))::jsonb->>'correct' = 'true', 'choice';
  begin perform ans('a','TRUE',true); f := false; exception when others then f := true; end; assert f, 'not due twice';
  assert (ans('b',' 20. ',true))::jsonb->>'correct' = 'true', 'text alternative';
  assert (ans('c','wrong',true))::jsonb->>'status' = 'needs_review', 'wrong restarts';
  perform attach_mistake_context('[{"ref":"z","k":"a","o":[{"value":"TRUE","label":"TRUE"}],"path":"/reading/types/x"}]');
  assert (select path from mistakes where ref='z' and k='a') = '/reading/types/x', 'context';
  perform set_config('test.uid','00000000-0000-0000-0000-000000000002',false);
  begin perform ans('a','TRUE',true); f := false; exception when others then f := true; end; assert f, 'other user blocked';
  raise notice 'PASS: recall tests';
end $$;
