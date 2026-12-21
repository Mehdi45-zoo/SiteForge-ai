begin;
-- V22 security hardening: intended for review, not yet applied.
-- No account, project, publication, credit, or payment rows are deleted.
-- Keep existing public RPC signatures; privileged implementations move to the
-- existing private schema, and public entrypoints become SECURITY INVOKER.
-- Confirm siteforge_internal remains outside PostgREST exposed schemas.
alter table public.projects add constraint siteforge_project_name_v22
 check (length(name) between 1 and 80) not valid;
alter table public.projects add constraint siteforge_draft_size_v22
 check (site_data is null or (jsonb_typeof(site_data)='object' and octet_length(site_data::text)<=80000)) not valid;
alter table public.projects validate constraint siteforge_project_name_v22;
alter table public.projects validate constraint siteforge_draft_size_v22;

-- Separate database-level mutation budget. It bounds valid direct RPC/table writes
-- even when the application API is bypassed. No customer website-count limit.
create table siteforge_internal.write_windows(
 user_id uuid not null references auth.users(id) on delete cascade,
 action text not null check(action in ('draft','publication')),
 window_start timestamptz not null,
 hits integer not null check(hits between 1 and 45),
 primary key(user_id,action)
);
alter table siteforge_internal.write_windows enable row level security;
revoke all on siteforge_internal.write_windows from public,anon,authenticated;
create function siteforge_internal.take_write(p_action text)
returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); w timestamptz:=date_trunc('minute',clock_timestamp()); cap integer:=case p_action when 'draft' then 45 when 'publication' then 15 else 0 end; ok boolean;
begin
 if uid is null or cap=0 then return false; end if;
 insert into siteforge_internal.write_windows(user_id,action,window_start,hits) values(uid,p_action,w,1)
 on conflict(user_id,action) do update set
 window_start=greatest(siteforge_internal.write_windows.window_start,excluded.window_start),
 hits=case when siteforge_internal.write_windows.window_start<excluded.window_start then 1 else siteforge_internal.write_windows.hits+1 end
 where siteforge_internal.write_windows.window_start<excluded.window_start or siteforge_internal.write_windows.hits<cap
 returning true into ok;
 return coalesce(ok,false);
end;
$$;
revoke all on function siteforge_internal.take_write(text) from public,anon,authenticated;
create function siteforge_internal.guard_draft_write()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 -- Non-client operator maintenance has no auth.uid(). Direct authenticated
 -- writes and restoration are metered; RLS and ownership remain independent.
 if auth.uid() is not null then
  if new.user_id is distinct from auth.uid() then raise exception 'Project owner mismatch' using errcode='42501'; end if;
  if not siteforge_internal.take_write('draft') then raise exception 'Draft write limit reached' using errcode='P0002'; end if;
  -- Preserve optimistic revision checks even for direct client writes.
  if tg_op='UPDATE' then
   if new.updated_at<=old.updated_at then new.updated_at:=greatest(clock_timestamp(),old.updated_at+interval '1 microsecond'); end if;
  end if;
 end if;
 return new;
end;
$$;
revoke all on function siteforge_internal.guard_draft_write() from public,anon,authenticated;
create trigger siteforge_draft_write_v22 before insert or update on public.projects
 for each row execute function siteforge_internal.guard_draft_write();

-- Safe projection of known string/boolean fields. Unknown nested properties and
-- malformed non-scalar values are not returned to anonymous consumers.
create function siteforge_internal.pick_scalars(doc jsonb, strings text[], bools text[] default array[]::text[])
returns jsonb language sql immutable security invoker set search_path='' as $$
 select coalesce(jsonb_object_agg(key,value),'{}'::jsonb)
 from jsonb_each(case when jsonb_typeof(doc)='object' then doc else '{}'::jsonb end)
 where (key=any(strings) and jsonb_typeof(value)='string')
    or (key=any(bools) and jsonb_typeof(value)='boolean')
$$;
revoke all on function siteforge_internal.pick_scalars(jsonb,text[],text[]) from public,anon,authenticated;
create function siteforge_internal.public_sections(doc jsonb)
returns jsonb language sql immutable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(
  siteforge_internal.pick_scalars(section,array['type','variant','eyebrow','title','subtitle','body','buttonText','buttonHref'])
  || case when jsonb_typeof(section->'items')='array' then jsonb_build_object('items',(
    select coalesce(jsonb_agg(siteforge_internal.pick_scalars(item,array['title','description']) order by n),'[]'::jsonb)
    from jsonb_array_elements(section->'items') with ordinality as i(item,n)
    where n<=8 and jsonb_typeof(item)='object'
   )) else '{}'::jsonb end
  order by ord),'[]'::jsonb)
 from jsonb_array_elements(case when jsonb_typeof(doc)='array' then doc else '[]'::jsonb end) with ordinality as s(section,ord)
 where ord<=12 and jsonb_typeof(section)='object'
$$;
revoke all on function siteforge_internal.public_sections(jsonb) from public,anon,authenticated;
create function siteforge_internal.public_document(doc jsonb)
returns jsonb language sql immutable security invoker set search_path='' as $$
 select case when jsonb_typeof(doc) is distinct from 'object' or octet_length(doc::text)>60000 then null else
  siteforge_internal.pick_scalars(doc,array['siteName','businessType','description','templateId','language'],array['contactForm'])
  || case when jsonb_typeof(doc->'theme')='object' then jsonb_build_object('theme',siteforge_internal.pick_scalars(doc->'theme',array['primary','background','text','accent'])) else '{}'::jsonb end
  || case when jsonb_typeof(doc->'design')='object' then jsonb_build_object('design',siteforge_internal.pick_scalars(doc->'design',array['layout','typography','visual','style','navigation','brandMark','spacing'])) else '{}'::jsonb end
  || case when jsonb_typeof(doc->'sections')='array' then jsonb_build_object('sections',siteforge_internal.public_sections(doc->'sections')) else '{}'::jsonb end
  || case when jsonb_typeof(doc->'translation')='object' and doc->'translation'->'enabled'='true'::jsonb then jsonb_build_object('translation',
    siteforge_internal.pick_scalars(doc->'translation',array['language','siteName','businessType','description'],array['enabled'])
    || case when jsonb_typeof(doc->'translation'->'sections')='array' then jsonb_build_object('sections',siteforge_internal.public_sections(doc->'translation'->'sections')) else '{}'::jsonb end
  ) else '{}'::jsonb end
 end
$$;
revoke all on function siteforge_internal.public_document(jsonb) from public,anon,authenticated;

alter function public.siteforge_credit_balance() set schema siteforge_internal;
revoke all on function siteforge_internal.siteforge_credit_balance() from public,anon,authenticated;
alter function public.siteforge_get_public(text) set schema siteforge_internal;
revoke all on function siteforge_internal.siteforge_get_public(text) from public,anon,authenticated;
alter function public.siteforge_publish(uuid,text) set schema siteforge_internal;
revoke all on function siteforge_internal.siteforge_publish(uuid,text) from public,anon,authenticated;
alter function public.siteforge_publish_reviewed(uuid,text,timestamp with time zone) set schema siteforge_internal;
revoke all on function siteforge_internal.siteforge_publish_reviewed(uuid,text,timestamp with time zone) from public,anon,authenticated;
alter function public.siteforge_record_load(text) set schema siteforge_internal;
revoke all on function siteforge_internal.siteforge_record_load(text) from public,anon,authenticated;
alter function public.siteforge_remove_domain_request(uuid) set schema siteforge_internal;
revoke all on function siteforge_internal.siteforge_remove_domain_request(uuid) from public,anon,authenticated;
alter function public.siteforge_restore_version(uuid,uuid) set schema siteforge_internal;
revoke all on function siteforge_internal.siteforge_restore_version(uuid,uuid) from public,anon,authenticated;
alter function public.siteforge_save_domain_request(uuid,text) set schema siteforge_internal;
revoke all on function siteforge_internal.siteforge_save_domain_request(uuid,text) from public,anon,authenticated;
alter function public.siteforge_submit_inquiry(text,text,text,text) set schema siteforge_internal;
revoke all on function siteforge_internal.siteforge_submit_inquiry(text,text,text,text) from public,anon,authenticated;
alter function public.siteforge_take_rate_limit(text) set schema siteforge_internal;
revoke all on function siteforge_internal.siteforge_take_rate_limit(text) from public,anon,authenticated;
alter function public.siteforge_unpublish(uuid) set schema siteforge_internal;
revoke all on function siteforge_internal.siteforge_unpublish(uuid) from public,anon,authenticated;

CREATE OR REPLACE FUNCTION siteforge_internal.siteforge_credit_balance()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid := auth.uid();
today_et date := timezone('America/New_York',now())::date;
month_et date := date_trunc('month',timezone('America/New_York',now()))::date;
d integer;
m integer;
begin
  if uid is null then return null; end if;
  select coalesce(sum(daily_credits),0)::integer into d from public.generation_usage where user_id=uid and credit_day=today_et;
  select coalesce(sum(monthly_credits),0)::integer into m from public.generation_usage where user_id=uid and credit_month=month_et;
  return jsonb_build_object('daily_limit',3,'monthly_limit',10,'daily_remaining',greatest(0,3-d),'monthly_remaining',greatest(0,10-m),'daily_reset',((today_et+1)::timestamp at time zone 'America/New_York'),'monthly_reset',((month_et+interval '1 month')::timestamp at time zone 'America/New_York'),'plan','free');
end;
$function$;
grant execute on function siteforge_internal.siteforge_credit_balance() to authenticated;
create function public.siteforge_credit_balance() returns jsonb language sql volatile security invoker set search_path='' as $$
 select siteforge_internal.siteforge_credit_balance()
$$;
revoke all on function public.siteforge_credit_balance() from public,anon,authenticated;
grant execute on function public.siteforge_credit_balance() to authenticated;

CREATE OR REPLACE FUNCTION siteforge_internal.siteforge_get_public(p_slug text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select siteforge_internal.public_document(site_data)
 from public.published_sites where slug=p_slug and is_live=true and length(p_slug) between 3 and 60
$function$;
grant execute on function siteforge_internal.siteforge_get_public(text) to anon,authenticated;
create function public.siteforge_get_public(p_slug text) returns jsonb language sql stable security invoker set search_path='' as $$
 select siteforge_internal.siteforge_get_public(p_slug)
$$;
revoke all on function public.siteforge_get_public(text) from public,anon,authenticated;
grant execute on function public.siteforge_get_public(text) to anon,authenticated;

CREATE OR REPLACE FUNCTION siteforge_internal.siteforge_publish(p_project uuid, p_slug text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid := auth.uid();
draft jsonb;
stamp timestamptz := now();
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_slug) not between 3 and 60 then raise exception 'Invalid address'; end if;
 select site_data into draft from public.projects where id=p_project and user_id=uid for update;
 if not found or draft is null then raise exception 'Project not found'; end if;
 if octet_length(draft::text)>60000 then raise exception 'Website too large'; end if;
 if jsonb_typeof(draft)<>'object' then raise exception 'Invalid website'; end if;
 -- The owner can retain or deliberately change the public address.
 insert into public.published_sites(project_id,owner_id,slug,site_data,published_at,is_live)
 values(p_project,uid,p_slug,draft,stamp,true)
 on conflict(project_id) do update set slug=excluded.slug,site_data=excluded.site_data,published_at=excluded.published_at,is_live=true;
 insert into public.site_versions(project_id,owner_id,site_data,created_at) values(p_project,uid,draft,stamp);
 return jsonb_build_object('slug',p_slug,'is_live',true,'published_at',stamp);
end;
$function$;

CREATE OR REPLACE FUNCTION siteforge_internal.siteforge_publish_reviewed(p_project uuid, p_slug text, p_expected timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare stamp timestamptz; draft jsonb;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select updated_at,site_data into stamp,draft from public.projects
 where id=p_project and user_id=auth.uid() for update;
 if not found then raise exception 'Project not found'; end if;
 if p_expected is null or stamp is distinct from p_expected then
  raise exception using errcode='40001',message='Draft revision changed';
 end if;
 if draft ? 'translation' and draft->'translation'->'enabled' is distinct from 'true'::jsonb then
  raise exception 'Review or remove the alternate draft';
 end if;
 if not siteforge_internal.take_write('publication') then raise exception 'Publication write limit reached' using errcode='P0002'; end if;
 return siteforge_internal.siteforge_publish(p_project,p_slug);
end;
$function$;
grant execute on function siteforge_internal.siteforge_publish_reviewed(uuid,text,timestamp with time zone) to authenticated;
create function public.siteforge_publish_reviewed(p_project uuid, p_slug text, p_expected timestamp with time zone) returns jsonb language sql volatile security invoker set search_path='' as $$
 select siteforge_internal.siteforge_publish_reviewed(p_project,p_slug,p_expected)
$$;
revoke all on function public.siteforge_publish_reviewed(uuid,text,timestamp with time zone) from public,anon,authenticated;
grant execute on function public.siteforge_publish_reviewed(uuid,text,timestamp with time zone) to authenticated;

CREATE OR REPLACE FUNCTION siteforge_internal.siteforge_record_load(p_slug text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare pub public.published_sites%rowtype;
begin
 if p_slug is null or length(p_slug) not between 3 and 60 then return false; end if;
 select * into pub from public.published_sites where slug=p_slug and is_live=true;
 if not found then return false; end if;
 insert into public.site_page_loads(project_id,owner_id,day,page_loads) values(pub.project_id,pub.owner_id,timezone('America/New_York',now())::date,1)
 on conflict(project_id,day) do update set page_loads=least(public.site_page_loads.page_loads+1,100000)
 where public.site_page_loads.page_loads<100000;
 return true;
end;
$function$;
grant execute on function siteforge_internal.siteforge_record_load(text) to anon,authenticated;
create function public.siteforge_record_load(p_slug text) returns boolean language sql volatile security invoker set search_path='' as $$
 select siteforge_internal.siteforge_record_load(p_slug)
$$;
revoke all on function public.siteforge_record_load(text) from public,anon,authenticated;
grant execute on function public.siteforge_record_load(text) to anon,authenticated;

CREATE OR REPLACE FUNCTION siteforge_internal.siteforge_remove_domain_request(p_project uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if auth.uid() is null then return false; end if;
 if not siteforge_internal.siteforge_take_rate_limit('domain') then raise exception 'Too many domain requests' using errcode='P0002'; end if;
 delete from public.site_domain_requests where project_id=p_project and owner_id=auth.uid();
 return found;
end;
$function$;
grant execute on function siteforge_internal.siteforge_remove_domain_request(uuid) to authenticated;
create function public.siteforge_remove_domain_request(p_project uuid) returns boolean language sql volatile security invoker set search_path='' as $$
 select siteforge_internal.siteforge_remove_domain_request(p_project)
$$;
revoke all on function public.siteforge_remove_domain_request(uuid) from public,anon,authenticated;
grant execute on function public.siteforge_remove_domain_request(uuid) to authenticated;

CREATE OR REPLACE FUNCTION siteforge_internal.siteforge_restore_version(p_project uuid, p_version uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare draft jsonb;
begin
 if auth.uid() is null then return false; end if;
 perform 1 from public.projects where id=p_project and user_id=auth.uid() for update;
 if not found then return false; end if;
 select site_data into draft from public.site_versions where id=p_version and project_id=p_project and owner_id=auth.uid();
 if not found then return false; end if;
 if not siteforge_internal.take_write('publication') then raise exception 'Publication write limit reached' using errcode='P0002'; end if;
 update public.projects set site_data=draft,name=left(coalesce(draft->>'siteName','Restored website'),80),updated_at=now() where id=p_project and user_id=auth.uid();
 return found;
end;
$function$;
grant execute on function siteforge_internal.siteforge_restore_version(uuid,uuid) to authenticated;
create function public.siteforge_restore_version(p_project uuid, p_version uuid) returns boolean language sql volatile security invoker set search_path='' as $$
 select siteforge_internal.siteforge_restore_version(p_project,p_version)
$$;
revoke all on function public.siteforge_restore_version(uuid,uuid) from public,anon,authenticated;
grant execute on function public.siteforge_restore_version(uuid,uuid) to authenticated;

CREATE OR REPLACE FUNCTION siteforge_internal.siteforge_save_domain_request(p_project uuid, p_hostname text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_uid uuid := auth.uid(); v_host text := lower(trim(p_hostname)); v_label text; v_result jsonb;
begin
 if v_uid is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if not siteforge_internal.siteforge_take_rate_limit('domain') then raise exception 'Too many domain requests' using errcode='P0002'; end if;
 if v_host is null or length(v_host) not between 4 and 243 or v_host !~ '^[a-z0-9.-]+\.[a-z]{2,63}$' or v_host ~ '(^|\.)(localhost|local|test|invalid|example|internal|onion|arpa)$' or v_host ~ '(^|\.)vercel\.app$' then raise exception 'Invalid hostname' using errcode='22023'; end if;
 foreach v_label in array string_to_array(v_host,'.') loop
  if length(v_label) not between 1 and 63 or v_label !~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?$' then raise exception 'Invalid hostname' using errcode='22023'; end if;
 end loop;
 perform 1 from public.projects where id=p_project and user_id=v_uid for update;
 if not found then raise exception 'Project not found' using errcode='42501'; end if;
 insert into public.site_domain_requests(project_id,owner_id,hostname) values(p_project,v_uid,v_host)
 on conflict(project_id) do update set hostname=excluded.hostname,
 proof_token=case when public.site_domain_requests.hostname=excluded.hostname then public.site_domain_requests.proof_token else excluded.proof_token end,
 updated_at=now()
 where public.site_domain_requests.owner_id=v_uid
 returning jsonb_build_object('hostname',hostname,'proof_token',proof_token,'updated_at',updated_at) into v_result;
 if v_result is null then raise exception 'Project not found' using errcode='42501'; end if;
 return v_result;
end;
$function$;
grant execute on function siteforge_internal.siteforge_save_domain_request(uuid,text) to authenticated;
create function public.siteforge_save_domain_request(p_project uuid, p_hostname text) returns jsonb language sql volatile security invoker set search_path='' as $$
 select siteforge_internal.siteforge_save_domain_request(p_project,p_hostname)
$$;
revoke all on function public.siteforge_save_domain_request(uuid,text) from public,anon,authenticated;
grant execute on function public.siteforge_save_domain_request(uuid,text) to authenticated;

CREATE OR REPLACE FUNCTION siteforge_internal.siteforge_submit_inquiry(p_slug text, p_name text, p_email text, p_message text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare pub public.published_sites%rowtype;
begin
 if p_slug is null or length(p_slug) not between 3 and 60 then return false; end if;
 if p_name is null or length(trim(p_name)) not between 1 and 100 or p_email is null or length(trim(p_email)) not between 3 and 254 or position('@' in p_email)<2 or p_message is null or length(trim(p_message)) not between 5 and 2000 then return false; end if;
 select * into pub from public.published_sites where slug=p_slug and is_live=true and site_data->'contactForm'='true'::jsonb for update;
 if not found then return false; end if;
 if (select count(*) from public.site_inquiries where project_id=pub.project_id and created_at>now()-interval '24 hours')>=20 then return false; end if;
 insert into public.site_inquiries(project_id,owner_id,sender_name,sender_email,message) values(pub.project_id,pub.owner_id,trim(p_name),trim(p_email),trim(p_message));
 return true;
end;
$function$;
grant execute on function siteforge_internal.siteforge_submit_inquiry(text,text,text,text) to anon,authenticated;
create function public.siteforge_submit_inquiry(p_slug text, p_name text, p_email text, p_message text) returns boolean language sql volatile security invoker set search_path='' as $$
 select siteforge_internal.siteforge_submit_inquiry(p_slug,p_name,p_email,p_message)
$$;
revoke all on function public.siteforge_submit_inquiry(text,text,text,text) from public,anon,authenticated;
grant execute on function public.siteforge_submit_inquiry(text,text,text,text) to anon,authenticated;

CREATE OR REPLACE FUNCTION siteforge_internal.siteforge_take_rate_limit(p_action text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_uid uuid := auth.uid();
 v_window timestamptz := date_trunc('minute',clock_timestamp());
 v_limit integer := case p_action when 'generate' then 15 when 'save' then 45 when 'publish' then 15 when 'manage' then 30 when 'inbox' then 45 when 'domain' then 10 when 'backup' then 5 else 0 end;
 v_ok boolean;
begin
 if v_uid is null or v_limit=0 then return false; end if;
 insert into public.siteforge_rate_limits(user_id,action,window_start,hits) values(v_uid,p_action,v_window,1)
 on conflict(user_id,action) do update set
 window_start=greatest(public.siteforge_rate_limits.window_start,excluded.window_start),
 hits=case when public.siteforge_rate_limits.window_start<excluded.window_start then 1 else public.siteforge_rate_limits.hits+1 end
 where public.siteforge_rate_limits.window_start<excluded.window_start or public.siteforge_rate_limits.hits<v_limit
 returning true into v_ok;
 return coalesce(v_ok,false);
end;
$function$;
grant execute on function siteforge_internal.siteforge_take_rate_limit(text) to authenticated;
create function public.siteforge_take_rate_limit(p_action text) returns boolean language sql volatile security invoker set search_path='' as $$
 select siteforge_internal.siteforge_take_rate_limit(p_action)
$$;
revoke all on function public.siteforge_take_rate_limit(text) from public,anon,authenticated;
grant execute on function public.siteforge_take_rate_limit(text) to authenticated;

CREATE OR REPLACE FUNCTION siteforge_internal.siteforge_unpublish(p_project uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if auth.uid() is null then return false; end if;
 perform 1 from public.projects where id=p_project and user_id=auth.uid() for update;
 if not found then return false; end if;
 -- Takedown must remain available even if the publication budget is exhausted.
 update public.published_sites set is_live=false where project_id=p_project and owner_id=auth.uid() and is_live=true;
 if found then return true; end if;
 return exists(select 1 from public.published_sites where project_id=p_project and owner_id=auth.uid());
end;
$function$;
grant execute on function siteforge_internal.siteforge_unpublish(uuid) to authenticated;
create function public.siteforge_unpublish(p_project uuid) returns boolean language sql volatile security invoker set search_path='' as $$
 select siteforge_internal.siteforge_unpublish(p_project)
$$;
revoke all on function public.siteforge_unpublish(uuid) from public,anon,authenticated;
grant execute on function public.siteforge_unpublish(uuid) to authenticated;

-- Legacy direct unreviewed publication has no public wrapper or client execute grant.
-- Preserve the V21 public readiness contract, and expose a separate generic V22 check.
create function public.siteforge_security_ready() returns boolean
language sql stable security invoker set search_path='' as $$
 select to_regclass('siteforge_internal.write_windows') is not null
  and to_regprocedure('siteforge_internal.public_document(jsonb)') is not null
  and exists(select 1 from pg_catalog.pg_trigger t where t.tgrelid='public.projects'::regclass and t.tgname='siteforge_draft_write_v22' and t.tgenabled<>'D')
  and not exists(select 1 from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.proname like 'siteforge_%' and p.prosecdef
      and (has_function_privilege('anon',p.oid,'execute') or has_function_privilege('authenticated',p.oid,'execute')))
$$;
revoke all on function public.siteforge_security_ready() from public,anon,authenticated;
grant execute on function public.siteforge_security_ready() to anon,authenticated;
commit;
