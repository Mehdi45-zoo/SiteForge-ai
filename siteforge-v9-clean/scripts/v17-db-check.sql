-- Run only by an authorized database operator. The isolated fixture is rolled back.
do $test$
declare
  owner_id_test uuid;
  project_id_test uuid := gen_random_uuid();
  slug_test text := 'sf-v17-check-' || replace(gen_random_uuid()::text,'-','');
  revision_test timestamptz := clock_timestamp();
  original jsonb := '{"siteName":"V17 isolated test","translation":{"enabled":false,"siteName":"DO NOT EXPOSE"}}'::jsonb;
  safe_doc jsonb := '{"siteName":"V17 isolated test"}'::jsonb;
  result_doc jsonb;
  before_projects integer;
  before_publications integer;
  before_versions integer;
begin
  select count(*) into before_projects from public.projects;
  select count(*) into before_publications from public.published_sites;
  select count(*) into before_versions from public.site_versions;
  select id into owner_id_test from auth.users limit 1;
  if owner_id_test is null then raise exception 'No account available for isolated test'; end if;
  begin
    insert into public.projects(id,user_id,name,site_data,updated_at) values(project_id_test,owner_id_test,'V17 isolated test',original,revision_test);
    insert into public.published_sites(project_id,owner_id,slug,site_data,is_live) values(project_id_test,owner_id_test,slug_test,original,true);
    -- Verify the actual anonymous caller sees the public name, not the private alternate.
    perform set_config('request.jwt.claim.sub','',true);
    perform set_config('request.jwt.claims','{}',true);
    execute 'set local role anon';
    result_doc := public.siteforge_get_public(slug_test);
    if result_doc is distinct from safe_doc then raise exception 'Public projection is incorrect'; end if;
    if public.siteforge_get_public(slug_test||'-missing') is not null then raise exception 'Unknown slug exposed data'; end if;
    execute 'reset role';
    -- A signed-in owner still cannot publish a stale or unreviewed draft.
    perform set_config('request.jwt.claim.sub',owner_id_test::text,true);
    perform set_config('request.jwt.claims',jsonb_build_object('sub',owner_id_test,'role','authenticated')::text,true);
    execute 'set local role authenticated';
    if (select count(*) from public.projects where id=project_id_test)<>1 then raise exception 'Owner RLS read failed'; end if;
    begin
      perform public.siteforge_publish_reviewed(project_id_test,slug_test,revision_test - interval '1 second');
      raise exception 'Stale publish unexpectedly succeeded';
    exception when serialization_failure then null; end;
    begin
      perform public.siteforge_publish_reviewed(project_id_test,slug_test,revision_test);
      raise exception 'Unreviewed publish unexpectedly succeeded';
    exception when raise_exception then
      if sqlerrm <> 'Review or remove the alternate draft' then raise; end if;
    end;
    -- Test a synthetic signed-in nonowner against the isolated fixture only.
    perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
    perform set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('request.jwt.claim.sub'),'role','authenticated')::text,true);
    if (select count(*) from public.projects where id=project_id_test)<>0 then raise exception 'Nonowner RLS read succeeded'; end if;
    begin
      perform public.siteforge_publish_reviewed(project_id_test,slug_test,revision_test);
      raise exception 'Nonowner publish unexpectedly succeeded';
    exception when raise_exception then
      if sqlerrm <> 'Project not found' then raise; end if;
    end;
    -- Restore the fixture owner claims and publish reviewed test content.
    perform set_config('request.jwt.claim.sub',owner_id_test::text,true);
    perform set_config('request.jwt.claims',jsonb_build_object('sub',owner_id_test,'role','authenticated')::text,true);
    update public.projects set site_data=safe_doc,updated_at=revision_test + interval '1 second' where id=project_id_test;
    result_doc := public.siteforge_publish_reviewed(project_id_test,slug_test,revision_test + interval '1 second');
    if result_doc->>'slug' is distinct from slug_test or result_doc->'is_live' is distinct from 'true'::jsonb then raise exception 'Reviewed publish failed'; end if;
    if public.siteforge_get_public(slug_test) is distinct from safe_doc then raise exception 'Reviewed public payload mismatch'; end if;
    execute 'reset role';
    -- This exception rolls back the entire inner subtransaction, including fixture rows.
    raise exception using errcode='PZ017',message='SiteForge V17 verification complete; roll back fixture';
  exception when sqlstate 'PZ017' then null;
  end;
  if (select count(*) from public.projects)<>before_projects
    or (select count(*) from public.published_sites)<>before_publications
    or (select count(*) from public.site_versions)<>before_versions then raise exception 'Fixture rollback verification failed'; end if;
end;
$test$;
select 'PASS: anonymous privacy, owner and nonowner RLS, stale revision, unreviewed language rejection, reviewed publish; isolated fixture rolled back' as verification;
