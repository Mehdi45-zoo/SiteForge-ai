begin;
-- Owner-only domain requests. A request is NOT a claim on or a routing binding for a domain.
create table public.site_domain_requests(
 project_id uuid primary key references public.projects(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade,
 hostname text not null check(length(hostname) between 4 and 253),
 proof_token uuid not null default gen_random_uuid(),
 updated_at timestamptz not null default now()
);
create index site_domain_requests_owner on public.site_domain_requests(owner_id);
alter table public.site_domain_requests enable row level security;
revoke all on public.site_domain_requests from public,anon,authenticated;
grant select on public.site_domain_requests to authenticated;
create policy "Owner reads domain requests" on public.site_domain_requests for select to authenticated using(owner_id=(select auth.uid()));
-- Atomic, fixed-minute API request limiter; one row per user/action, no website-count cap.
create table public.siteforge_rate_limits(
 user_id uuid not null references auth.users(id) on delete cascade,
 action text not null check(action in ('generate','save','publish','manage','inbox','domain','backup')),
 window_start timestamptz not null,
 hits integer not null check(hits between 1 and 45),
 primary key(user_id,action)
);
alter table public.siteforge_rate_limits enable row level security;
revoke all on public.siteforge_rate_limits from public,anon,authenticated;
create function public.siteforge_take_rate_limit(p_action text)
returns boolean language plpgsql security definer set search_path='' as $$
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
$$;
revoke all on function public.siteforge_take_rate_limit(text) from public,anon,authenticated;
grant execute on function public.siteforge_take_rate_limit(text) to authenticated;
create function public.siteforge_save_domain_request(p_project uuid,p_hostname text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_uid uuid := auth.uid(); v_host text := lower(trim(p_hostname)); v_label text; v_result jsonb;
begin
 if v_uid is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if not public.siteforge_take_rate_limit('domain') then raise exception 'Too many domain requests' using errcode='P0002'; end if;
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
$$;
create function public.siteforge_remove_domain_request(p_project uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then return false; end if;
 if not public.siteforge_take_rate_limit('domain') then raise exception 'Too many domain requests' using errcode='P0002'; end if;
 delete from public.site_domain_requests where project_id=p_project and owner_id=auth.uid();
 return found;
end;
$$;
revoke all on function public.siteforge_save_domain_request(uuid,text),public.siteforge_remove_domain_request(uuid) from public,anon,authenticated;
grant execute on function public.siteforge_save_domain_request(uuid,text),public.siteforge_remove_domain_request(uuid) to authenticated;
-- Only return a generic boolean from the public readiness check; no data or identifiers.
create function public.siteforge_beta_health()
returns boolean language sql stable security invoker set search_path='' as $$
 select to_regclass('public.projects') is not null
    and to_regclass('public.site_domain_requests') is not null
    and to_regclass('public.siteforge_rate_limits') is not null
    and to_regclass('public.siteforge_privacy_requests') is not null
    and to_regclass('public.siteforge_abuse_reports') is not null
    and to_regprocedure('public.siteforge_request_privacy(text,text)') is not null
    and to_regprocedure('public.siteforge_report_publication(text,text)') is not null
    and to_regprocedure('public.siteforge_publish_reviewed(uuid,text,timestamp with time zone)') is not null
    and to_regprocedure('public.siteforge_credit_balance()') is not null
    and to_regprocedure('public.siteforge_get_public(text)') is not null
$$;
revoke all on function public.siteforge_beta_health() from public,anon,authenticated;
grant execute on function public.siteforge_beta_health() to anon,authenticated;

-- Owner-scoped privacy request registry; a request does not itself delete data or accounts.
create table public.siteforge_privacy_requests(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('access','rectification','portability','deletion','objection','complaint')),
 detail text not null default '' check(length(detail)<=600),
 status text not null default 'received' check(status in ('received','reviewing','closed')),
 created_at timestamptz not null default now(),
 closed_at timestamptz
);
create index siteforge_privacy_requests_owner_created on public.siteforge_privacy_requests(user_id,created_at desc);
create unique index siteforge_privacy_one_open on public.siteforge_privacy_requests(user_id,kind) where status in ('received','reviewing');
alter table public.siteforge_privacy_requests enable row level security;
revoke all on public.siteforge_privacy_requests from public,anon,authenticated;
grant select on public.siteforge_privacy_requests to authenticated;
create policy "Account owner views own privacy requests" on public.siteforge_privacy_requests for select to authenticated using(user_id=(select auth.uid()));
-- Public visitors may send a minimal category-only report about an existing publication.
-- No contact email, IP address, or free-form private data is required.
create table public.siteforge_abuse_reports(
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.projects(id) on delete cascade,
 slug text not null check(length(slug) between 3 and 60),
 category text not null check(category in ('impersonation','fraud','privacy','copyright','harmful','other')),
 created_at timestamptz not null default now(),
 status text not null default 'received' check(status in ('received','reviewing','closed'))
);
create index siteforge_abuse_reports_project_date on public.siteforge_abuse_reports(project_id,created_at desc);
create index siteforge_abuse_reports_queue on public.siteforge_abuse_reports(status,created_at);
alter table public.siteforge_abuse_reports enable row level security;
revoke all on public.siteforge_abuse_reports from public,anon,authenticated;
-- These privileged helpers are in a non-exposed schema; public wrappers are invokers.
create schema if not exists siteforge_internal;
revoke all on schema siteforge_internal from public,anon,authenticated;
grant usage on schema siteforge_internal to anon,authenticated;
create function siteforge_internal.request_privacy(p_kind text,p_detail text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_uid uuid:=auth.uid(); v_row public.siteforge_privacy_requests%rowtype;
begin
 if v_uid is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_kind is null or p_kind not in ('access','rectification','portability','deletion','objection','complaint') or p_detail is null or length(p_detail)>600 then raise exception 'Invalid request' using errcode='22023'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_uid::text,21521));
 select * into v_row from public.siteforge_privacy_requests where user_id=v_uid and kind=p_kind and status in ('received','reviewing') limit 1;
 if found then return jsonb_build_object('id',v_row.id,'status',v_row.status,'created_at',v_row.created_at,'duplicate',true); end if;
 if (select count(*) from public.siteforge_privacy_requests where user_id=v_uid and created_at>now()-interval '24 hours')>=6 then return null; end if;
 insert into public.siteforge_privacy_requests(user_id,kind,detail) values(v_uid,p_kind,trim(p_detail)) returning * into v_row;
 return jsonb_build_object('id',v_row.id,'status',v_row.status,'created_at',v_row.created_at,'duplicate',false);
end;
$$;
revoke all on function siteforge_internal.request_privacy(text,text) from public,anon,authenticated;
grant execute on function siteforge_internal.request_privacy(text,text) to authenticated;
create function public.siteforge_request_privacy(p_kind text,p_detail text) returns jsonb language sql security invoker set search_path='' as $$
 select siteforge_internal.request_privacy(p_kind,p_detail)
$$;
revoke all on function public.siteforge_request_privacy(text,text) from public,anon,authenticated;
grant execute on function public.siteforge_request_privacy(text,text) to authenticated;
create function siteforge_internal.report_publication(p_slug text,p_category text)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_pid uuid;
begin
 if p_slug is null or length(p_slug) not between 3 and 60 or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or p_category is null or p_category not in ('impersonation','fraud','privacy','copyright','harmful','other') then return false; end if;
 select project_id into v_pid from public.published_sites where slug=p_slug and is_live=true for update;
 if not found then return false; end if;
 -- Deduplicate the same category for a site within the last hour.
 if exists(select 1 from public.siteforge_abuse_reports where project_id=v_pid and category=p_category and created_at>now()-interval '1 hour') then return true; end if;
 if (select count(*) from public.siteforge_abuse_reports where project_id=v_pid and created_at>now()-interval '24 hours')>=24 then return false; end if;
 insert into public.siteforge_abuse_reports(project_id,slug,category) values(v_pid,p_slug,p_category);
 return true;
end;
$$;
revoke all on function siteforge_internal.report_publication(text,text) from public,anon,authenticated;
grant execute on function siteforge_internal.report_publication(text,text) to anon,authenticated;
create function public.siteforge_report_publication(p_slug text,p_category text) returns boolean language sql security invoker set search_path='' as $$
 select siteforge_internal.report_publication(p_slug,p_category)
$$;
revoke all on function public.siteforge_report_publication(text,text) from public,anon,authenticated;
grant execute on function public.siteforge_report_publication(text,text) to anon,authenticated;
commit;
