-- Additive migration, safe to run again; no existing projects are changed.
begin;
create table if not exists public.generation_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  project_id uuid,
  action text not null check (action in ('create','edit')),
  model text not null,
  rate_date date not null,
  created_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'reserved' check (status in ('reserved','completed','failed','unknown')),
  provider_request_id text,
  input_tokens bigint check (input_tokens >= 0),
  cached_input_tokens bigint check (cached_input_tokens >= 0 and cached_input_tokens <= input_tokens),
  output_tokens bigint check (output_tokens >= 0),
  reasoning_tokens bigint check (reasoning_tokens >= 0 and reasoning_tokens <= output_tokens),
  rated_usd numeric(14,8) check (rated_usd >= 0),
  reservation_usd numeric(14,8) not null default 0.20 check (reservation_usd > 0)
);
create index if not exists generation_usage_created_idx on public.generation_usage(created_at desc);
create index if not exists generation_usage_user_created_idx on public.generation_usage(user_id,created_at desc);
alter table public.generation_usage enable row level security;
revoke all on public.generation_usage from anon, authenticated;
grant select on public.generation_usage to authenticated;
grant select,insert,update on public.generation_usage to service_role;
drop policy if exists "Read own generation usage" on public.generation_usage;
create policy "Read own generation usage" on public.generation_usage for select to authenticated using (auth.uid()=user_id);

-- Serialize reservations globally so concurrent requests cannot bypass limits.
-- Beta only: maximum 5 requests per user per UTC day, 25 globally per UTC month.
-- Each request reserves USD 0.20, including failed/unknown requests. This is
-- an application-level request ceiling, not a guaranteed provider spend cap.
create or replace function public.reserve_siteforge_generation(p_user uuid,p_project uuid,p_action text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
month_start timestamptz := date_trunc('month', timezone('UTC', now())) at time zone 'UTC';
day_start timestamptz := date_trunc('day', timezone('UTC', now())) at time zone 'UTC';
begin
  if p_user is null or p_action not in ('create','edit') then return null; end if;
  perform pg_catalog.pg_advisory_xact_lock(914726381);
  if (select count(*) from public.generation_usage where created_at>=month_start) >= 25 then return null; end if;
  if (select count(*) from public.generation_usage where user_id=p_user and created_at>=day_start) >= 5 then return null; end if;
  insert into public.generation_usage(user_id,project_id,action,model,rate_date)
  values(p_user,p_project,p_action,'gpt-6.1-terra',date '2026-12-18') returning id into new_id;
  return new_id;
end;
$$;
revoke all on function public.reserve_siteforge_generation(uuid,uuid,text) from public, anon, authenticated;
grant execute on function public.reserve_siteforge_generation(uuid,uuid,text) to service_role;
commit;
