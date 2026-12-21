-- Rollback-only synthetic fixture. Do not run on customer records.
do $v21$
declare
 v_uid uuid; v_pid uuid:=gen_random_uuid(); v_slug text:='sf-v21-check-'||replace(gen_random_uuid()::text,'-',''); v_stamp timestamptz:=clock_timestamp();
 v_first jsonb; v_second jsonb; v_baseline integer[]; v_after integer[];
begin
 select array[(select count(*) from public.projects),(select count(*) from public.site_versions),(select count(*) from public.published_sites),(select count(*) from public.siteforge_privacy_requests),(select count(*) from public.siteforge_abuse_reports)] into v_baseline;
 select id into v_uid from auth.users limit 1;
 if v_uid is null then raise exception 'No account available for rollback fixture'; end if;
 -- Do not modify or reuse existing genuine requests.
 if exists(select 1 from public.siteforge_privacy_requests where user_id=v_uid) then raise exception 'Use a dedicated disposable test account instead'; end if;
 begin
  perform set_config('request.jwt.claim.sub',v_uid::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',v_uid,'role','authenticated')::text,true);
  execute 'set local role authenticated';
  insert into public.projects(id,user_id,name,site_data,updated_at) values(v_pid,v_uid,'Isolated fixture','{"siteName":"Isolated fixture"}',v_stamp);
  perform public.siteforge_publish_reviewed(v_pid,v_slug,v_stamp);
  v_first:=public.siteforge_request_privacy('deletion','Synthetic test, no real information');
  if v_first->>'status' is distinct from 'received' or v_first->>'duplicate' is distinct from 'false' then raise exception 'Privacy receipt invalid'; end if;
  v_second:=public.siteforge_request_privacy('deletion','Duplicate synthetic test');
  if v_first->>'id' is distinct from v_second->>'id' or v_second->>'duplicate' is distinct from 'true' then raise exception 'Privacy deduplication failed'; end if;
  if (select count(*) from public.siteforge_privacy_requests where id=(v_first->>'id')::uuid)<>1 then raise exception 'Owner privacy read missing'; end if;
  if (select count(*) from public.projects where id=v_pid)<>1 then raise exception 'Request improperly deleted project'; end if;
  begin
   update public.siteforge_privacy_requests set status='closed' where id=(v_first->>'id')::uuid;
   raise exception 'Direct status mutation allowed';
  exception when insufficient_privilege then null; end;
  begin
   perform public.siteforge_request_privacy('invalid','');
   raise exception 'Invalid request accepted';
  exception when invalid_parameter_value then null; end;
  execute 'reset role';
  perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('request.jwt.claim.sub'),'role','authenticated')::text,true);
  execute 'set local role authenticated';
  if (select count(*) from public.siteforge_privacy_requests where id=(v_first->>'id')::uuid)<>0 then raise exception 'Cross-account privacy request exposed'; end if;
  execute 'reset role';
  perform set_config('request.jwt.claim.sub','',true);
  perform set_config('request.jwt.claims','{}',true);
  execute 'set local role anon';
  begin
   perform public.siteforge_request_privacy('access','');
   raise exception 'Anonymous privacy request accepted';
  exception when insufficient_privilege then null; end;
  if public.siteforge_report_publication(v_slug,'fraud') is distinct from true or public.siteforge_report_publication(v_slug,'fraud') is distinct from true then raise exception 'Report intake failed'; end if;
  if public.siteforge_report_publication(v_slug,'invalid') is distinct from false or public.siteforge_report_publication(v_slug||'-missing','fraud') is distinct from false then raise exception 'Bad report accepted'; end if;
  begin
   perform 1 from public.siteforge_abuse_reports where project_id=v_pid;
   raise exception 'Anonymous report registry exposed';
  exception when insufficient_privilege then null; end;
  execute 'reset role';
  if (select count(*) from public.siteforge_abuse_reports where project_id=v_pid)<>1 then raise exception 'Report deduplication failed'; end if;
  perform set_config('request.jwt.claim.sub',v_uid::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',v_uid,'role','authenticated')::text,true);
  execute 'set local role authenticated';
  begin
   perform 1 from public.siteforge_abuse_reports where project_id=v_pid;
   raise exception 'Owner can read reports';
  exception when insufficient_privilege then null; end;
  if public.siteforge_unpublish(v_pid) is distinct from true or public.siteforge_report_publication(v_slug,'privacy') is distinct from false then raise exception 'Unpublished report unexpectedly accepted'; end if;
  execute 'reset role';
  raise exception using errcode='PZ021',message='Rollback fixture';
 exception when sqlstate 'PZ021' then null;
 end;
 select array[(select count(*) from public.projects),(select count(*) from public.site_versions),(select count(*) from public.published_sites),(select count(*) from public.siteforge_privacy_requests),(select count(*) from public.siteforge_abuse_reports)] into v_after;
 if v_baseline is distinct from v_after then raise exception 'Rollback row counts mismatch'; end if;
end;
$v21$;
select 'PASS: owner-only privacy records, request deduplication, no automatic deletion, anonymous privileges denied, anonymous report, invalid/unpublished rejection, report deduplication, rollback' as verification;
