-- "Manage user" actions for admins: anonymize or delete a student account.
-- Both are SECURITY DEFINER so they can reach the sign-in tables, and both
-- refuse to act on an admin account or on the caller's own account.

create or replace function public.anonymize_student(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  alias text := 'anonymized-' || target::text || '@deleted.invalid';
begin
  if not public.is_admin() then
    raise exception 'Only admins can anonymize accounts' using errcode = '42501';
  end if;
  if target = (select auth.uid()) or exists (select 1 from public.profiles where id = target and role = 'admin') then
    raise exception 'Admin accounts cannot be anonymized here' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles where id = target) then
    raise exception 'Account not found' using errcode = 'P0002';
  end if;

  -- Sign-in: new address, no Google link, no sessions, blocked for good.
  update auth.users
    set email = alias, phone = null, raw_user_meta_data = '{}'::jsonb, banned_until = 'infinity'
    where id = target;
  delete from auth.identities where user_id = target;
  delete from auth.sessions where user_id = target;

  -- Personal details on the site; progress and payment amounts stay for statistics.
  update public.profiles set full_name = '', email = alias, is_active = false where id = target;
  update public.payments set phone = '', city = '', address = '', reference = '' where user_id = target;
  delete from public.certificates where user_id = target;
  if to_regclass('public.student_notes') is not null then
    execute 'delete from public.student_notes where student_id = $1' using target;
    execute 'delete from public.student_tags where student_id = $1' using target;
  end if;
end;
$$;

create or replace function public.delete_student(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can delete accounts' using errcode = '42501';
  end if;
  if target = (select auth.uid()) or exists (select 1 from public.profiles where id = target and role = 'admin') then
    raise exception 'Admin accounts cannot be deleted here' using errcode = '42501';
  end if;
  -- Removing the sign-in account removes the profile and everything linked to it.
  delete from auth.users where id = target;
end;
$$;

revoke execute on function public.anonymize_student(uuid) from public, anon;
revoke execute on function public.delete_student(uuid) from public, anon;
grant execute on function public.anonymize_student(uuid) to authenticated;
grant execute on function public.delete_student(uuid) to authenticated;
