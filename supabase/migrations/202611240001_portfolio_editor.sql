-- Uses the same account and profiles role as the portfolio sign-in flow.
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(lower(auth.jwt() ->> 'email') = 'komron7nazarov@gmail.com', false)
    and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;

create table if not exists public.site_content (
  id smallint primary key check (id = 1),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  revision integer not null check (revision > 0),
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;

create policy "Portfolio content is public"
  on public.site_content for select to anon, authenticated using (true);
create policy "Portfolio admin inserts content"
  on public.site_content for insert to authenticated with check ((select public.is_portfolio_admin()));
create policy "Portfolio admin updates content"
  on public.site_content for update to authenticated
  using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));

alter table public.projects add column if not exists editorial jsonb;
alter table public.projects enable row level security;
grant insert, update, delete on public.projects to authenticated;
create policy "Portfolio admin manages projects"
  on public.projects for all to authenticated
  using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
create policy "Project insertion requires portfolio admin"
  on public.projects as restrictive for insert to public with check ((select public.is_portfolio_admin()));
create policy "Project updates require portfolio admin"
  on public.projects as restrictive for update to public
  using ((select public.is_portfolio_admin())) with check ((select public.is_portfolio_admin()));
create policy "Project deletion requires portfolio admin"
  on public.projects as restrictive for delete to public using ((select public.is_portfolio_admin()));
