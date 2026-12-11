-- Accounts and projects for RAS.
-- Every row belongs to one user, and RLS lets each user reach only their own rows.

-- Profiles: the username shown in the app and the contact email from My Account.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  email text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index profiles_username_key on public.profiles (lower(username));

alter table public.profiles enable row level security;

create policy "Users read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- The username cannot be changed from the app: only the email column is writable.
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (email) on public.profiles to authenticated;

-- A profile is made with each new user, from the username given at Register.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'username', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Projects: one row per project, with its saved module results and draft as JSON
-- in the same shapes the app's domain uses.
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  score integer,
  modules jsonb not null default '[]'::jsonb check (jsonb_typeof(modules) = 'array'),
  draft jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_owner_id_created_at_idx on public.projects (owner_id, created_at desc);

alter table public.projects enable row level security;

create policy "Users read their own projects"
  on public.projects for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Users add their own projects"
  on public.projects for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Users update their own projects"
  on public.projects for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "Users delete their own projects"
  on public.projects for delete to authenticated
  using ((select auth.uid()) = owner_id);

revoke all on public.projects from anon;

-- Keep updated_at current on both tables.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();
