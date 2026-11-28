create table if not exists public.portfolio_activity (
  id bigint generated always as identity primary key,
  occurred_at timestamptz not null default now(),
  action text not null check (action in (
    'project.published', 'project.updated', 'project.deleted', 'contacts.updated',
    'profile.updated', 'resume.updated', 'journey.updated', 'specializations.updated'
  )),
  project_title text check (char_length(project_title) <= 160)
);

alter table public.portfolio_activity enable row level security;
revoke all on public.portfolio_activity from public, anon, authenticated;
grant select on public.portfolio_activity to authenticated;
drop policy if exists "Portfolio admin reads activity" on public.portfolio_activity;
create policy "Portfolio admin reads activity" on public.portfolio_activity
  for select to authenticated using ((select public.is_portfolio_admin()));

create or replace function public.record_portfolio_activity()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  previous jsonb;
  current_content jsonb;
  previous_locale jsonb;
  current_locale jsonb;
  locale text;
  actions text[] := '{}';
begin
  if tg_table_name = 'projects' then
    if tg_op = 'DELETE' then
      insert into public.portfolio_activity (action, project_title)
        values ('project.deleted', left(old.title, 160));
    elsif tg_op = 'INSERT' then
      insert into public.portfolio_activity (action, project_title)
        values ('project.published', left(new.title, 160));
    elsif new is distinct from old then
      insert into public.portfolio_activity (action, project_title)
        values ('project.updated', left(new.title, 160));
    end if;
    return null;
  end if;

  if tg_op = 'INSERT' then
    previous := '{}';
  else
    previous := old.content;
  end if;
  current_content := new.content;
  if previous -> 'contacts' is distinct from current_content -> 'contacts' then
    actions := array_append(actions, 'contacts.updated');
  end if;
  if previous -> 'portrait' is distinct from current_content -> 'portrait' then
    actions := array_append(actions, 'profile.updated');
  end if;
  foreach locale in array array['en', 'ru', 'tj'] loop
    previous_locale := coalesce(previous -> 'locales' -> locale, '{}');
    current_locale := coalesce(current_content -> 'locales' -> locale, '{}');
    if previous_locale -> 'resume' is distinct from current_locale -> 'resume' then
      actions := array_append(actions, 'resume.updated');
    end if;
    if previous_locale -> 'entries' is distinct from current_locale -> 'entries' then
      actions := array_append(actions, 'journey.updated');
    end if;
    if previous_locale -> 'expertise' is distinct from current_locale -> 'expertise' then
      actions := array_append(actions, 'specializations.updated');
    end if;
    if (previous_locale - array['resume', 'entries', 'expertise', 'contactIntro']) is distinct from
       (current_locale - array['resume', 'entries', 'expertise', 'contactIntro']) then
      actions := array_append(actions, 'profile.updated');
    end if;
    if previous_locale -> 'contactIntro' is distinct from current_locale -> 'contactIntro' then
      actions := array_append(actions, 'contacts.updated');
    end if;
  end loop;
  insert into public.portfolio_activity (action)
    select distinct unnest(actions);
  return null;
end;
$$;

revoke execute on function public.record_portfolio_activity() from public, anon, authenticated;

drop trigger if exists portfolio_project_activity on public.projects;
create trigger portfolio_project_activity after insert or update or delete on public.projects
  for each row execute function public.record_portfolio_activity();

drop trigger if exists portfolio_content_activity on public.site_content;
create trigger portfolio_content_activity after insert or update of content on public.site_content
  for each row execute function public.record_portfolio_activity();
