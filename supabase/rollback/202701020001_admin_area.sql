-- Takes back supabase/migrations/202701020001_admin_area.sql.
-- First remove the ADMIN_ values from the hosting: without them the site uses the texts from the code.
-- Texts and projects saved in the admin area are kept under other names, so nothing written by hand is lost.
-- The bucket portfolio-media also stays: delete it in the storage section when the pictures are not needed.
begin;

alter table if exists public.portfolio_content rename to portfolio_content_kept;
alter table if exists public.portfolio_projects rename to portfolio_projects_kept;

drop table if exists public.admin_browsers, public.admin_sessions, public.admin_challenges, public.admin_used_codes,
  public.admin_attempts, public.admin_login_events, public.admin_passkeys;

-- The rights of the former admin area, as in 202611240001 and 202611280001.
do $$
begin
  if to_regclass('public.site_content') is not null then
    grant insert, update on public.site_content to authenticated;
  end if;
  if to_regclass('public.projects') is not null then
    grant insert, update, delete on public.projects to authenticated;
  end if;
  grant select on public.portfolio_activity to authenticated;
end;
$$;

commit;
