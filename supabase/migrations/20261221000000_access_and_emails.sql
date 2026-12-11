-- Level UP 2BAC: end of access, completion rule, and automatic emails.
--
-- 1. End of access: each course can have an end date (for example the end of
--    the school year). Every new enrollment without its own end date gets it,
--    so a student who pays next year needs a new enrollment.
-- 2. Completion rule: the share of activities (50-100%) a student must finish
--    to get the course certificate.
-- 3. Automatic emails, sent through Brevo by the database itself:
--      welcome        when a student is enrolled (payment approved or added by hand)
--      unit_complete  when a student finishes every activity of a unit
--      inactive       when an enrolled student hasn't opened a lesson for N days
--      expiry_soon    N days before the student's access ends
--    The admin turns each one on or off and edits its text (Arabic, French,
--    English) in Admin > Emails, and pastes the Brevo API key there once.
--    A database timer (pg_cron) sends waiting emails every 5 minutes and looks
--    for inactive students and ending accesses every day at 17:00 UTC.
-- Safe to run more than once.

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

-- ---------------------------------------------------------------------------
-- 1 + 2. Course end date and completion rule
-- ---------------------------------------------------------------------------
alter table public.subjects add column if not exists access_ends_at timestamptz;
alter table public.subjects add column if not exists completion_percent integer not null default 100;
alter table public.subjects drop constraint if exists subjects_completion_percent_check;
alter table public.subjects add constraint subjects_completion_percent_check check (completion_percent between 50 and 100);

-- A new or renewed enrollment without its own end date ends with the course.
create or replace function public.stamp_enrollment_end()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  ends timestamptz;
begin
  if new.expires_at is null then
    select access_ends_at into ends from public.subjects where id = new.subject_id;
    if ends is not null and ends > now() then
      new.expires_at := ends;
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists enrollments_stamp_end on public.enrollments;
create trigger enrollments_stamp_end before insert or update on public.enrollments
  for each row execute function public.stamp_enrollment_end();

-- Certificate: the student needs completion_percent of the activities.
create or replace function public.claim_certificate(target_subject uuid)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  existing text;
  c record;
  s record;
  new_code text;
begin
  if me is null then return null; end if;
  select code into existing from public.certificates where user_id = me and subject_id = target_subject;
  if existing is not null then return existing; end if;
  select id, title, certificate_enabled, completion_percent into s from public.subjects where id = target_subject;
  if s.id is null or not s.certificate_enabled or not public.can_open_course(target_subject) then return null; end if;
  select * into c from public.course_completion(target_subject);
  if c.total = 0 or c.done < ceil(c.total * coalesce(s.completion_percent, 100) / 100.0) then return null; end if;
  loop
    new_code := upper(substr(md5(gen_random_uuid()::text), 1, 4) || '-' || substr(md5(gen_random_uuid()::text), 1, 4) || '-' || substr(md5(gen_random_uuid()::text), 1, 4));
    exit when not exists (select 1 from public.certificates where code = new_code);
  end loop;
  insert into public.certificates (code, user_id, subject_id, full_name, course_title)
  select new_code, me, s.id, coalesce(nullif(trim(p.full_name), ''), p.email, ''), s.title
  from public.profiles p where p.id = me;
  return new_code;
end;
$$;
revoke execute on function public.claim_certificate(uuid) from public, anon;
grant execute on function public.claim_certificate(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Automatic emails: tables
-- ---------------------------------------------------------------------------
create table if not exists public.email_settings (
  id boolean primary key default true check (id),
  -- 'ar', 'fr', 'en', or 'student' (the language the student signed up in).
  language text not null default 'ar' check (language in ('ar', 'fr', 'en', 'student')),
  enabled text[] not null default array['welcome', 'unit_complete', 'inactive', 'expiry_soon'],
  inactive_days integer not null default 7 check (inactive_days between 2 and 60),
  expiry_days integer not null default 7 check (expiry_days between 1 and 60),
  -- Brevo free plan: 300 a day, shared with sign-up and password emails.
  daily_limit integer not null default 200 check (daily_limit between 0 and 300),
  sender_name text not null default 'Level UP 2BAC' check (char_length(sender_name) between 1 and 80),
  sender_email text not null default 'no-reply@levelup2bac.com' check (sender_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  site_url text not null default 'https://www.levelup2bac.com' check (site_url ~ '^https://[^\s/]+$'),
  updated_at timestamptz not null default now()
);
insert into public.email_settings (id) values (true) on conflict do nothing;

create table if not exists public.email_templates (
  kind text not null check (kind in ('welcome', 'unit_complete', 'inactive', 'expiry_soon')),
  locale text not null check (locale in ('ar', 'fr', 'en')),
  subject text not null check (char_length(subject) between 1 and 200),
  body text not null check (char_length(body) between 1 and 5000),
  button text not null default '' check (char_length(button) <= 60),
  updated_at timestamptz not null default now(),
  primary key (kind, locale)
);

create table if not exists public.email_log (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles (id) on delete cascade,
  kind text not null,
  -- What the email is about (course, unit, end date...): each email goes once.
  ref text not null default '',
  to_email text not null,
  to_name text not null default '',
  subject text not null,
  html text not null,
  status text not null default 'queued' check (status in ('queued', 'sending', 'sent', 'failed')),
  request_id bigint,
  error text not null default '',
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  unique (user_id, kind, ref)
);
create index if not exists email_log_status_idx on public.email_log (status, created_at);
create index if not exists email_log_created_idx on public.email_log (created_at desc);

alter table public.email_settings enable row level security;
alter table public.email_templates enable row level security;
alter table public.email_log enable row level security;

drop policy if exists "Admins read email settings" on public.email_settings;
create policy "Admins read email settings" on public.email_settings for select to authenticated using ((select public.is_admin()));
drop policy if exists "Admins edit email settings" on public.email_settings;
create policy "Admins edit email settings" on public.email_settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admins manage email templates" on public.email_templates;
create policy "Admins manage email templates" on public.email_templates for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admins read email log" on public.email_log;
create policy "Admins read email log" on public.email_log for select to authenticated using ((select public.is_admin()));

revoke all on public.email_settings, public.email_templates, public.email_log from anon;
grant select, update on public.email_settings to authenticated;
grant select, insert, update on public.email_templates to authenticated;
grant select on public.email_log to authenticated;

-- Default texts. {{name}} {{course}} {{unit}} {{date}} {{days}} are filled in.
insert into public.email_templates (kind, locale, subject, body, button) values
('welcome', 'ar', 'مرحبا بك فـ{{course}} 🎉',
 E'سلام {{name}}،\n\nتفعّل الاشتراك ديالك فـ{{course}}. دابا تقدر تفتح جميع الدروس والفيديوهات والتمارين.\n\nنصيحة صغيرة: خصّص وقت كل نهار، ولو غير 30 دقيقة، وغادي تشوف الفرق قبل الباك.\n\nبالتوفيق،\nLevel UP 2BAC',
 'ابدأ الدروس'),
('welcome', 'fr', 'Bienvenue dans {{course}} 🎉',
 E'Bonjour {{name}},\n\nTon inscription à {{course}} est active. Tu peux maintenant ouvrir toutes les leçons, vidéos et exercices.\n\nPetit conseil : travaille un peu chaque jour, même 30 minutes, et tu verras la différence avant le bac.\n\nBon courage,\nLevel UP 2BAC',
 'Commencer les leçons'),
('welcome', 'en', 'Welcome to {{course}} 🎉',
 E'Hi {{name}},\n\nYour enrollment in {{course}} is active. You can now open every lesson, video and exercise.\n\nA small tip: study a little every day, even 30 minutes, and you will see the difference before the bac.\n\nGood luck,\nLevel UP 2BAC',
 'Start the lessons'),
('unit_complete', 'ar', 'برافو {{name}}! كمّلتي {{unit}} 🏅',
 E'سلام {{name}}،\n\nمبروك! كمّلتي جميع الأنشطة ديال {{unit}} فـ{{course}} وربحتي الشارة ديالها.\n\nكمّل على هاد الإيقاع، الوحدة الجاية كتسناك.\n\nLevel UP 2BAC',
 'كمّل للوحدة الجاية'),
('unit_complete', 'fr', 'Bravo {{name}} ! Tu as terminé {{unit}} 🏅',
 E'Bonjour {{name}},\n\nFélicitations ! Tu as terminé toutes les activités de {{unit}} dans {{course}} et gagné son badge.\n\nGarde ce rythme, l''unité suivante t''attend.\n\nLevel UP 2BAC',
 'Passer à l''unité suivante'),
('unit_complete', 'en', 'Well done {{name}}! You finished {{unit}} 🏅',
 E'Hi {{name}},\n\nCongratulations! You finished every activity of {{unit}} in {{course}} and earned its badge.\n\nKeep up the pace, the next unit is waiting for you.\n\nLevel UP 2BAC',
 'Go to the next unit'),
('inactive', 'ar', '{{name}}، توحّشناك فـ{{course}}',
 E'سلام {{name}}،\n\nهادي {{days}} أيام ما دخلتيش للدروس ديالك. الباك قريب وكل نهار كيحسب!\n\nرجع كمّل من فين وقفتي، غير 20 دقيقة اليوم كافية باش ترجع للإيقاع.\n\nLevel UP 2BAC',
 'رجع للدروس'),
('inactive', 'fr', '{{name}}, tu nous manques dans {{course}}',
 E'Bonjour {{name}},\n\nCela fait {{days}} jours que tu n''as pas ouvert tes leçons. Le bac approche et chaque jour compte !\n\nReprends là où tu t''es arrêté : 20 minutes aujourd''hui suffisent pour retrouver le rythme.\n\nLevel UP 2BAC',
 'Reprendre les leçons'),
('inactive', 'en', '{{name}}, we miss you in {{course}}',
 E'Hi {{name}},\n\nIt has been {{days}} days since you opened your lessons. The bac is getting closer and every day counts!\n\nPick up where you left off: 20 minutes today are enough to get back on track.\n\nLevel UP 2BAC',
 'Back to the lessons'),
('expiry_soon', 'ar', 'الولوج ديالك لـ{{course}} غادي يسالي نهار {{date}}',
 E'سلام {{name}}،\n\nالاشتراك ديالك فـ{{course}} غادي يسالي نهار {{date}}. استغل هاد الأيام باش تراجع الدروس والتمارين اللي بقاو ليك.\n\nLevel UP 2BAC',
 'راجع الدروس'),
('expiry_soon', 'fr', 'Ton accès à {{course}} se termine le {{date}}',
 E'Bonjour {{name}},\n\nTon accès à {{course}} se termine le {{date}}. Profite de ces jours pour revoir les leçons et les exercices qui te restent.\n\nLevel UP 2BAC',
 'Revoir les leçons'),
('expiry_soon', 'en', 'Your access to {{course}} ends on {{date}}',
 E'Hi {{name}},\n\nYour access to {{course}} ends on {{date}}. Use these days to review the lessons and exercises you have left.\n\nLevel UP 2BAC',
 'Review the lessons')
on conflict (kind, locale) do nothing;

-- ---------------------------------------------------------------------------
-- Building an email
-- ---------------------------------------------------------------------------
create or replace function public.email_escape(t text)
returns text
language sql
immutable
set search_path = ''
as $$
  select replace(replace(replace(replace(coalesce(t, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), '"', '&quot;');
$$;

-- The branded HTML around a text: blank lines make paragraphs, line breaks stay.
create or replace function public.email_html(loc text, body text, button text, link text, site text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  rtl boolean := loc = 'ar';
  align text := case when loc = 'ar' then 'right' else 'left' end;
  paras text := '';
  p text;
begin
  foreach p in array regexp_split_to_array(trim(coalesce(body, '')), E'\\n\\s*\\n') loop
    paras := paras || '<p style="margin:0 0 16px;">' || replace(public.email_escape(trim(p)), E'\n', '<br>') || '</p>';
  end loop;
  return '<!doctype html><html lang="' || loc || '"' || case when rtl then ' dir="rtl"' else '' end || '>'
    || '<body style="margin:0;padding:0;background:#fbf8f1;font-family:Arial,Helvetica,sans-serif;">'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf8f1;padding:24px 12px;"><tr><td align="center">'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;border:1px solid #e8e2d4;">'
    || '<tr><td style="padding:28px 32px 12px;text-align:center;"><img src="' || site || '/brand/logo.png" width="72" height="72" alt="Level UP 2BAC" style="display:inline-block;border:0;"></td></tr>'
    || '<tr><td' || case when rtl then ' dir="rtl"' else '' end || ' style="padding:8px 32px 8px;text-align:' || align || ';font-size:16px;line-height:1.7;color:#333;">' || paras || '</td></tr>'
    || case when coalesce(button, '') <> '' and coalesce(link, '') <> '' then
         '<tr><td style="padding:4px 32px 28px;text-align:center;"><a href="' || public.email_escape(link) || '" style="display:inline-block;background:#aa0d1a;color:#ffffff;text-decoration:none;font-weight:700;font-size:16px;padding:14px 28px;border-radius:999px;">' || public.email_escape(button) || '</a></td></tr>'
       else '' end
    || '<tr><td style="padding:16px 32px 24px;border-top:1px solid #e8e2d4;text-align:center;font-size:12px;color:#888;"><a href="' || site || '" style="color:#0e2360;text-decoration:none;font-weight:700;">Level UP 2BAC</a></td></tr>'
    || '</table></td></tr></table></body></html>';
end;
$$;

-- Puts one email in the queue (once per user, kind and ref). Never raises, so
-- it can't break the enrollment or progress that triggered it.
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
  first_name := nullif(split_part(trim(coalesce(pr.full_name, '')), ' ', 1), '');
  vars := jsonb_build_object(
    'name', coalesce(first_name, case loc when 'ar' then 'صديقي' when 'fr' then 'cher élève' else 'there' end),
    'course', coalesce(course_title, '')
  ) || coalesce(vars, '{}'::jsonb);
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

-- ---------------------------------------------------------------------------
-- What puts emails in the queue
-- ---------------------------------------------------------------------------
-- Welcome: a new enrollment, or one renewed after it had ended.
create or replace function public.email_on_enrollment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.expires_at is not null and new.expires_at <= now() then return new; end if;
  if tg_op = 'INSERT' then
    perform public.email_enqueue(new.user_id, 'welcome', new.subject_id::text, new.subject_id);
  elsif old.expires_at is not null and old.expires_at <= now() then
    perform public.email_enqueue(new.user_id, 'welcome', new.subject_id::text || ':' || current_date, new.subject_id);
  end if;
  return new;
exception when others then
  return new;
end;
$$;
drop trigger if exists enrollments_email on public.enrollments;
create trigger enrollments_email after insert or update on public.enrollments
  for each row execute function public.email_on_enrollment();

-- Unit complete: the student just finished the last published activity of a unit.
create or replace function public.email_on_progress()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  u record;
begin
  if new.completed_at is null or (tg_op = 'UPDATE' and old.completed_at is not null) then return new; end if;
  select un.id, un.title, un.subject_id, un.is_published into u
  from public.lessons l join public.units un on un.id = l.unit_id where l.id = new.lesson_id;
  if u.id is null or not u.is_published then return new; end if;
  if exists (
    select 1 from public.lessons l
    where l.unit_id = u.id and l.is_published
      and not exists (select 1 from public.lesson_progress p where p.lesson_id = l.id and p.user_id = new.user_id and p.completed_at is not null)
  ) then return new; end if;
  perform public.email_enqueue(new.user_id, 'unit_complete', u.id::text, u.subject_id, jsonb_build_object('unit', u.title));
  return new;
exception when others then
  return new;
end;
$$;
drop trigger if exists lesson_progress_email on public.lesson_progress;
create trigger lesson_progress_email after insert or update of completed_at on public.lesson_progress
  for each row execute function public.email_on_progress();

-- Daily: inactive students and accesses ending soon.
create or replace function public.email_daily_scan()
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  st public.email_settings;
  r record;
  n integer := 0;
begin
  select * into st from public.email_settings where id;
  if st.id is null then return 0; end if;
  if 'inactive' = any (st.enabled) then
    for r in
      select e.user_id, e.subject_id,
             greatest(e.created_at, max(lp.last_seen_at)) as last_active
      from public.enrollments e
      join public.profiles p on p.id = e.user_id and p.is_active and p.role = 'student'
      left join public.units un on un.subject_id = e.subject_id
      left join public.lessons l on l.unit_id = un.id
      left join public.lesson_progress lp on lp.lesson_id = l.id and lp.user_id = e.user_id
      where e.expires_at is null or e.expires_at > now()
      group by e.user_id, e.subject_id, e.created_at
      having greatest(e.created_at, max(lp.last_seen_at)) < now() - make_interval(days => st.inactive_days)
    loop
      -- One reminder per quiet stretch: a new one only after the student comes back.
      if public.email_enqueue(r.user_id, 'inactive', r.subject_id::text || ':' || to_char(r.last_active, 'YYYY-MM-DD'), r.subject_id,
           jsonb_build_object('days', extract(day from now() - r.last_active)::integer::text)) then
        n := n + 1;
      end if;
    end loop;
  end if;
  if 'expiry_soon' = any (st.enabled) then
    for r in
      select e.user_id, e.subject_id, e.expires_at
      from public.enrollments e
      where e.expires_at > now() and e.expires_at <= now() + make_interval(days => st.expiry_days)
    loop
      if public.email_enqueue(r.user_id, 'expiry_soon', r.subject_id::text || ':' || to_char(r.expires_at, 'YYYY-MM-DD'), r.subject_id,
           jsonb_build_object('date', to_char(r.expires_at at time zone 'Africa/Casablanca', 'DD/MM/YYYY'))) then
        n := n + 1;
      end if;
    end loop;
  end if;
  return n;
end;
$$;

-- ---------------------------------------------------------------------------
-- Sending through Brevo (pg_net), every 5 minutes
-- ---------------------------------------------------------------------------
create or replace function public.email_send_batch()
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  st public.email_settings;
  api_key text;
  room integer;
  m record;
  rid bigint;
  n integer := 0;
begin
  -- Results of earlier sends.
  update public.email_log l
     set status = case when r.status_code between 200 and 299 then 'sent' else 'failed' end,
         sent_at = case when r.status_code between 200 and 299 then coalesce(l.sent_at, r.created) else l.sent_at end,
         error = case when r.status_code between 200 and 299 then '' else left(coalesce(r.error_msg, '') || ' ' || coalesce(r.status_code::text, '') || ' ' || coalesce(r.content, ''), 500) end
    from net._http_response r
   where l.status = 'sending' and r.id = l.request_id and (r.status_code is not null or r.error_msg is not null or r.timed_out);
  update public.email_log set status = 'failed', error = 'No answer from Brevo'
   where status = 'sending' and created_at < now() - interval '1 day';

  select decrypted_secret into api_key from vault.decrypted_secrets where name = 'brevo_api_key' limit 1;
  if coalesce(api_key, '') = '' then return 0; end if;
  select * into st from public.email_settings where id;
  select st.daily_limit - count(*) into room from public.email_log
   where status in ('sending', 'sent') and sent_at >= date_trunc('day', now());
  if room <= 0 then return 0; end if;

  for m in
    select id, to_email, to_name, subject, html, kind from public.email_log
    where status = 'queued' and created_at > now() - interval '7 days'
    order by id limit least(room, 25)
  loop
    select net.http_post(
      url := 'https://api.brevo.com/v3/smtp/email',
      headers := jsonb_build_object('api-key', api_key, 'Content-Type', 'application/json', 'Accept', 'application/json'),
      body := jsonb_build_object(
        'sender', jsonb_build_object('name', st.sender_name, 'email', st.sender_email),
        'to', jsonb_build_array(jsonb_build_object('email', m.to_email, 'name', coalesce(nullif(m.to_name, ''), m.to_email))),
        'subject', m.subject,
        'htmlContent', m.html,
        'tags', jsonb_build_array('auto-' || m.kind)
      ),
      timeout_milliseconds := 15000
    ) into rid;
    update public.email_log set status = 'sending', request_id = rid, sent_at = now() where id = m.id;
    n := n + 1;
  end loop;
  -- Too old to still make sense.
  update public.email_log set status = 'failed', error = 'Not sent within 7 days (daily limit)'
   where status = 'queued' and created_at <= now() - interval '7 days';
  return n;
end;
$$;

revoke execute on function public.email_enqueue(uuid, text, text, uuid, jsonb, boolean) from public, anon, authenticated;
revoke execute on function public.email_daily_scan() from public, anon, authenticated;
revoke execute on function public.email_send_batch() from public, anon, authenticated;
revoke execute on function public.email_html(text, text, text, text, text) from public, anon;
grant execute on function public.email_html(text, text, text, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Admin tools (Admin > Emails)
-- ---------------------------------------------------------------------------
-- Saves the Brevo API key in Supabase Vault. It can't be read back.
create or replace function public.email_set_key(api_key text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  sid uuid;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  api_key := trim(coalesce(api_key, ''));
  if api_key !~ '^[A-Za-z0-9_-]{20,200}$' then return false; end if;
  select id into sid from vault.secrets where name = 'brevo_api_key' limit 1;
  if sid is null then
    perform vault.create_secret(api_key, 'brevo_api_key', 'Brevo API key for automatic emails');
  else
    perform vault.update_secret(sid, api_key);
  end if;
  return true;
end;
$$;

create or replace function public.email_admin_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  has_key boolean;
  has_cron boolean := false;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select exists (select 1 from vault.secrets where name = 'brevo_api_key') into has_key;
  if to_regclass('cron.job') is not null then
    select exists (select 1 from cron.job where jobname = 'levelup-emails-send' and active) into has_cron;
  end if;
  return jsonb_build_object(
    'key', has_key,
    'cron', has_cron,
    'sent_today', (select count(*) from public.email_log where status in ('sending', 'sent') and sent_at >= date_trunc('day', now())),
    'queued', (select count(*) from public.email_log where status = 'queued'),
    'failed_week', (select count(*) from public.email_log where status = 'failed' and created_at > now() - interval '7 days')
  );
end;
$$;

-- Sends one email of a kind to the signed-in admin, with example values.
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
    jsonb_build_object('unit', coalesce(un.title, 'Unit 1'), 'days', '7', 'date', to_char(now() + interval '7 days', 'DD/MM/YYYY')), true);
  if not ok then return 'failed'; end if;
  perform public.email_send_batch();
  return 'queued';
end;
$$;

-- Puts failed emails of the last 7 days back in the queue.
create or replace function public.email_retry_failed()
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  update public.email_log set status = 'queued', error = '', request_id = null, sent_at = null, created_at = now()
   where status = 'failed' and created_at > now() - interval '7 days';
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke execute on function public.email_set_key(text), public.email_admin_status(), public.email_send_test(text), public.email_retry_failed() from public, anon;
grant execute on function public.email_set_key(text), public.email_admin_status(), public.email_send_test(text), public.email_retry_failed() to authenticated;

-- ---------------------------------------------------------------------------
-- Timers
-- ---------------------------------------------------------------------------
select cron.schedule('levelup-emails-send', '*/5 * * * *', 'select public.email_send_batch()');
select cron.schedule('levelup-emails-daily', '0 17 * * *', 'select public.email_daily_scan()');

notify pgrst, 'reload schema';
