-- Setup 25: one student account, at most 2 devices, one signed-in device at a time.
--
-- * Each browser gets a random device id (a cookie set by the site).
-- * A student account can be used on 2 devices (e.g. phone + PC). A 3rd device
--   is blocked until the student removes one (allowed once every 30 days) or
--   an admin clears the student's devices.
-- * Only the most recent sign-in stays signed in: signing in on another device
--   signs the older one out.
-- Admins are never limited. Safe to run more than once.

create table if not exists public.student_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  device_id text not null check (char_length(device_id) between 8 and 64),
  label text not null default '' check (char_length(label) <= 80),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique (user_id, device_id)
);

-- The one session allowed to use the account, and when the student last removed a device.
create table if not exists public.student_sessions (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  session_id text,
  signed_in_at timestamptz,
  device_removed_at timestamptz
);

alter table public.student_devices enable row level security;
alter table public.student_sessions enable row level security;

drop policy if exists "Students read own devices" on public.student_devices;
create policy "Students read own devices" on public.student_devices for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "Admins delete devices" on public.student_devices;
create policy "Admins delete devices" on public.student_devices for delete to authenticated
  using ((select public.is_admin()));

drop policy if exists "Students read own session" on public.student_sessions;
create policy "Students read own session" on public.student_sessions for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

revoke all on public.student_devices, public.student_sessions from anon;
grant select, delete on public.student_devices to authenticated;
grant select on public.student_sessions to authenticated;

-- Called on each student page. Returns 'ok', 'limit' (3rd device) or 'replaced'
-- (the account was signed in on another device after this one).
-- The session id and sign-in time come from the verified token, not from the caller.
create or replace function public.device_gate(p_device text, p_label text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  claims jsonb := (select auth.jwt());
  sid text := claims ->> 'session_id';
  signed timestamptz;
  cur public.student_sessions;
begin
  if me is null then return 'ok'; end if;
  if public.is_admin() then return 'ok'; end if;
  if p_device is null or char_length(p_device) not between 8 and 64 then return 'ok'; end if;

  -- The device.
  update public.student_devices
     set last_seen_at = now(), label = left(coalesce(p_label, ''), 80)
   where user_id = me and device_id = p_device;
  if not found then
    perform pg_advisory_xact_lock(hashtext(me::text));
    if (select count(*) from public.student_devices where user_id = me) >= 2 then
      return 'limit';
    end if;
    insert into public.student_devices (user_id, device_id, label)
    values (me, p_device, left(coalesce(p_label, ''), 80))
    on conflict (user_id, device_id) do nothing;
  end if;

  -- The session: the latest sign-in wins.
  if sid is null then return 'ok'; end if;
  signed := coalesce(
    (select to_timestamp(min((a ->> 'timestamp')::bigint))
       from jsonb_array_elements(coalesce(claims -> 'amr', '[]'::jsonb)) a
      where a ? 'timestamp'),
    to_timestamp((claims ->> 'iat')::bigint)
  );
  select * into cur from public.student_sessions where user_id = me for update;
  if not found then
    insert into public.student_sessions (user_id, session_id, signed_in_at) values (me, sid, signed)
    on conflict (user_id) do update set session_id = excluded.session_id, signed_in_at = excluded.signed_in_at;
    return 'ok';
  end if;
  if cur.session_id is null or cur.session_id = sid or signed >= coalesce(cur.signed_in_at, '-infinity') then
    update public.student_sessions set session_id = sid, signed_in_at = signed where user_id = me;
    return 'ok';
  end if;
  return 'replaced';
end;
$$;

-- A student removes one of their devices: once every 30 days.
-- Returns 'ok' or 'wait:<date the next removal is allowed>'.
create or replace function public.remove_my_device(p_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  last_removed timestamptz;
begin
  if me is null then raise exception 'Not allowed' using errcode = '42501'; end if;
  select device_removed_at into last_removed from public.student_sessions where user_id = me;
  if last_removed is not null and last_removed > now() - interval '30 days' then
    return 'wait:' || to_char(last_removed + interval '30 days', 'YYYY-MM-DD');
  end if;
  delete from public.student_devices where id = p_id and user_id = me;
  if not found then return 'ok'; end if;
  insert into public.student_sessions (user_id, device_removed_at) values (me, now())
  on conflict (user_id) do update set device_removed_at = now();
  return 'ok';
end;
$$;

-- An admin clears a student's devices (e.g. new phone); also resets the 30-day wait.
create or replace function public.admin_clear_devices(p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'Not allowed' using errcode = '42501'; end if;
  delete from public.student_devices where user_id = p_user;
  update public.student_sessions set device_removed_at = null where user_id = p_user;
end;
$$;

revoke all on function public.device_gate(text, text) from public, anon;
revoke all on function public.remove_my_device(uuid) from public, anon;
revoke all on function public.admin_clear_devices(uuid) from public, anon;
grant execute on function public.device_gate(text, text) to authenticated;
grant execute on function public.remove_my_device(uuid) to authenticated;
grant execute on function public.admin_clear_devices(uuid) to authenticated;
