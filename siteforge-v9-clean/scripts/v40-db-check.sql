begin;
insert into auth.users values ('33333333-3333-4333-8333-333333333333');
insert into public.projects(id,user_id,name,site_data) values
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111','Example',
 '{"siteName":"Example","businessType":"Studio","description":"Reviewed","theme":{"primary":"#AABBCC","background":"#FFFFFF","text":"#000000","accent":"#DDCCBB"},"sections":[{"type":"hero","title":"Original"},{"type":"contact","title":"Contact"},{"type":"footer","title":"Example"}],"translation":{"enabled":true,"siteName":"private"},"contactForm":true,"unexpected":"secret"}'),
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','22222222-2222-4222-8222-222222222222','Other','{"siteName":"Other"}');
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
insert into public.site_design_reviews(project_id,reviewer_id) values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','22222222-2222-4222-8222-222222222222');
do $$ begin
 if (select count(*) from public.site_design_reviews)<>1 then raise exception 'Owner missing share';end if;
 if (select site_data ?| array['translation','contactForm','unexpected'] from public.site_design_reviews) then raise exception 'Private content leaked';end if;
 if (select site_name from public.site_design_reviews)<>'Example' then raise exception 'Invalid snapshot';end if;
 begin
  insert into public.site_design_reviews(project_id,reviewer_id) values ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','33333333-3333-4333-8333-333333333333');
  raise exception 'Unauthorized project share accepted';
 exception when insufficient_privilege then null;end;
 begin
  insert into public.site_design_reviews(project_id,reviewer_id,site_data) values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','33333333-3333-4333-8333-333333333333','{"siteName":"Forged"}');
  raise exception 'Forged content accepted';
 exception when insufficient_privilege then null;end;
end $$;
update public.projects set site_data=jsonb_set(site_data,'{siteName}','"Changed"') where id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
do $$ begin
 if (select site_name from public.site_design_reviews)<>'Example' then raise exception 'Snapshot changed with draft';end if;
 if exists(select 1 from public.projects where id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') then raise exception 'Reviewer can read draft';end if;
 begin
  update public.site_design_reviews set site_data='{"siteName":"Forged"}';
  raise exception 'Reviewer mutated snapshot';
 exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claim.sub','33333333-3333-4333-8333-333333333333',true);
do $$ begin
 if exists(select 1 from public.site_design_reviews) then raise exception 'Unrelated account can read';end if;
 delete from public.site_design_reviews;
end $$;
reset role;
set local role anon;
do $$ begin
 begin perform 1 from public.site_design_reviews;raise exception 'Anonymous access';exception when insufficient_privilege then null;end;
end $$;
reset role;
update public.site_design_reviews set expires_at=now()-interval '1 second', created_at=now()-interval '8 days';
set local role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
do $$ begin if exists(select 1 from public.site_design_reviews) then raise exception 'Expired snapshot visible';end if;end $$;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
do $$ begin if (select count(*) from public.site_design_reviews)<>1 then raise exception 'Owner cannot manage expired share';end if;end $$;
delete from public.site_design_reviews;
reset role;
do $$ begin if exists(select 1 from public.site_design_reviews) then raise exception 'Revoke failed';end if;end $$;
rollback;
