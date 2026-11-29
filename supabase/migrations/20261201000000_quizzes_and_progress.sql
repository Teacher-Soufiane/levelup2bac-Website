-- Level UP 2BAC step 3: questions (in the video or in an end-of-lesson quiz),
-- students' answers and scores, and lesson progress.
--
-- Students never read correct answers directly: answers are graded inside
-- SECURITY DEFINER functions, and every write goes through those functions,
-- so scores and watch time can't be forged from the browser.

-- ---------------------------------------------------------------------------
-- Visibility helper: the same rule the lesson RLS policies express, usable
-- inside SECURITY DEFINER functions (which bypass RLS).
-- ---------------------------------------------------------------------------
create or replace function public.can_see_lesson(target_lesson uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or (
    public.can_view_content() and exists (
      select 1
      from public.lessons l
      join public.units u on u.id = l.unit_id
      join public.subjects s on s.id = u.subject_id
      where l.id = target_lesson and l.is_published and u.is_published and s.is_published
    )
  );
$$;

-- ---------------------------------------------------------------------------
-- Questions
-- ---------------------------------------------------------------------------
create type public.question_type as enum ('single', 'multiple', 'true_false', 'short');

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  -- 'video': pops up at at_seconds and must be answered to continue.
  -- 'quiz':  part of the end-of-lesson quiz.
  placement text not null check (placement in ('video', 'quiz')),
  at_seconds integer check (at_seconds >= 0),
  position integer not null default 0,
  type public.question_type not null,
  prompt text not null check (char_length(prompt) between 1 and 2000),
  -- Choices for single/multiple: [{"id": "a", "text": "..."}]. Empty otherwise.
  options jsonb not null default '[]'::jsonb check (jsonb_typeof(options) = 'array'),
  explanation text not null default '' check (char_length(explanation) <= 2000),
  points integer not null default 1 check (points between 1 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((placement = 'video') = (at_seconds is not null))
);
create index questions_lesson_idx on public.questions (lesson_id, placement, at_seconds, position);
create trigger questions_touch_updated_at before update on public.questions
  for each row execute function public.touch_updated_at();

-- Correct answers live apart from the questions so students can never select them.
-- single/multiple: choice ids; true_false: ["true"] or ["false"];
-- short: accepted answers (compared ignoring case, spaces and final punctuation).
create table public.question_keys (
  question_id uuid primary key references public.questions (id) on delete cascade,
  correct jsonb not null check (jsonb_typeof(correct) = 'array' and jsonb_array_length(correct) > 0)
);

-- ---------------------------------------------------------------------------
-- Attempts, responses and progress
-- ---------------------------------------------------------------------------
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  score integer not null,
  max_score integer not null,
  submitted_at timestamptz not null default now()
);
create index quiz_attempts_user_idx on public.quiz_attempts (user_id, lesson_id, submitted_at desc);

create table public.question_responses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  attempt_id uuid references public.quiz_attempts (id) on delete cascade,
  response jsonb not null,
  is_correct boolean not null,
  points_awarded integer not null default 0,
  created_at timestamptz not null default now()
);
create index question_responses_user_idx on public.question_responses (user_id, question_id);

create table public.lesson_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  completed_at timestamptz,
  video_position_seconds integer not null default 0,
  video_watched_seconds integer not null default 0,
  video_duration_seconds integer,
  primary key (user_id, lesson_id)
);
create index lesson_progress_lesson_idx on public.lesson_progress (lesson_id);

-- ---------------------------------------------------------------------------
-- Row level security: students read their own rows, admins read everything.
-- Nobody writes these tables directly except admins (questions/keys).
-- ---------------------------------------------------------------------------
alter table public.questions enable row level security;
alter table public.question_keys enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.question_responses enable row level security;
alter table public.lesson_progress enable row level security;

create policy "Read questions of visible lessons" on public.questions for select to authenticated
  using ((select public.is_admin()) or exists (select 1 from public.lessons l where l.id = lesson_id));
create policy "Admins manage questions" on public.questions for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage answer keys" on public.question_keys for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Read own attempts" on public.quiz_attempts for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "Read own responses" on public.question_responses for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "Read own progress" on public.lesson_progress for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

revoke all on public.questions, public.question_keys, public.quiz_attempts,
  public.question_responses, public.lesson_progress from anon;
grant select, insert, update, delete on public.questions, public.question_keys to authenticated;
grant select on public.quiz_attempts, public.question_responses, public.lesson_progress to authenticated;
revoke insert, update, delete on public.quiz_attempts, public.question_responses, public.lesson_progress from authenticated;

-- ---------------------------------------------------------------------------
-- Grading
-- ---------------------------------------------------------------------------
create or replace function public.normalize_answer(value text)
returns text
language sql
immutable
set search_path = ''
as $$
  select regexp_replace(regexp_replace(lower(btrim(coalesce(value, ''))), '\s+', ' ', 'g'), '[[:space:].!?;,:]+$', '');
$$;

-- True when `response` (a JSON array of strings) answers the question correctly.
create or replace function public.grade_response(q public.questions, response jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  key jsonb;
begin
  select correct into key from public.question_keys where question_id = q.id;
  if key is null or response is null or jsonb_typeof(response) <> 'array' then
    return false;
  end if;

  if q.type = 'short' then
    return exists (
      select 1
      from jsonb_array_elements_text(key) k, jsonb_array_elements_text(response) r
      where public.normalize_answer(k) = public.normalize_answer(r) and public.normalize_answer(r) <> ''
    );
  end if;

  -- Choice questions: the set of picked ids must equal the set of correct ids.
  return (select coalesce(array_agg(distinct v order by v), '{}') from jsonb_array_elements_text(response) v)
       = (select coalesce(array_agg(distinct v order by v), '{}') from jsonb_array_elements_text(key) v);
end;
$$;

-- Marks the lesson complete for the signed-in student once its requirements are met:
-- 80% of the video watched (if it has one and its length is known), every video
-- question answered, and the quiz submitted at least once (if it has one).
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
  if has_video and coalesce(p.video_duration_seconds, 0) > 0 then
    ok := ok and p.video_watched_seconds >= floor(p.video_duration_seconds * 0.8);
  elsif has_video then
    ok := false; -- length not known yet: wait for the player to report it
  end if;

  -- A lesson with nothing to watch or answer is completed by the student's
  -- "mark as complete" button (complete_lesson), not by opening it.
  if not has_video and not exists (select 1 from public.questions q where q.lesson_id = target_lesson and q.placement = 'quiz') then
    return false;
  end if;

  ok := ok and (not has_video or not exists (
    select 1 from public.questions q
    where q.lesson_id = target_lesson and q.placement = 'video'
      and not exists (select 1 from public.question_responses r where r.user_id = uid and r.question_id = q.id)
  ));

  ok := ok and (
    not exists (select 1 from public.questions q where q.lesson_id = target_lesson and q.placement = 'quiz')
    or exists (select 1 from public.quiz_attempts a where a.user_id = uid and a.lesson_id = target_lesson)
  );

  if ok then
    update public.lesson_progress set completed_at = now() where user_id = uid and lesson_id = target_lesson;
  end if;
  return ok;
end;
$$;

-- Opens (or touches) the student's progress row for a lesson.
create or replace function public.start_lesson(target_lesson uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null or not public.can_see_lesson(target_lesson) then
    raise exception 'Lesson not available' using errcode = '42501';
  end if;
  insert into public.lesson_progress (user_id, lesson_id) values (uid, target_lesson)
  on conflict (user_id, lesson_id) do update set last_seen_at = now();
  perform public.refresh_lesson_completion(target_lesson);
end;
$$;

-- Video heartbeat. watched_delta (seconds of video played) is capped by the real
-- time elapsed since the previous heartbeat, so watch time can't be inflated by sending big numbers.
create or replace function public.record_video_progress(
  target_lesson uuid,
  position_seconds integer,
  watched_delta integer,
  duration_seconds integer
)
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

  elapsed := greatest(0, ceil(extract(epoch from (now() - p.last_seen_at)))::integer) + 2;
  -- Twice the real time, so students watching at up to 2x speed get full credit.
  delta := least(greatest(coalesce(watched_delta, 0), 0), elapsed * 2, 60);

  update public.lesson_progress set
    last_seen_at = now(),
    video_position_seconds = greatest(0, least(coalesce(position_seconds, 0), 86400)),
    video_watched_seconds = least(
      video_watched_seconds + delta,
      coalesce(nullif(greatest(coalesce(duration_seconds, 0), coalesce(video_duration_seconds, 0)), 0) * 3, 86400)
    ),
    video_duration_seconds = coalesce(nullif(least(greatest(coalesce(duration_seconds, 0), 0), 86400), 0), video_duration_seconds)
  where user_id = uid and lesson_id = target_lesson;

  return public.refresh_lesson_completion(target_lesson);
end;
$$;

-- For lessons with no video and no quiz: the student marks them done.
-- Other lessons complete on their own once their requirements are met.
create or replace function public.complete_lesson(target_lesson uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.start_lesson(target_lesson);
  if not exists (select 1 from public.lessons where id = target_lesson and video_id is not null)
     and not exists (select 1 from public.questions where lesson_id = target_lesson and placement = 'quiz') then
    update public.lesson_progress set completed_at = coalesce(completed_at, now())
    where user_id = (select auth.uid()) and lesson_id = target_lesson;
    return true;
  end if;
  return public.refresh_lesson_completion(target_lesson);
end;
$$;

-- Answers one video question. Returns whether it was right, the explanation and
-- the correct answer, so the student learns before the video continues.
create or replace function public.answer_video_question(target_question uuid, response jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  q public.questions;
  right_answer boolean;
  key jsonb;
begin
  select * into q from public.questions where id = target_question and placement = 'video';
  if not found or uid is null or not public.can_see_lesson(q.lesson_id) then
    raise exception 'Question not available' using errcode = '42501';
  end if;

  right_answer := public.grade_response(q, response);
  insert into public.question_responses (user_id, question_id, response, is_correct, points_awarded)
  values (uid, q.id, response, right_answer, case when right_answer then q.points else 0 end);

  insert into public.lesson_progress (user_id, lesson_id) values (uid, q.lesson_id)
  on conflict (user_id, lesson_id) do update set last_seen_at = public.lesson_progress.last_seen_at;
  perform public.refresh_lesson_completion(q.lesson_id);

  select correct into key from public.question_keys where question_id = q.id;
  return jsonb_build_object('correct', right_answer, 'explanation', q.explanation, 'answer', key);
end;
$$;

-- Submits the end-of-lesson quiz. `responses` maps question id -> JSON array.
-- Returns the score and, per question, whether it was right and its explanation.
create or replace function public.submit_quiz(target_lesson uuid, responses jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  attempt uuid;
  q public.questions;
  answer jsonb;
  right_answer boolean;
  total integer := 0;
  maximum integer := 0;
  results jsonb := '[]'::jsonb;
begin
  if uid is null or not public.can_see_lesson(target_lesson) then
    raise exception 'Lesson not available' using errcode = '42501';
  end if;
  if not exists (select 1 from public.questions where lesson_id = target_lesson and placement = 'quiz') then
    raise exception 'This lesson has no quiz' using errcode = '22023';
  end if;

  insert into public.quiz_attempts (user_id, lesson_id, score, max_score)
  values (uid, target_lesson, 0, 0) returning id into attempt;

  for q in select * from public.questions where lesson_id = target_lesson and placement = 'quiz' order by position, created_at loop
    answer := coalesce(responses -> q.id::text, '[]'::jsonb);
    right_answer := public.grade_response(q, answer);
    maximum := maximum + q.points;
    if right_answer then total := total + q.points; end if;
    insert into public.question_responses (user_id, question_id, attempt_id, response, is_correct, points_awarded)
    values (uid, q.id, attempt, answer, right_answer, case when right_answer then q.points else 0 end);
    results := results || jsonb_build_object('id', q.id, 'correct', right_answer, 'explanation', q.explanation);
  end loop;

  update public.quiz_attempts set score = total, max_score = maximum where id = attempt;

  insert into public.lesson_progress (user_id, lesson_id) values (uid, target_lesson)
  on conflict (user_id, lesson_id) do update set last_seen_at = now();
  perform public.refresh_lesson_completion(target_lesson);

  return jsonb_build_object('attempt', attempt, 'score', total, 'max_score', maximum, 'results', results);
end;
$$;

-- Only signed-in users call these; grade_response and the completion check are internal.
revoke execute on function public.grade_response(public.questions, jsonb) from public, anon, authenticated;
revoke execute on function public.refresh_lesson_completion(uuid) from public, anon, authenticated;
revoke execute on function public.can_see_lesson(uuid) from public, anon;
grant execute on function public.can_see_lesson(uuid) to authenticated;
revoke execute on function public.start_lesson(uuid) from public, anon;
revoke execute on function public.record_video_progress(uuid, integer, integer, integer) from public, anon;
revoke execute on function public.complete_lesson(uuid) from public, anon;
revoke execute on function public.answer_video_question(uuid, jsonb) from public, anon;
revoke execute on function public.submit_quiz(uuid, jsonb) from public, anon;
grant execute on function public.start_lesson(uuid) to authenticated;
grant execute on function public.record_video_progress(uuid, integer, integer, integer) to authenticated;
grant execute on function public.complete_lesson(uuid) to authenticated;
grant execute on function public.answer_video_question(uuid, jsonb) to authenticated;
grant execute on function public.submit_quiz(uuid, jsonb) to authenticated;
