-- Level UP 2BAC: user profiles and roles.
-- Every account in auth.users gets one row in public.profiles.
-- New accounts are always students; admins are promoted manually (see README).

create type public.user_role as enum ('student', 'admin');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role public.user_role not null default 'student',
  locale text not null default 'fr' check (locale in ('fr', 'ar', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'One row per account. Role decides student or admin access.';

-- True when the signed-in user is an admin. SECURITY DEFINER so it can read
-- profiles without recursing through the RLS policies below.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Create the profile when someone signs up. full_name and locale come from
-- the sign-up form (options.data); role is never taken from the client.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_locale text := coalesce(new.raw_user_meta_data ->> 'locale', 'fr');
begin
  if requested_locale not in ('fr', 'ar', 'en') then
    requested_locale := 'fr';
  end if;

  insert into public.profiles (id, email, full_name, locale)
  values (
    new.id,
    new.email,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120),
    requested_locale
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Row level security: students see and edit only themselves; admins see everyone.
alter table public.profiles enable row level security;

create policy "Read own profile or any profile as admin"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Update own profile"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Column-level guard: signed-in users may only change their name and language.
-- role and email can only be changed with the service role or SQL.
revoke update on public.profiles from authenticated, anon;
grant update (full_name, locale) on public.profiles to authenticated;
revoke insert, delete on public.profiles from authenticated, anon;
