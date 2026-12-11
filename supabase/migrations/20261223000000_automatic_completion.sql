-- Level UP 2BAC: completion only from real activity (no "mark as complete" button).
--
-- Before: activities with no Bunny video and no end quiz (text, PDF, presentation,
-- files, audio, YouTube, Wistia/Vimeo videos, embedded pages such as the listening
-- quizzes) were completed by the student pressing "Mark as complete". A student
-- could press it without doing anything, so progress was not trustworthy.
--
-- Now:
--   * Bunny video            : 80% watched + every in-video question answered (unchanged)
--   * quiz / exam / end quiz : submitted at least once (unchanged)
--   * everything else        : completes by itself once the student has spent enough
--                              real time on the activity with the page open and visible.
--                              Time is counted by the server, capped by the real time
--                              between two signals, so it can't be faked by sending big numbers.
--   * complete_lesson (the button's function) is removed: students can no longer mark
--     an activity complete themselves, from the site or by calling the database.
-- Admins keep "Mark course completed" on a student's profile.

alter table public.lesson_progress
  add column if not exists active_seconds integer not null default 0
    check (active_seconds between 0 and 86400);

-- Real time a student must spend on an activity with no Bunny video and no quiz.
-- Change the numbers here if the teacher wants it stricter or looser.
create or replace function public.activity_seconds_needed(target_lesson uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select case
    -- Wistia/Vimeo/YouTube/audio: 80% of the length when known, otherwise 3 minutes.
    when l.kind in ('video', 'youtube', 'audio') then
      coalesce(nullif(floor(coalesce(l.video_duration_seconds, 0) * 0.8)::integer, 0), 180)
    when l.kind = 'embed' then 120          -- listening quizzes and other embedded pages
    when l.kind in ('pdf', 'presentation') then 60
    else 30                                 -- text, files
  end
  from public.lessons l where l.id = target_lesson;
$$;

create or replace function public.refresh_lesson_completion(target_lesson uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  p public.lesson_progress;
  has_video boolean;
  has_quiz boolean;
  ok boolean := true;
begin
  select * into p from public.lesson_progress where user_id = uid and lesson_id = target_lesson;
  if not found then
    return false;
  end if;
  if p.completed_at is not null then
    return true;
  end if;

  select video_id is not null into has_video from public.lessons where id = target_lesson;
  has_quiz := exists (select 1 from public.questions q where q.lesson_id = target_lesson and q.placement = 'quiz');

  if not has_video and not has_quiz then
    -- Nothing to watch on Bunny or answer: completes after enough real time on it.
    ok := p.active_seconds >= coalesce(public.activity_seconds_needed(target_lesson), 30);
  else
    if has_video and coalesce(p.video_duration_seconds, 0) > 0 then
      ok := ok and p.video_watched_seconds >= floor(p.video_duration_seconds * 0.8);
    elsif has_video then
      ok := false; -- length not known yet: wait for the player to report it
    end if;

    ok := ok and (not has_video or not exists (
      select 1 from public.questions q
      where q.lesson_id = target_lesson and q.placement = 'video'
        and not exists (select 1 from public.question_responses r where r.user_id = uid and r.question_id = q.id)
    ));

    ok := ok and (
      not has_quiz
      or exists (select 1 from public.quiz_attempts a where a.user_id = uid and a.lesson_id = target_lesson)
    );
  end if;

  if ok then
    update public.lesson_progress set completed_at = now() where user_id = uid and lesson_id = target_lesson;
  end if;
  return ok;
end;
$$;

-- Time heartbeat from the activity page (sent every 15 s while the page is visible).
-- seconds_spent is capped by the real time since the previous signal and by 60.
create or replace function public.record_activity_time(target_lesson uuid, seconds_spent integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  p public.lesson_progress;
  elapsed integer;
  delta integer;
begin
  if uid is null or not public.can_see_lesson(target_lesson) then
    raise exception 'Lesson not available' using errcode = '42501';
  end if;

  insert into public.lesson_progress (user_id, lesson_id) values (uid, target_lesson)
  on conflict (user_id, lesson_id) do nothing;
  select * into p from public.lesson_progress where user_id = uid and lesson_id = target_lesson for update;
  if p.completed_at is not null then
    return true;
  end if;

  elapsed := greatest(0, ceil(extract(epoch from (now() - p.last_seen_at)))::integer) + 2;
  delta := least(greatest(coalesce(seconds_spent, 0), 0), elapsed, 60);

  update public.lesson_progress set
    last_seen_at = now(),
    active_seconds = least(active_seconds + delta, 86400)
  where user_id = uid and lesson_id = target_lesson;

  return public.refresh_lesson_completion(target_lesson);
end;
$$;

-- The old button's function: gone, so nobody can call it directly any more.
drop function if exists public.complete_lesson(uuid);

-- Students still can't write lesson_progress directly (only through the functions above).
revoke insert, update, delete on public.lesson_progress from anon, authenticated;

revoke execute on function public.activity_seconds_needed(uuid) from public, anon, authenticated;
revoke execute on function public.refresh_lesson_completion(uuid) from public, anon, authenticated;
revoke execute on function public.record_activity_time(uuid, integer) from public, anon;
grant execute on function public.record_activity_time(uuid, integer) to authenticated;
