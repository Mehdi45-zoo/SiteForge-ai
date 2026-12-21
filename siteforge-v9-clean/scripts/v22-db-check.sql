-- Synthetic rollback-only SQL acceptance test. Run after V22 is installed.
do $v22$
declare uid uuid; pid uuid:=gen_random_uuid(); slug text:='sf-v22-'||replace(gen_random_uuid()::text,'-','');
 stamp timestamptz:=clock_timestamp(); draft jsonb:='{"siteName":"Fixture","businessType":"Example","description":"Example","theme":{"primary":"#000000","accent":"#ffffff","background":"#ffffff","text":"#000000","private":"not public"},"sections":[{"type":"hero","title":"Fixture","secret":"not public","items":[{"title":"Item","description":"Detail","secret":"not public"}]},{"type":"about","title":"About"},{"type":"footer","title":"Footer"}],"translation":{"language":"fr","enabled":true,"siteName":"Fixture","businessType":"Exemple","description":"Exemple","sections":[{"type":"hero"},{"type":"about"},{"type":"footer"}],"private":"not public"},"private":"not public"}';
 snap jsonb; baseline bigint; current_count bigint;
begin
 if public.siteforge_security_ready() is distinct from true then raise exception 'V22 readiness missing'; end if;
 if to_regprocedure('public.siteforge_publish(uuid,text)') is not null then raise exception 'Unreviewed public RPC still exists'; end if;
 if has_function_privilege('authenticated','siteforge_internal.siteforge_publish(uuid,text)','execute') then raise exception 'Unreviewed private implementation executable by client'; end if;
 select count(*) into baseline from public.projects;
 select id into uid from auth.users limit 1;
 if uid is null then raise exception 'No account for isolated test'; end if;
 begin
  perform set_config('request.jwt.claim.sub',uid::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',uid,'role','authenticated')::text,true);
  execute 'set local role authenticated';
  insert into public.projects(id,user_id,name,site_data,updated_at) values(pid,uid,'V22 fixture',draft,stamp);
  begin
   update public.projects set site_data=jsonb_build_object('blob',repeat('x',81000)) where id=pid;
   raise exception 'Oversize draft accepted';
  exception when check_violation then null; end;
  begin
   update public.projects set site_data='[]'::jsonb where id=pid;
   raise exception 'Non-object draft accepted';
  exception when check_violation then null; end;
  begin
   update public.projects set name=repeat('x',81) where id=pid;
   raise exception 'Oversize project name accepted';
  exception when check_violation then null; end;
  perform public.siteforge_publish_reviewed(pid,slug,stamp);
  execute 'reset role';
  perform set_config('request.jwt.claim.sub','',true);
  perform set_config('request.jwt.claims','{}',true);
  execute 'set local role anon';
  snap:=public.siteforge_get_public(slug);
  if snap->>'siteName' is distinct from 'Fixture' or snap->'sections'->0->'items'->0->>'description' is distinct from 'Detail'
    or snap->'translation'->>'enabled' is distinct from 'true' or snap::text like '%not public%' then raise exception 'Public projection failed'; end if;
  begin
   perform 1 from siteforge_internal.write_windows;
   raise exception 'Anonymous budget table readable';
  exception when insufficient_privilege then null; end;
  execute 'reset role';
  perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('request.jwt.claim.sub'),'role','authenticated')::text,true);
  execute 'set local role authenticated';
  if exists(select 1 from public.projects where id=pid) then raise exception 'Cross-account project visible'; end if;
  if public.siteforge_unpublish(pid) is distinct from false then raise exception 'Cross-account unpublish allowed'; end if;
  execute 'reset role';
  -- Set only the synthetic transaction's mutation counters just before their ceilings.
  insert into siteforge_internal.write_windows values(uid,'draft',date_trunc('minute',clock_timestamp())+interval '1 minute',44)
   on conflict(user_id,action) do update set window_start=excluded.window_start,hits=excluded.hits;
  insert into siteforge_internal.write_windows values(uid,'publication',date_trunc('minute',clock_timestamp())+interval '1 minute',14)
   on conflict(user_id,action) do update set window_start=excluded.window_start,hits=excluded.hits;
  perform set_config('request.jwt.claim.sub',uid::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',uid,'role','authenticated')::text,true);
  execute 'set local role authenticated';
  update public.projects set name='One final allowed edit' where id=pid;
  if (select updated_at from public.projects where id=pid)<=stamp then raise exception 'Revision did not advance'; end if;
  select updated_at into stamp from public.projects where id=pid;
  begin
   update public.projects set name='Rejected direct edit' where id=pid;
   raise exception 'Direct draft write ceiling bypassed';
  exception when sqlstate 'P0002' then null; end;
  perform public.siteforge_publish_reviewed(pid,slug,stamp);
  begin
   perform public.siteforge_publish_reviewed(pid,slug,stamp);
   raise exception 'Direct publish ceiling bypassed';
  exception when sqlstate 'P0002' then null; end;
  if public.siteforge_unpublish(pid) is distinct from true then raise exception 'Owner takedown blocked by exhausted budget'; end if;
  if public.siteforge_get_public(slug) is not null then raise exception 'Takedown did not hide publication'; end if;
  begin
   perform 1 from siteforge_internal.write_windows;
   raise exception 'Authenticated budget table readable';
  exception when insufficient_privilege then null; end;
  execute 'reset role';
  raise exception using errcode='PZ022',message='Rollback synthetic fixture';
 exception when sqlstate 'PZ022' then null;
 end;
 select count(*) into current_count from public.projects;
 if baseline<>current_count then raise exception 'Fixture rollback count mismatch'; end if;
end;
$v22$;
select 'PASS: private privileged implementations, public field allowlist, direct draft size and type checks, owner isolation, direct write ceilings, rollback' as verification;
