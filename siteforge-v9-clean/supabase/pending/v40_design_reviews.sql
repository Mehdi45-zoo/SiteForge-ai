-- Pending V40 proposal. Apply only after hosted staging acceptance.
begin;
create table public.site_design_reviews (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.projects(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade,
 reviewer_id uuid not null references auth.users(id) on delete cascade,
 site_data jsonb not null,
 site_name text generated always as (site_data->>'siteName') stored,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '7 days',
 unique(project_id,reviewer_id),
 check(owner_id<>reviewer_id),
 check(jsonb_typeof(site_data)='object' and octet_length(site_data::text)<=60000),
 check(site_name is not null and length(site_name) between 1 and 80),
 check(expires_at>created_at)
);
alter table public.site_design_reviews enable row level security;
revoke all on public.site_design_reviews from public,anon,authenticated;
grant select,delete on public.site_design_reviews to authenticated;
grant insert(project_id,reviewer_id) on public.site_design_reviews to authenticated;
create index site_design_reviews_owner_idx on public.site_design_reviews(owner_id,created_at desc);
create index site_design_reviews_reviewer_idx on public.site_design_reviews(reviewer_id,expires_at,created_at desc);
create function siteforge_internal.prepare_design_review()
returns trigger language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); doc jsonb;
begin
 if uid is null or new.reviewer_id is null or new.reviewer_id=uid then
  raise exception 'Review unavailable' using errcode='42501';
 end if;
 -- Serialize review creation per owner to bound snapshot storage.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid::text,4027));
 if (select count(*) from public.site_design_reviews where owner_id=uid)>=50 then
  raise exception 'Review capacity reached; remove an earlier share' using errcode='P0002';
 end if;
 if not siteforge_internal.take_write('draft') then raise exception 'Review rate limit reached' using errcode='P0002'; end if;
 select site_data into doc from public.projects where id=new.project_id and user_id=uid;
 if doc is null then raise exception 'Review unavailable' using errcode='42501'; end if;
 new.site_data:=siteforge_internal.public_document(doc-'translation'-'contactForm');
 if new.site_data is null then raise exception 'Review unavailable' using errcode='42501'; end if;
 new.owner_id:=uid;
 new.created_at:=clock_timestamp();
 new.expires_at:=new.created_at+interval '7 days';
 return new;
end;
$$;
revoke all on function siteforge_internal.prepare_design_review() from public,anon,authenticated;
create trigger siteforge_prepare_review before insert on public.site_design_reviews
 for each row execute function siteforge_internal.prepare_design_review();
create policy review_select on public.site_design_reviews for select to authenticated
 using (owner_id=(select auth.uid()) or (reviewer_id=(select auth.uid()) and expires_at>now()));
create policy review_insert on public.site_design_reviews for insert to authenticated
 with check (owner_id=(select auth.uid()) and exists(select 1 from public.projects p where p.id=project_id and p.user_id=(select auth.uid())));
create policy review_delete on public.site_design_reviews for delete to authenticated
 using (owner_id=(select auth.uid()) or (reviewer_id=(select auth.uid()) and expires_at>now()));
commit;
