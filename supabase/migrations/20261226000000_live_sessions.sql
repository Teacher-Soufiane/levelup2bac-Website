-- Level UP 2BAC: weekly live sessions («الحصص المباشرة»).
--
-- The teacher schedules a live session (title, date and time in Morocco, how
-- long it lasts, and the link of the live: YouTube, Facebook, Google Meet,
-- Zoom, Instagram...). Students see it on the Live page with a countdown; the
-- link is only given to students enrolled in the session's course, unless the
-- teacher opens the session to every student (free lives). After the live the
-- teacher pastes the recording link and it stays on the page.
--
-- An email reminder ("live_reminder", editable in Admin > Emails) goes to the
-- students of the course (every student for an open live) a few hours before
-- the start, if the teacher ticks it.
-- Safe to run more than once.

create table if not exists public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 2000),
  starts_at timestamptz not null,
  duration_minutes integer not null default 60 check (duration_minutes between 10 and 360),
  join_url text not null default '' check (join_url = '' or join_url ~ '^https://[^\s]+$'),
  recording_url text not null default '' check (recording_url = '' or recording_url ~ '^https://[^\s]+$'),
  -- 'enrolled': only students enrolled in the course get the link; 'everyone': every signed-in student.
  audience text not null default 'enrolled' check (audience in ('enrolled', 'everyone')),
  send_reminder boolean not null default true,
  is_published boolean not null default true,
  -- Morocco date and time as the teacher typed them ("20/12/2026", "20:00"), for
  -- the reminder email: the site works them out with up-to-date time-zone rules
  -- (Morocco moved to GMT for good on 20 September 2026).
  date_label text not null default '' check (char_length(date_label) <= 20),
  time_label text not null default '' check (char_length(time_label) <= 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists live_sessions_start_idx on public.live_sessions (starts_at);

alter table public.live_sessions enable row level security;
revoke all on public.live_sessions from anon, authenticated;
-- Admins manage the table directly; students only go through live_sessions_list().
drop policy if exists "Admins manage live sessions" on public.live_sessions;
create policy "Admins manage live sessions" on public.live_sessions for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant select, insert, update, delete on public.live_sessions to authenticated;

-- Live sessions a signed-in user can see: upcoming ones and the last 60 days.
-- The links are empty for a student who may not join (not enrolled).
create or replace function public.live_sessions_list()
returns table (
  id uuid,
  subject_id uuid,
  subject_title text,
  title text,
  description text,
  starts_at timestamptz,
  duration_minutes integer,
  audience text,
  can_join boolean,
  join_url text,
  recording_url text,
  has_recording boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  admin boolean := public.is_admin();
begin
  if uid is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  return query
    with s as (
      select l.*, sub.title as sub_title,
             -- A YouTube live is its own recording: used when no other recording is given.
             case when l.recording_url <> '' then l.recording_url
                  when l.join_url ~ '^https://(www\.|m\.)?(youtube\.com|youtu\.be)/' then l.join_url
                  else '' end as rec,
             admin or l.audience = 'everyone' or public.is_enrolled(l.subject_id) as ok
      from public.live_sessions l
      join public.subjects sub on sub.id = l.subject_id
      where (l.is_published or admin)
        and (sub.is_published or admin)
        and l.starts_at > now() - interval '60 days'
    )
    select s.id, s.subject_id, s.sub_title, s.title, s.description, s.starts_at, s.duration_minutes, s.audience,
           s.ok,
           case when s.ok then s.join_url else '' end,
           case when s.ok then s.rec else '' end,
           s.rec <> ''
    from s
    order by s.starts_at
    limit 200;
end;
$$;
revoke execute on function public.live_sessions_list() from public, anon;
grant execute on function public.live_sessions_list() to authenticated;

-- ---------------------------------------------------------------------------
-- Reminder email
-- ---------------------------------------------------------------------------
alter table public.email_settings add column if not exists live_reminder_hours integer not null default 2;
alter table public.email_settings drop constraint if exists email_settings_live_reminder_hours_check;
alter table public.email_settings add constraint email_settings_live_reminder_hours_check check (live_reminder_hours between 1 and 24);
update public.email_settings set enabled = array_append(enabled, 'live_reminder')
 where not ('live_reminder' = any (enabled))
   and not exists (select 1 from public.email_templates where kind = 'live_reminder');

alter table public.email_templates drop constraint if exists email_templates_kind_check;
alter table public.email_templates add constraint email_templates_kind_check
  check (kind in ('welcome', 'unit_complete', 'inactive', 'expiry_soon', 'live_reminder'));

insert into public.email_templates (kind, locale, subject, body, button) values
('live_reminder', 'ar', '🔴 لايف اليوم مع الأستاذ: {{title}}',
 E'سلام {{name}}،\n\nما تنساش، الحصة المباشرة «{{title}}» غادي تبدا {{time}} (بتوقيت المغرب).\n\nوجّد الدفتر والأسئلة ديالك، ودخل فالوقت من الموقع.\n\nنتلاقاو فاللايف،\nLevel UP 2BAC',
 'دخل للحصة'),
('live_reminder', 'fr', '🔴 Live aujourd''hui avec le prof : {{title}}',
 E'Bonjour {{name}},\n\nN''oublie pas : le live « {{title}} » commence {{time}} (heure du Maroc).\n\nPrépare ton cahier et tes questions, et rejoins-nous à l''heure depuis le site.\n\nÀ tout à l''heure,\nLevel UP 2BAC',
 'Rejoindre le live'),
('live_reminder', 'en', '🔴 Live today with your teacher: {{title}}',
 E'Hi {{name}},\n\nDon''t forget: the live session "{{title}}" starts {{time}} (Morocco time).\n\nGet your notebook and your questions ready, and join on time from the website.\n\nSee you there,\nLevel UP 2BAC',
 'Join the live')
on conflict (kind, locale) do nothing;

-- Same as before, plus: vars may carry "path" (a page of the site, e.g. /live)
-- for the button instead of the course page.
create or replace function public.email_enqueue(target uuid, email_kind text, email_ref text, target_subject uuid, vars jsonb default '{}'::jsonb, force boolean default false)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  st public.email_settings;
  pr record;
  loc text;
  tpl public.email_templates;
  course_title text := '';
  link text;
  first_name text;
  subj text;
  body text;
  k text;
  v text;
begin
  select * into st from public.email_settings where id;
  if st.id is null then return false; end if;
  if not force and not (email_kind = any (st.enabled)) then return false; end if;
  select id, email, full_name, locale, is_active, role into pr from public.profiles where id = target;
  if pr.id is null or not pr.is_active or coalesce(pr.email, '') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return false; end if;
  if not force and pr.role = 'admin' then return false; end if;
  loc := case when st.language = 'student' then coalesce(pr.locale, 'ar') else st.language end;
  select * into tpl from public.email_templates where kind = email_kind and locale = loc;
  if tpl.kind is null then return false; end if;
  if target_subject is not null then
    select title into course_title from public.subjects where id = target_subject;
    link := st.site_url || '/' || loc || '/courses/' || target_subject;
  else
    link := st.site_url || '/' || loc || '/dashboard';
  end if;
  if coalesce(vars ->> 'path', '') ~ '^/[a-z0-9/_-]*$' then
    link := st.site_url || '/' || loc || (vars ->> 'path');
  end if;
  vars := coalesce(vars, '{}'::jsonb) - 'path';
  first_name := nullif(split_part(trim(coalesce(pr.full_name, '')), ' ', 1), '');
  vars := jsonb_build_object(
    'name', coalesce(first_name, case loc when 'ar' then 'صديقي' when 'fr' then 'cher élève' else 'there' end),
    'course', coalesce(course_title, '')
  ) || vars;
  -- {{time}} in the email's language (the Arabic word for the hour reads "at").
  if vars ? 'time_hm' then
    vars := vars || jsonb_build_object('time',
      case loc when 'ar' then 'مع ' || (vars ->> 'time_hm') when 'fr' then 'à ' || (vars ->> 'time_hm') else 'at ' || (vars ->> 'time_hm') end);
  end if;
  subj := tpl.subject;
  body := tpl.body;
  for k, v in select key, value from jsonb_each_text(vars) loop
    subj := replace(subj, '{{' || k || '}}', coalesce(v, ''));
    body := replace(body, '{{' || k || '}}', coalesce(v, ''));
  end loop;
  insert into public.email_log (user_id, kind, ref, to_email, to_name, subject, html)
  values (pr.id, email_kind, coalesce(email_ref, ''), pr.email, coalesce(pr.full_name, ''), left(subj, 200),
          public.email_html(loc, body, tpl.button, link, st.site_url))
  on conflict (user_id, kind, ref) do nothing;
  return found;
exception when others then
  return false;
end;
$$;
revoke execute on function public.email_enqueue(uuid, text, text, uuid, jsonb, boolean) from public, anon, authenticated;

-- Every 5 minutes: queue the reminder of lives starting within the next hours
-- (once per student and session). The usual sender sends them.
create or replace function public.live_reminder_scan()
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  st public.email_settings;
  ls record;
  r record;
  n integer := 0;
begin
  select * into st from public.email_settings where id;
  if st.id is null or not ('live_reminder' = any (st.enabled)) then return 0; end if;
  for ls in
    select l.* from public.live_sessions l
    join public.subjects s on s.id = l.subject_id and s.is_published
    where l.is_published and l.send_reminder
      and l.starts_at > now() + interval '10 minutes'
      and l.starts_at <= now() + make_interval(hours => coalesce(st.live_reminder_hours, 2))
  loop
    for r in
      -- Open lives: every active student. Otherwise: the students enrolled in the course.
      select p.id as user_id
      from public.profiles p
      where p.is_active and p.role = 'student'
        and (ls.audience = 'everyone' or exists (
          select 1 from public.enrollments e
          where e.user_id = p.id and e.subject_id = ls.subject_id
            and (e.expires_at is null or e.expires_at > now())
        ))
    loop
      if public.email_enqueue(r.user_id, 'live_reminder', ls.id::text, ls.subject_id,
           jsonb_build_object('title', ls.title, 'path', '/live',
             'time_hm', coalesce(nullif(ls.time_label, ''), to_char(ls.starts_at at time zone 'Africa/Casablanca', 'HH24:MI')),
             'date', coalesce(nullif(ls.date_label, ''), to_char(ls.starts_at at time zone 'Africa/Casablanca', 'DD/MM/YYYY')))) then
        n := n + 1;
      end if;
    end loop;
  end loop;
  return n;
end;
$$;
revoke execute on function public.live_reminder_scan() from public, anon, authenticated;

-- Test email of any kind to the signed-in admin, with example values (now with the live ones).
create or replace function public.email_send_test(email_kind text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  sub record;
  un record;
  ok boolean;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if not exists (select 1 from vault.secrets where name = 'brevo_api_key') then return 'no_key'; end if;
  select s.id, s.title into sub from public.subjects s order by s.position, s.created_at limit 1;
  select u.title into un from public.units u where u.subject_id = sub.id order by u.position limit 1;
  ok := public.email_enqueue(me, email_kind, 'test:' || gen_random_uuid(), sub.id,
    jsonb_build_object('unit', coalesce(un.title, 'Unit 1'), 'days', '7', 'date', to_char(now() + interval '7 days', 'DD/MM/YYYY'),
      'title', 'Live: Unit 1', 'time_hm', '20:00')
    || case when email_kind = 'live_reminder' then jsonb_build_object('path', '/live') else '{}'::jsonb end, true);
  if not ok then return 'failed'; end if;
  perform public.email_send_batch();
  return 'queued';
end;
$$;
revoke execute on function public.email_send_test(text) from public, anon;
grant execute on function public.email_send_test(text) to authenticated;

select cron.schedule('levelup-live-reminders', '*/5 * * * *', 'select public.live_reminder_scan()');

notify pgrst, 'reload schema';
