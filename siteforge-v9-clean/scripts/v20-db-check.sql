-- Isolated integration verification for authorized database operators only.
-- The inner transaction is deliberately rolled back; no permanent test projects or quotas.
do $v20$
declare
 uid uuid;
 pid uuid := gen_random_uuid();
 slug text := 'sf-v20-check-' || replace(gen_random_uuid()::text,'-','');
 stamp timestamptz := clock_timestamp();
 draft jsonb := '{"siteName":"V20 isolated example","contactForm":true}'::jsonb;
 edited jsonb := '{"siteName":"Edited private draft","contactForm":true}'::jsonb;
 version_id uuid;
 domain_one jsonb;
 domain_two jsonb;
 balance jsonb;
 before_counts integer[];
 after_counts integer[];
begin
 select array[(select count(*) from public.projects),(select count(*) from public.published_sites),
 (select count(*) from public.site_versions),(select count(*) from public.site_inquiries),
 (select count(*) from public.site_page_loads),(select count(*) from public.site_domain_requests),
 (select count(*) from public.siteforge_rate_limits)] into before_counts;
 select id into uid from auth.users limit 1;
 if uid is null then raise exception 'No account for isolated test'; end if;
 begin
  -- Seed isolated limiter state before testing the reset and cap.
  insert into public.siteforge_rate_limits(user_id,action,window_start,hits)
    values(uid,'backup',clock_timestamp()-interval '2 minutes',5)
    on conflict(user_id,action) do update set window_start=excluded.window_start,hits=excluded.hits;
  perform set_config('request.jwt.claim.sub',uid::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',uid,'role','authenticated')::text,true);
  execute 'set local role authenticated';
  balance:=public.siteforge_credit_balance();
  if balance->>'daily_limit'<>'3' or balance->>'monthly_limit'<>'10' then raise exception 'Credit allowances changed'; end if;
  insert into public.projects(id,user_id,name,site_data,updated_at) values(pid,uid,'V20 isolated example',draft,stamp);
  perform public.siteforge_publish_reviewed(pid,slug,stamp);
  select id into version_id from public.site_versions where project_id=pid;
  if version_id is null then raise exception 'Missing publication version'; end if;
  update public.projects set site_data=edited,updated_at=stamp+interval '1 second' where id=pid;
  if public.siteforge_get_public(slug) is distinct from draft then raise exception 'Private edit changed publication'; end if;
  if not public.siteforge_restore_version(pid,version_id) then raise exception 'Restore failed'; end if;
  if (select site_data from public.projects where id=pid) is distinct from draft then raise exception 'Restore content mismatch'; end if;
  domain_one:=public.siteforge_save_domain_request(pid,'www.example.com');
  domain_two:=public.siteforge_save_domain_request(pid,'www.example.com');
  if domain_one->>'proof_token' is null or domain_one->>'proof_token' is distinct from domain_two->>'proof_token' then raise exception 'Stable domain proof failed'; end if;
  domain_two:=public.siteforge_save_domain_request(pid,'other.example.com');
  if domain_one->>'proof_token' is not distinct from domain_two->>'proof_token' then raise exception 'Domain proof did not rotate'; end if;
  if (select count(*) from public.site_domain_requests where project_id=pid)<>1 then raise exception 'Owner domain read failed'; end if;
  begin
   update public.site_domain_requests set hostname='changed.example.com' where project_id=pid;
   raise exception 'Direct domain mutation unexpectedly allowed';
  exception when insufficient_privilege then null; end;
  if public.siteforge_take_rate_limit('invalid-action') then raise exception 'Unknown limiter action allowed'; end if;
  for i in 1..5 loop
   if not public.siteforge_take_rate_limit('backup') then raise exception 'Rate window reset failed'; end if;
  end loop;
  if public.siteforge_take_rate_limit('backup') then raise exception 'Rate ceiling failed'; end if;
  begin
   perform 1 from public.siteforge_rate_limits where user_id=uid;
   raise exception 'Direct limiter table read unexpectedly allowed';
  exception when insufficient_privilege then null; end;
  execute 'reset role';
  perform set_config('request.jwt.claim.sub','',true);
  perform set_config('request.jwt.claims','{}',true);
  execute 'set local role anon';
  if public.siteforge_beta_health() is distinct from true then raise exception 'Anonymous health check failed'; end if;
  if public.siteforge_get_public(slug) is distinct from draft then raise exception 'Anonymous publication missing'; end if;
  if not public.siteforge_record_load(slug) then raise exception 'Page load recording failed'; end if;
  for i in 1..20 loop
   if not public.siteforge_submit_inquiry(slug,'Synthetic Test','fixture@example.invalid','Synthetic inquiry for rollback-only tests') then raise exception 'Inquiry rejected early'; end if;
  end loop;
  if public.siteforge_submit_inquiry(slug,'Synthetic Test','fixture@example.invalid','Twenty-first synthetic inquiry') then raise exception 'Inquiry cap failed'; end if;
  begin
   perform 1 from public.site_domain_requests where project_id=pid;
   raise exception 'Anonymous domain read unexpectedly allowed';
  exception when insufficient_privilege then null; end;
  begin
   perform public.siteforge_take_rate_limit('backup');
   raise exception 'Anonymous limiter execution unexpectedly allowed';
  exception when insufficient_privilege then null; end;
  execute 'reset role';
  perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('request.jwt.claim.sub'),'role','authenticated')::text,true);
  execute 'set local role authenticated';
  if (select count(*) from public.projects where id=pid)<>0 or (select count(*) from public.site_domain_requests where project_id=pid)<>0 or (select count(*) from public.site_inquiries where project_id=pid)<>0 then raise exception 'Nonowner isolation failed'; end if;
  execute 'reset role';
  perform set_config('request.jwt.claim.sub',uid::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',uid,'role','authenticated')::text,true);
  execute 'set local role authenticated';
  if (select count(*) from public.site_inquiries where project_id=pid)<>20 then raise exception 'Owner inbox failed'; end if;
  if (select sum(page_loads) from public.site_page_loads where project_id=pid)<>1 then raise exception 'Owner analytics failed'; end if;
  update public.site_inquiries set status='reviewed' where project_id=pid;
  if (select count(*) from public.site_inquiries where project_id=pid and status='reviewed')<>20 then raise exception 'Inbox review failed'; end if;
  if not public.siteforge_remove_domain_request(pid) then raise exception 'Owner request removal failed'; end if;
  if public.siteforge_unpublish(pid) is distinct from true then raise exception 'Unpublish mutation failed'; end if;
  if public.siteforge_get_public(slug) is not null then raise exception 'Unpublished site still visible'; end if;
  if public.siteforge_submit_inquiry(slug,'Synthetic Test','fixture@example.invalid','Unpublished fixture inquiry') then raise exception 'Unpublished inquiry accepted'; end if;
  execute 'reset role';
  raise exception using errcode='PZ020',message='Rollback isolated fixture';
 exception when sqlstate 'PZ020' then null;
 end;
 select array[(select count(*) from public.projects),(select count(*) from public.published_sites),
 (select count(*) from public.site_versions),(select count(*) from public.site_inquiries),
 (select count(*) from public.site_page_loads),(select count(*) from public.site_domain_requests),
 (select count(*) from public.siteforge_rate_limits)] into after_counts;
 if before_counts is distinct from after_counts then raise exception 'Fixture rollback count mismatch'; end if;
end;
$v20$;
select 'PASS: credit allowances, create/edit/publish/restore/unpublish, public inquiry cap, analytics, owner/nonowner isolation, domain token rotation and direct write denial, limiter reset/cap, public readiness; all fixture rows and temporary rate updates rolled back' as verification;
