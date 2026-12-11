-- Setup 27: anonymizing a student removes every personal detail.
-- Before, the student's name and email stayed in the sent-emails log, the
-- payment kept a link to the receipt picture, and the devices list kept the
-- phone/PC names. (The receipt files themselves are deleted by the site.)
-- Safe to run more than once.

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
  update public.payments
     set phone = '', city = '', address = '', reference = '', full_name = '', bac_track = '', receipt_path = null
   where user_id = target;
  delete from public.certificates where user_id = target;
  if to_regclass('public.student_notes') is not null then
    execute 'delete from public.student_notes where student_id = $1' using target;
    execute 'delete from public.student_tags where student_id = $1' using target;
  end if;
  if to_regclass('public.student_devices') is not null then
    execute 'delete from public.student_devices where user_id = $1' using target;
    execute 'delete from public.student_sessions where user_id = $1' using target;
  end if;
  if to_regclass('public.email_log') is not null then
    execute 'update public.email_log set to_email = $2, to_name = '''', html = '''', error = '''' where user_id = $1' using target, alias;
  end if;
end;
$$;

revoke execute on function public.anonymize_student(uuid) from public, anon;
grant execute on function public.anonymize_student(uuid) to authenticated;

-- The web-request tool (pg_net) is only used by the email timer, which runs
-- with full rights. Visitors and students don't need to reach it.
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'net') then
    revoke usage on schema net from anon, authenticated;
    revoke all on all functions in schema net from anon, authenticated;
  end if;
end;
$$;
