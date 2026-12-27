\set ON_ERROR_STOP on
insert into auth.users values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
create function public.chk(ok boolean, name text) returns void language plpgsql as $$
begin if ok is not true then raise exception 'FAIL: %', name; end if; raise notice 'PASS: %', name; end $$;
set test.uid = '00000000-0000-0000-0000-000000000001';
do $$
declare u uuid := '00000000-0000-0000-0000-000000000001'; i uuid; m public.mistakes; t date := public.tashkent_today(); failed boolean;
begin
  perform chk(record_mistake(u,'r','blank','reading','tfng','  ',true,false) is null, 'blank answer not recorded');
  perform chk(record_mistake(u,'r','known','reading','tfng','TRUE',true,true) is null, 'right+sure not recorded');
  perform chk(record_mistake(u,'r','lucky','reading','tfng','TRUE',false,true) is not null, 'right+unsure recorded');
  i := record_mistake(u,'r','q1','reading','tfng','TRUE',true,false);
  perform chk(record_mistake(u,'r','q1','reading','tfng','TRUE',true,false) = i, 'no duplicate record');
  begin perform save_mistake_review(i,'','trap','check all'); failed := false; exception when others then failed := true; end;
  perform chk(failed, 'empty thought rejected');
  perform chk(save_mistake_review(i,'I read vegetables','trap','check the word all') = t + 1, 'review -> due day 1');
  perform record_mistake(u,'r','q1','reading','tfng','TRUE',true,false);
  perform chk((select status from mistakes where id = i) = 'open', 'same answer resubmitted keeps review');
  m := apply_recall(i,u,true,true,t);      perform chk(m.step = 1 and m.due_on = t + 1, 'early answer ignored');
  m := apply_recall(i,u,true,true,t + 1);  perform chk(m.step = 2 and m.due_on = t + 3, 'day 1 ok -> day 3');
  m := apply_recall(i,u,true,true,t + 1);  perform chk(m.step = 2, 'double submit ignored');
  m := apply_recall(i,u,true,false,t + 3); perform chk(m.step = 2 and m.due_on = t + 5, 'unsure repeats same gap');
  m := apply_recall(i,u,true,true,t + 5);  perform chk(m.step = 3 and m.due_on = t + 9, 'step 3');
  m := apply_recall(i,u,true,true,t + 9);  perform chk(m.status = 'fixed', 'fixed after last step');
  i := record_mistake(u,'r','q2','reading','tfng','FALSE',false,false);
  perform save_mistake_review(i,'guessed it','vocabulary','learn the word');
  m := apply_recall(i,u,false,true,t + 1);
  perform chk(m.status = 'needs_review' and m.step = 1 and m.due_on is null, 'wrong -> review again');
end $$;
-- Ruxsatlar (o'quvchi roli bilan)
insert into public.mistakes (user_id,ref,k,skill,qtype,given,was_correct,status,due_on)
  select '00000000-0000-0000-0000-000000000001','d',g::text,'reading','x','a',false,'open', public.tashkent_today() - g from generate_series(1,12) g;
set role authenticated;
select chk((select count(*) from due_mistakes()) = 10, 'max 10 due items');
select chk((select k from due_mistakes() limit 1) = '12', 'oldest first');
set test.uid = '00000000-0000-0000-0000-000000000002';
select chk((select count(*) from mistakes) = 0, 'other student sees nothing');
do $$
declare q text;
begin
  foreach q in array array[
    'update public.mistakes set status = ''fixed''',
    'insert into public.mistakes (user_id,ref,k,skill,qtype,given,was_correct) values (auth.uid(),''a'',''b'',''reading'',''x'',''y'',false)',
    'select public.record_mistake(auth.uid(),''a'',''b'',''reading'',''x'',''y'',true,false)',
    'select public.apply_recall(gen_random_uuid(),auth.uid(),true,true)'
  ] loop
    begin execute q; raise exception 'FAIL: allowed %', q;
    exception when insufficient_privilege then raise notice 'PASS: blocked %', left(q,45); end;
  end loop;
end $$;
update public.learning_settings set max_recall = 50;
select chk((select max_recall from learning_settings) = 10, 'student cannot change settings');
