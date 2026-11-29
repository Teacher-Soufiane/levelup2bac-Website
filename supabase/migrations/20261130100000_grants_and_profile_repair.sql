-- Explicit table rights for signed-in users. Supabase usually grants these by
-- default, but some projects don't; without them every profile read fails and
-- sign-in looks like it does nothing. Row level security still decides which
-- rows each user can see or change. Safe to run more than once.

grant usage on schema public to anon, authenticated;

grant select on public.profiles to authenticated;
grant update (full_name, locale) on public.profiles to authenticated;

grant select, insert, update, delete on public.subjects, public.units, public.lessons, public.lesson_materials to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.can_view_content() to anon, authenticated;
grant execute on function public.set_account_active(uuid, boolean) to authenticated;

-- Creates the signed-in user's profile if it is missing (for example, an account
-- made before the profiles table existed). Always as a student.
create or replace function public.ensure_my_profile()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    return;
  end if;
  insert into public.profiles (id, email, full_name, locale)
  select
    u.id,
    u.email,
    left(coalesce(u.raw_user_meta_data ->> 'full_name', ''), 120),
    case when u.raw_user_meta_data ->> 'locale' in ('fr', 'ar', 'en') then u.raw_user_meta_data ->> 'locale' else 'fr' end
  from auth.users u
  where u.id = uid and u.email is not null
  on conflict (id) do nothing;
end;
$$;

revoke execute on function public.ensure_my_profile() from public, anon;
grant execute on function public.ensure_my_profile() to authenticated;
