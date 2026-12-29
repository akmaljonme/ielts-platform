-- Faqat 0020_stub, 0020, 0021 va 0023 yuklangan alohida sinov bazasida.
begin;
insert into auth.users values ('00000000-0000-4000-8000-000000000087');
set local test.uid = '00000000-0000-4000-8000-000000000087';
do $$
declare
  u uuid := auth.uid();
  t date := public.tashkent_today();
  c text;
  i uuid;
  m public.mistakes;
begin
  foreach c in array array['vocabulary','time','misread','trap'] loop
    i := public.record_mistake(u,'qa',c,'reading','tfng','FALSE',true,false);
    perform public.save_mistake_review(i,'Savolni tushunmadim',c,'Dalilni tekshiraman');
    select * into strict m from public.mistakes where id=i;
    assert m.cause=c and m.due_on=t+1 and m.status='open', '1-kun yoki sabab';
    m := public.apply_recall(i,u,true,true,t+1);
    assert m.due_on=t+3 and m.step=2, '3-kun';
    m := public.apply_recall(i,u,true,true,t+3);
    assert m.due_on=t+7 and m.step=3, '7-kun';
    m := public.apply_recall(i,u,true,true,t+7);
    assert m.status='fixed' and m.due_on is null, 'Tuzatilgan holat';
  end loop;
end $$;
rollback;
