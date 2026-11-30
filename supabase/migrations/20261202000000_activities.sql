-- Level UP 2BAC: typed activities inside units, video length, free sample units.
--
-- A "lesson" row is now an activity with a type that decides how it is shown:
--   video        : a Bunny video, with optional questions in the video
--   youtube      : a YouTube video (media_url)
--   audio        : an uploaded audio file, or an audio link (media_url)
--   pdf          : an uploaded PDF shown in the page
--   presentation : an uploaded PowerPoint / ODP file
--   file         : downloadable files
--   quiz         : a practice quiz, as many tries as the student wants
--   exam         : a quiz the student can submit only once
--   text         : written content
--   embed        : another web page shown in the activity (media_url)
-- Every activity can also hold text, files and an end quiz.

alter table public.lessons
  add column if not exists kind text not null default 'text',
  -- YouTube link, audio link or embed address, depending on the type.
  add column if not exists media_url text not null default '' check (char_length(media_url) <= 2000),
  add column if not exists video_duration_seconds integer
    check (video_duration_seconds is null or video_duration_seconds between 0 and 86400);
alter table public.lessons drop constraint if exists lessons_kind_check;
alter table public.lessons add constraint lessons_kind_check check (
  kind in ('video', 'youtube', 'audio', 'pdf', 'presentation', 'file', 'quiz', 'exam', 'text', 'embed')
);

-- Existing lessons get the type that matches their content.
update public.lessons l set kind = case
  when l.video_id is not null then 'video'
  when exists (select 1 from public.questions q where q.lesson_id = l.id and q.placement = 'quiz') then 'quiz'
  when exists (select 1 from public.lesson_materials m where m.lesson_id = l.id and m.mime_type = 'application/pdf') and coalesce(l.body, '') = '' then 'pdf'
  when exists (select 1 from public.lesson_materials m where m.lesson_id = l.id) and coalesce(l.body, '') = '' then 'file'
  else 'text'
end;

-- A unit marked free is a sample.
alter table public.units add column if not exists is_free boolean not null default false;

-- The video's length is learned from the player the first time someone watches
-- it, so the course outline can show it (e.g. 27:28).
create or replace function public.remember_video_duration()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.video_duration_seconds is not null and new.video_duration_seconds > 0 then
    update public.lessons
    set video_duration_seconds = new.video_duration_seconds
    where id = new.lesson_id and video_id is not null
      and video_duration_seconds is distinct from new.video_duration_seconds
      and (video_duration_seconds is null or abs(video_duration_seconds - new.video_duration_seconds) > 2);
  end if;
  return new;
end;
$$;
revoke execute on function public.remember_video_duration() from public, anon, authenticated;

drop trigger if exists lesson_progress_video_duration on public.lesson_progress;
create trigger lesson_progress_video_duration
  after insert or update of video_duration_seconds on public.lesson_progress
  for each row execute function public.remember_video_duration();

-- An exam can be submitted once per student (admins can try it as often as they like).
create or replace function public.limit_exam_attempts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.lessons where id = new.lesson_id and kind = 'exam')
     and not public.is_admin()
     and exists (select 1 from public.quiz_attempts where user_id = new.user_id and lesson_id = new.lesson_id) then
    raise exception 'This exam has already been submitted' using errcode = '23505';
  end if;
  return new;
end;
$$;
revoke execute on function public.limit_exam_attempts() from public, anon, authenticated;

drop trigger if exists quiz_attempts_exam_once on public.quiz_attempts;
create trigger quiz_attempts_exam_once
  before insert on public.quiz_attempts
  for each row execute function public.limit_exam_attempts();
