begin;
-- V5 generation_usage migration must already be installed.
alter table public.generation_usage
  add column if not exists credit_day date,
  add column if not exists credit_month date,
  add column if not exists daily_credits integer not null default 0 check (daily_credits between 0 and 3),
  add column if not exists monthly_credits integer not null default 0 check (monthly_credits between 0 and 10);
-- The free beta has a real 3/day + 10/calendar-month entitlement.
-- Paid entitlement is not activated by the pricing preview.
create or replace function public.siteforge_credit_balance()
returns jsonb language plpgsql security definer set search_path='' as $$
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
$$;
revoke all on function public.siteforge_credit_balance() from public,anon;
grant execute on function public.siteforge_credit_balance() to authenticated;
create or replace function public.reserve_siteforge_generation(p_user uuid,p_project uuid,p_action text)
returns uuid language plpgsql security definer set search_path='' as $$
declare new_id uuid;
today_et date := timezone('America/New_York',now())::date;
month_et date := date_trunc('month',timezone('America/New_York',now()))::date;
month_start timestamptz := month_et::timestamp at time zone 'America/New_York';
d integer;
m integer;
cost integer;
debit_daily integer;
begin
  if p_user is null or p_action is null or p_action not in ('create','edit') then return null; end if;
  perform pg_catalog.pg_advisory_xact_lock(914726381);
  -- Additional early-beta operational ceiling; unknown/failed requests count.
  if (select count(*) from public.generation_usage where created_at>=month_start) >= 25 then return null; end if;
  select coalesce(sum(daily_credits),0)::integer into d from public.generation_usage where user_id=p_user and credit_day=today_et;
  select coalesce(sum(monthly_credits),0)::integer into m from public.generation_usage where user_id=p_user and credit_month=month_et;
  cost := case when p_action='create' then 5 else 1 end;
  debit_daily := least(greatest(0,3-d),cost);
  if cost-debit_daily>greatest(0,10-m) then return null; end if;
  insert into public.generation_usage(user_id,project_id,action,model,rate_date,credit_day,credit_month,daily_credits,monthly_credits)
  values(p_user,p_project,p_action,'gpt-6.1-terra',date '2026-12-18',today_et,month_et,debit_daily,cost-debit_daily) returning id into new_id;
  return new_id;
end;
$$;
revoke all on function public.reserve_siteforge_generation(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.reserve_siteforge_generation(uuid,uuid,text) to service_role;

-- Public snapshots are separate from private drafts. Anonymous clients get only
-- the exact published document through the narrow read function.
create table if not exists public.published_sites(
 project_id uuid primary key references public.projects(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade,
 slug text unique not null check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) between 3 and 60),
 site_data jsonb not null,
 published_at timestamptz not null default now(),
 is_live boolean not null default true
);
create table if not exists public.site_versions(
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.projects(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade,
 site_data jsonb not null,
 created_at timestamptz not null default now()
);
create index if not exists site_versions_project_date on public.site_versions(project_id,created_at desc);
alter table public.published_sites enable row level security;
alter table public.site_versions enable row level security;
revoke all on public.published_sites, public.site_versions from public,anon,authenticated;
grant select on public.published_sites, public.site_versions to authenticated;
drop policy if exists "Owner reads published site" on public.published_sites;
create policy "Owner reads published site" on public.published_sites for select to authenticated using (owner_id=auth.uid());
drop policy if exists "Owner reads site versions" on public.site_versions;
create policy "Owner reads site versions" on public.site_versions for select to authenticated using (owner_id=auth.uid());

create or replace function public.siteforge_publish(p_project uuid,p_slug text)
returns jsonb language plpgsql security definer set search_path='' as $$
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
$$;
create or replace function public.siteforge_unpublish(p_project uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then return false; end if;
 update public.published_sites set is_live=false where project_id=p_project and owner_id=auth.uid();
 return found;
end;
$$;
create or replace function public.siteforge_restore_version(p_project uuid,p_version uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare draft jsonb;
begin
 if auth.uid() is null then return false; end if;
 select site_data into draft from public.site_versions where id=p_version and project_id=p_project and owner_id=auth.uid();
 if not found then return false; end if;
 update public.projects set site_data=draft,name=left(coalesce(draft->>'siteName','Restored website'),80),updated_at=now() where id=p_project and user_id=auth.uid();
 return found;
end;
$$;
create or replace function public.siteforge_get_public(p_slug text)
returns jsonb language sql stable security definer set search_path='' as $$
 select site_data from public.published_sites where slug=p_slug and is_live=true
$$;
revoke all on function public.siteforge_publish(uuid,text),public.siteforge_unpublish(uuid),public.siteforge_restore_version(uuid,uuid) from public,anon,authenticated;
grant execute on function public.siteforge_publish(uuid,text),public.siteforge_unpublish(uuid),public.siteforge_restore_version(uuid,uuid) to authenticated;
revoke all on function public.siteforge_get_public(text) from public;
grant execute on function public.siteforge_get_public(text) to anon,authenticated;

-- Opt-in inquiry inbox. No emails are sent; messages are owner-only.
create table if not exists public.site_inquiries(
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.projects(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade,
 sender_name text not null check(length(sender_name) between 1 and 100),
 sender_email text not null check(length(sender_email) between 3 and 254),
 message text not null check(length(message) between 5 and 2000),
 status text not null default 'new' check(status in ('new','reviewed','archived')),
 created_at timestamptz not null default now()
);
create index if not exists site_inquiries_owner_date on public.site_inquiries(owner_id,created_at desc);
create index if not exists site_inquiries_project_date on public.site_inquiries(project_id,created_at desc);
alter table public.site_inquiries enable row level security;
revoke all on public.site_inquiries from public,anon,authenticated;
grant select,delete on public.site_inquiries to authenticated;
grant update(status) on public.site_inquiries to authenticated;
drop policy if exists "Owner reads inquiries" on public.site_inquiries;
create policy "Owner reads inquiries" on public.site_inquiries for select to authenticated using(owner_id=auth.uid());
drop policy if exists "Owner updates inquiries" on public.site_inquiries;
create policy "Owner updates inquiries" on public.site_inquiries for update to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
drop policy if exists "Owner deletes inquiries" on public.site_inquiries;
create policy "Owner deletes inquiries" on public.site_inquiries for delete to authenticated using(owner_id=auth.uid());
create or replace function public.siteforge_submit_inquiry(p_slug text,p_name text,p_email text,p_message text)
returns boolean language plpgsql security definer set search_path='' as $$
declare pub public.published_sites%rowtype;
begin
 if p_name is null or length(trim(p_name)) not between 1 and 100 or p_email is null or length(trim(p_email)) not between 3 and 254 or position('@' in p_email)<2 or p_message is null or length(trim(p_message)) not between 5 and 2000 then return false; end if;
 select * into pub from public.published_sites where slug=p_slug and is_live=true and site_data->>'contactForm'='true' for update;
 if not found then return false; end if;
 if (select count(*) from public.site_inquiries where project_id=pub.project_id and created_at>now()-interval '24 hours')>=20 then return false; end if;
 insert into public.site_inquiries(project_id,owner_id,sender_name,sender_email,message) values(pub.project_id,pub.owner_id,trim(p_name),trim(p_email),trim(p_message));
 return true;
end;
$$;
revoke all on function public.siteforge_submit_inquiry(text,text,text,text) from public;
grant execute on function public.siteforge_submit_inquiry(text,text,text,text) to anon,authenticated;

-- Aggregate page-load events, not unique visitors or traffic attribution.
create table if not exists public.site_page_loads(
 project_id uuid not null references public.projects(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade,
 day date not null,
 page_loads integer not null default 0 check(page_loads>=0),
 primary key(project_id,day)
);
alter table public.site_page_loads enable row level security;
revoke all on public.site_page_loads from public,anon,authenticated;
grant select on public.site_page_loads to authenticated;
drop policy if exists "Owner reads loads" on public.site_page_loads;
create policy "Owner reads loads" on public.site_page_loads for select to authenticated using(owner_id=auth.uid());
create or replace function public.siteforge_record_load(p_slug text)
returns boolean language plpgsql security definer set search_path='' as $$
declare pub public.published_sites%rowtype;
begin
 select * into pub from public.published_sites where slug=p_slug and is_live=true;
 if not found then return false; end if;
 insert into public.site_page_loads(project_id,owner_id,day,page_loads) values(pub.project_id,pub.owner_id,timezone('America/New_York',now())::date,1)
 on conflict(project_id,day) do update set page_loads=least(public.site_page_loads.page_loads+1,100000);
 return true;
end;
$$;
revoke all on function public.siteforge_record_load(text) from public;
grant execute on function public.siteforge_record_load(text) to anon,authenticated;
commit;
