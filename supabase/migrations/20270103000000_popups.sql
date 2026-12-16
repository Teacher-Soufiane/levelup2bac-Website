-- Level UP 2BAC: popups («النوافذ المنبثقة»).
--
-- The teacher makes a popup in Admin > Popups: a title, a text, a picture and a
-- button (a link such as "Enroll now", or a coupon code the student copies).
-- The teacher chooses:
--   * on which pages it shows (home, course pages, dashboard, ... or all pages),
--   * when: as soon as the page opens, after a few seconds, after scrolling,
--     or when the visitor is about to leave the page,
--   * who sees it: everyone, visitors (not signed in), signed-in students,
--     students who have not paid yet, or students enrolled in a paid course,
--   * in which site languages (Arabic / French / English),
--   * how often: once per device, once a day, once per visit, or every page,
--   * on/off, and an optional first and last day.
-- A popup can also hold a short video (Bunny library, YouTube, Vimeo or an .mp4
-- link) that plays inside the window and stops when it is closed.
-- The site counts how many times each popup was shown and clicked.
-- Safe to run more than once.

create table if not exists public.site_popups (
  id uuid primary key default gen_random_uuid(),
  name text not null default '' check (char_length(name) <= 120),
  title text not null default '' check (char_length(title) <= 200),
  body text not null default '' check (char_length(body) <= 2000),
  image_path text check (image_path is null or char_length(image_path) <= 300),
  button_label text not null default '' check (char_length(button_label) <= 80),
  button_url text not null default '' check (button_url = '' or button_url ~ '^(https://[^\s]+|/([^/\s][^\s]*)?)$'),
  coupon_code text not null default '' check (char_length(coupon_code) <= 40),
  video_url text not null default '' check (video_url = '' or video_url ~ '^https://[^\s]+$'),
  video_vertical boolean not null default false,
  -- Page keys: all, home, courses, dashboard, lessons, live, bac_tools, games.
  pages text[] not null default array['home']::text[],
  locales text[] not null default array['ar', 'fr', 'en']::text[],
  trigger text not null default 'delay' check (trigger in ('load', 'delay', 'scroll', 'exit')),
  delay_seconds integer not null default 5 check (delay_seconds between 0 and 600),
  audience text not null default 'everyone' check (audience in ('everyone', 'visitors', 'students', 'not_enrolled', 'enrolled')),
  frequency text not null default 'once' check (frequency in ('once', 'daily', 'session', 'always')),
  starts_on date,
  ends_on date,
  is_active boolean not null default false,
  sort_order integer not null default 0,
  views integer not null default 0,
  clicks integer not null default 0,
  -- Changes when the teacher edits the popup, so "once per device" shows the new version again.
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- (For a database where an early version of this file already ran.)
alter table public.site_popups add column if not exists video_url text not null default '';
alter table public.site_popups add column if not exists video_vertical boolean not null default false;

alter table public.site_popups enable row level security;
revoke all on public.site_popups from anon, authenticated;
-- Admins manage the table directly; visitors and students only go through site_popups_active().
drop policy if exists "Admins manage popups" on public.site_popups;
create policy "Admins manage popups" on public.site_popups for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant select, insert, update, delete on public.site_popups to authenticated;

-- Popups that are on today for this visitor, in this site language.
-- Page, timing and "how often" are decided in the browser.
drop function if exists public.site_popups_active(text);
create or replace function public.site_popups_active(target_locale text)
returns table (
  id uuid,
  version integer,
  title text,
  body text,
  image_path text,
  button_label text,
  button_url text,
  coupon_code text,
  video_url text,
  video_vertical boolean,
  pages text[],
  trigger text,
  delay_seconds integer,
  frequency text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  paid boolean := false;
begin
  if uid is not null then
    paid := exists (
      select 1 from public.enrollments e
      where e.user_id = uid
        and (e.expires_at is null or e.expires_at > now())
        and public.is_paid_course(e.subject_id)
    );
  end if;
  return query
    select p.id, p.version, p.title, p.body, p.image_path, p.button_label, p.button_url, p.coupon_code,
           p.video_url, p.video_vertical, p.pages, p.trigger, p.delay_seconds, p.frequency
    from public.site_popups p
    where p.is_active
      and target_locale = any (p.locales)
      -- Morocco is on GMT, so the server's day is the teacher's day.
      and (p.starts_on is null or p.starts_on <= current_date)
      and (p.ends_on is null or p.ends_on >= current_date)
      and case p.audience
            when 'everyone' then true
            when 'visitors' then uid is null
            when 'students' then uid is not null
            when 'not_enrolled' then uid is not null and not paid
            when 'enrolled' then paid
            else false
          end
    order by p.sort_order, p.created_at desc
    limit 20;
end;
$$;
revoke execute on function public.site_popups_active(text) from public;
grant execute on function public.site_popups_active(text) to anon, authenticated;

-- Counts a view or a button click (no personal data is kept).
create or replace function public.site_popup_track(target_popup uuid, what text)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.site_popups
     set views = views + case when what = 'view' then 1 else 0 end,
         clicks = clicks + case when what = 'click' then 1 else 0 end
   where id = target_popup and is_active and what in ('view', 'click');
$$;
revoke execute on function public.site_popup_track(uuid, text) from public;
grant execute on function public.site_popup_track(uuid, text) to anon, authenticated;

-- Popup pictures go in the public "course-images" bucket (folder "popups"),
-- which admins can already upload to (setup 8).

notify pgrst, 'reload schema';
