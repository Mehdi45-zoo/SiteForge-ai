-- Optional V16 database hardening. Apply after the V7 publishing migration.
-- No data deletion, no RLS change, no new public table grants.
begin;
create or replace function public.siteforge_get_public(p_slug text)
returns jsonb language sql stable security definer set search_path='' as $$
 select case when site_data->'translation'->'enabled' = 'true'::jsonb
  then site_data else site_data - 'translation' end
 from public.published_sites where slug=p_slug and is_live=true
$$;
revoke all on function public.siteforge_get_public(text) from public;
grant execute on function public.siteforge_get_public(text) to anon,authenticated;

create or replace function public.siteforge_publish_reviewed(p_project uuid,p_slug text,p_expected timestamptz)
returns jsonb language plpgsql security definer set search_path='' as $$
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
 return public.siteforge_publish(p_project,p_slug);
end;
$$;
revoke all on function public.siteforge_publish_reviewed(uuid,text,timestamptz) from public,anon,authenticated;
grant execute on function public.siteforge_publish_reviewed(uuid,text,timestamptz) to authenticated;
-- Remove direct access to the legacy unreviewed publish RPC. The reviewed
-- security-definer function can still call its owner-owned implementation.
revoke all on function public.siteforge_publish(uuid,text) from public,anon,authenticated;
commit;

