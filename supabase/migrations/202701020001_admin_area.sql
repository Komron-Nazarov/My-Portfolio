-- Storage for the admin area. Safe to run more than once: nothing that exists is deleted or overwritten.
-- The way back is supabase/rollback/202701020001_admin_area.sql.
--
-- Every table below is closed for browsers: row level security is on, there are no policies and no grants for
-- anon and authenticated. Only the server of the site works with them, with the service key.
-- The texts and projects of the former admin area (site_content, projects) stay as they are and are not read any more.
begin;

-- Texts of the site. It starts empty, so the site shows the texts from the code until the first save.
create table if not exists public.portfolio_content (
  id smallint primary key check (id = 1),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  revision integer not null check (revision > 0),
  updated_at timestamptz not null default now()
);

-- source: the project in the code that the row changes or hides; empty for a project added in the admin area.
create table if not exists public.portfolio_projects (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  source text unique,
  hidden boolean not null default false,
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  revision integer not null check (revision > 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_activity (
  id bigint generated always as identity primary key,
  occurred_at timestamptz not null default now(),
  action text not null check (action in (
    'project.published', 'project.updated', 'project.deleted', 'contacts.updated',
    'profile.updated', 'resume.updated', 'journey.updated', 'specializations.updated'
  )),
  project_title text check (char_length(project_title) <= 160)
);

-- Public keys of the devices. A public key does not let anybody sign in.
create table if not exists public.admin_passkeys (
  id uuid primary key,
  credential_id text not null unique check (char_length(credential_id) <= 1400),
  public_key text not null,
  counter bigint not null default 0 check (counter >= 0),
  transports text[] not null default '{}',
  name text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

-- Only SHA-256 of the tokens; the tokens themselves are in the cookies of the browser.
create table if not exists public.admin_sessions (
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  passkey_id uuid not null references public.admin_passkeys (id) on delete cascade,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now(),
  confirmed_at timestamptz not null default now(),
  confirmed_again boolean not null default false,
  expires_at timestamptz not null
);

create table if not exists public.admin_browsers (
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  passkey_id uuid not null references public.admin_passkeys (id) on delete cascade,
  expires_at timestamptz not null
);

-- One-time requests to a device. They live five minutes and are deleted when used.
create table if not exists public.admin_challenges (
  id_hash text primary key check (id_hash ~ '^[0-9a-f]{64}$'),
  challenge text not null,
  purpose text not null check (purpose in ('enter', 'setup', 'confirm', 'add')),
  bound_to text,
  expires_at timestamptz not null
);

create table if not exists public.admin_used_codes (
  code_hash text primary key,
  used_at timestamptz not null default now()
);

-- Attempts of the last day. The key is a code of the visitor address made with secrets, not the address.
create table if not exists public.admin_attempts (
  id bigint generated always as identity primary key,
  key_hash text not null,
  at timestamptz not null default now()
);
create index if not exists admin_attempts_key on public.admin_attempts (key_hash, id desc);
create index if not exists admin_attempts_at on public.admin_attempts (at);

create table if not exists public.admin_login_events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  result text not null check (result in (
    'ok', 'refused', 'too_many', 'first_device', 'device_added', 'device_removed', 'signed_out_everywhere', 'confirmation_refused'
  )),
  device text not null default '' check (char_length(device) <= 80),
  note text not null default '' check (char_length(note) <= 80)
);

do $$
declare
  name text;
begin
  foreach name in array array[
    'portfolio_content', 'portfolio_projects', 'portfolio_activity', 'admin_passkeys', 'admin_sessions', 'admin_browsers',
    'admin_challenges', 'admin_used_codes', 'admin_attempts', 'admin_login_events'
  ] loop
    execute format('alter table public.%I enable row level security', name);
    execute format('revoke all on public.%I from public, anon, authenticated', name);
    execute format('grant select, insert, update, delete on public.%I to service_role', name);
  end loop;

  -- The former admin area wrote to these tables from the browser. Reading stays as it was.
  foreach name in array array['site_content', 'projects'] loop
    if to_regclass('public.' || name) is not null then
      execute format('revoke insert, update, delete on public.%I from anon, authenticated', name);
    end if;
  end loop;
end;
$$;

-- Pictures: a closed bucket with its own limits. The site gives the files out itself.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-media', 'portfolio-media', false, 3145728, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

commit;

-- Check after running. Both answers have to be empty.
-- 1. Tables of the admin area that a browser could reach:
select table_name, grantee, privilege_type from information_schema.role_table_grants
where table_schema = 'public' and grantee in ('anon', 'authenticated')
  and (table_name like 'admin\_%' or table_name in ('portfolio_content', 'portfolio_projects', 'portfolio_activity'));
-- 2. Older storage rules that are not limited to one bucket and so would also open the new one:
select policyname, roles, cmd, qual, with_check from pg_policies
where schemaname = 'storage' and tablename = 'objects' and coalesce(qual, '') || coalesce(with_check, '') not like '%bucket_id%';
