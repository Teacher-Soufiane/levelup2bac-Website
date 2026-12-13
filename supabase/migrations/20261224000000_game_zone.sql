-- Level UP 2BAC · LEVEL-UP GAME ZONE (Game 01: The Lost Treasure).
--
-- A games area separate from the courses: its own question bank, sessions,
-- XP ledger and badges. It does not read or change the course tables or the
-- course games' XP (xp_events / student_game / lesson_game).
--
-- Security model (same as the lesson quizzes):
--  * Correct answers live in gz_question_keys, which students can never read.
--  * Students never write any gz_ table directly. Every write goes through the
--    SECURITY DEFINER functions below, which check the student, grade on the
--    server, time answers with the server clock, and award XP.
--  * XP goes to an append-only ledger with a unique (user, reason, ref) key, so
--    one achievement can never pay twice, whatever the browser sends or repeats.
--
-- Safe to run once. Re-running fails on "already exists" (nothing is replaced).

-- ---------------------------------------------------------------------------
-- Games and question bank
-- ---------------------------------------------------------------------------
create table public.gz_games (
  id text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  title text not null check (char_length(title) between 1 and 120),
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);
insert into public.gz_games (id, title) values ('lost-treasure', 'The Lost Treasure');

-- Questions are shared by all Game Zone games: a game picks them by unit, skill,
-- kind and difficulty. Answers are in gz_question_keys.
--   kind 'match'   prompt = the word; key = [matching text]          (matching boards)
--   kind 'letters' payload {clue, mask}; key = accepted words         (mask: letters shown, _ hidden)
--   kind 'choice'  payload {options:[{id,text}]}; key = [option id]
create table public.gz_questions (
  id text primary key check (id ~ '^[a-z0-9-]{3,60}$'),
  unit smallint not null check (unit between 1 and 10),
  skill text not null check (skill in (
    'definition', 'synonym', 'antonym',
    'missing_letters', 'definition_guess', 'riddle',
    'context', 'expression',
    'word_formation', 'collocation', 'odd_one_out',
    'challenge'
  )),
  kind text not null check (kind in ('match', 'letters', 'choice')),
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  prompt text not null check (char_length(prompt) between 1 and 1000),
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  explanation text not null default '' check (char_length(explanation) <= 1000),
  -- Demonstration content, to be checked or replaced by the teacher.
  is_sample boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index gz_questions_pick_idx on public.gz_questions (unit, skill, is_published);
create trigger gz_questions_touch_updated_at before update on public.gz_questions
  for each row execute function public.touch_updated_at();

create table public.gz_question_keys (
  question_id text primary key references public.gz_questions (id) on delete cascade,
  answer jsonb not null check (jsonb_typeof(answer) = 'array' and jsonb_array_length(answer) > 0)
);

-- ---------------------------------------------------------------------------
-- Sessions, answers, XP ledger, badges
-- ---------------------------------------------------------------------------
create table public.gz_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  game_id text not null references public.gz_games (id) on delete cascade,
  unit smallint not null check (unit between 1 and 10),
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  status text not null default 'active' check (status in ('active', 'finished', 'abandoned')),
  stage smallint not null default 1 check (stage between 1 and 6), -- 6 = all five stages done
  round integer not null default 0,
  keys smallint not null default 0 check (keys between 0 and 5),
  score integer not null default 0,  -- points of this run (shown on the results screen)
  xp integer not null default 0,     -- XP this run actually added to the student's account
  correct integer not null default 0,
  wrong integer not null default 0,
  combo integer not null default 0,
  best_combo integer not null default 0,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  updated_at timestamptz not null default now()
);
-- One adventure in progress per student and game (it is resumed, not duplicated).
create unique index gz_sessions_one_active_idx on public.gz_sessions (user_id, game_id) where status = 'active';
create index gz_sessions_user_idx on public.gz_sessions (user_id, started_at desc);

-- One row per question served. answered_at is null while it waits for an answer.
-- A missed question can be served again later in the same session (second chance).
create table public.gz_answers (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.gz_sessions (id) on delete cascade,
  question_id text not null references public.gz_questions (id) on delete cascade,
  stage smallint not null,
  round integer not null,
  served_at timestamptz not null default now(),
  answered_at timestamptz,
  response jsonb,
  is_correct boolean,
  points integer not null default 0
);
create index gz_answers_session_idx on public.gz_answers (session_id, stage, question_id);
create index gz_answers_pending_idx on public.gz_answers (session_id) where answered_at is null;

create table public.gz_xp_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  session_id uuid references public.gz_sessions (id) on delete set null,
  reason text not null check (reason in ('correct', 'speed', 'combo', 'stage', 'game')),
  ref text not null,
  amount integer not null check (amount > 0),
  created_at timestamptz not null default now(),
  unique (user_id, reason, ref)
);
create index gz_xp_events_session_idx on public.gz_xp_events (session_id);

create table public.gz_badges (
  user_id uuid not null references public.profiles (id) on delete cascade,
  badge text not null check (badge ~ '^[a-z0-9_]{2,40}$'),
  game_id text references public.gz_games (id) on delete set null,
  session_id uuid references public.gz_sessions (id) on delete set null,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge)
);

-- ---------------------------------------------------------------------------
-- Row level security: students read only their own rows; admins read all and
-- manage the bank. No direct writes for students.
-- ---------------------------------------------------------------------------
alter table public.gz_games enable row level security;
alter table public.gz_questions enable row level security;
alter table public.gz_question_keys enable row level security;
alter table public.gz_sessions enable row level security;
alter table public.gz_answers enable row level security;
alter table public.gz_xp_events enable row level security;
alter table public.gz_badges enable row level security;

create policy "Read games" on public.gz_games for select to authenticated
  using (is_published or (select public.is_admin()));
create policy "Admins manage games" on public.gz_games for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage game questions" on public.gz_questions for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage game answer keys" on public.gz_question_keys for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Read own game sessions" on public.gz_sessions for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "Read own game answers" on public.gz_answers for select to authenticated
  using ((select public.is_admin()) or exists (
    select 1 from public.gz_sessions s where s.id = session_id and s.user_id = (select auth.uid())
  ));
create policy "Read own game xp" on public.gz_xp_events for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "Read own game badges" on public.gz_badges for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

revoke all on public.gz_games, public.gz_questions, public.gz_question_keys, public.gz_sessions,
  public.gz_answers, public.gz_xp_events, public.gz_badges from anon;
grant select on public.gz_games, public.gz_sessions, public.gz_answers, public.gz_xp_events, public.gz_badges to authenticated;
revoke insert, update, delete on public.gz_sessions, public.gz_answers, public.gz_xp_events, public.gz_badges from authenticated;
grant select, insert, update, delete on public.gz_questions, public.gz_question_keys to authenticated; -- RLS: admins only
grant insert, update, delete on public.gz_games to authenticated; -- RLS: admins only

-- ---------------------------------------------------------------------------
-- Game rules (The Lost Treasure)
-- ---------------------------------------------------------------------------
-- Stage 1 Word Hunter (matching boards of 4), 2 Secret Code (letters),
-- 3 Danger Bridge (context), 4 Ancient Temple (mastery), 5 Final Guardian (mixed, timed).
create or replace function public.gz_stage_skills(p_stage int)
returns text[] language sql immutable set search_path = '' as $$
  select case p_stage
    when 1 then array['definition', 'synonym', 'antonym']
    when 2 then array['missing_letters', 'definition_guess', 'riddle']
    when 3 then array['context', 'expression']
    when 4 then array['word_formation', 'collocation', 'odd_one_out']
    else array['challenge']
  end;
$$;

-- Correct answers needed to win the stage's key.
create or replace function public.gz_stage_need(p_stage int)
returns int language sql immutable set search_path = '' as $$
  select coalesce((array[8, 4, 4, 4, 5])[p_stage], 0);
$$;

create or replace function public.gz_round_size(p_stage int)
returns int language sql immutable set search_path = '' as $$
  select case when p_stage = 1 then 4 else 1 end;
$$;

create or replace function public.gz_diff_rank(p_difficulty text)
returns int language sql immutable set search_path = '' as $$
  select case p_difficulty when 'easy' then 1 when 'medium' then 2 else 3 end;
$$;

-- Seconds on the clock for one round (a whole board in stage 1).
create or replace function public.gz_time_limit(p_difficulty text, p_stage int)
returns int language sql immutable set search_path = '' as $$
  select case
    when p_stage = 1 then base * 2
    when p_stage = 5 then round(base * 0.7)::int
    else base
  end
  from (select case p_difficulty when 'easy' then 45 when 'medium' then 35 else 25 end as base) b;
$$;

-- An answer this fast (seconds, server clock) earns the speed bonus.
create or replace function public.gz_fast_seconds(p_difficulty text)
returns int language sql immutable set search_path = '' as $$
  select case p_difficulty when 'easy' then 12 when 'medium' then 10 else 8 end;
$$;

-- ---------------------------------------------------------------------------
-- Internal helpers (not callable by students)
-- ---------------------------------------------------------------------------
create or replace function public.gz_grade(p_kind text, p_key jsonb, p_response jsonb)
returns boolean language plpgsql stable set search_path = '' as $$
declare
  r text;
begin
  if p_response is null or jsonb_typeof(p_response) <> 'array' or jsonb_array_length(p_response) = 0 then
    return false;
  end if;
  r := p_response ->> 0;
  if r is null then
    return false;
  end if;
  if p_kind = 'choice' then
    return r = (p_key ->> 0);
  end if;
  return public.normalize_answer(r) <> '' and exists (
    select 1 from jsonb_array_elements_text(p_key) k
    where public.normalize_answer(k) = public.normalize_answer(r)
  );
end;
$$;

-- What a stored value means for the student: an option's text for choices.
create or replace function public.gz_display(p_question text, p_value text)
returns text language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select o ->> 'text'
       from public.gz_questions q, jsonb_array_elements(q.payload -> 'options') o
      where q.id = p_question and q.kind = 'choice' and o ->> 'id' = p_value
      limit 1),
    p_value
  );
$$;

-- Records XP once per (user, reason, ref). Returns the XP actually added (0 if already earned).
create or replace function public.gz_award(p_user uuid, p_session uuid, p_reason text, p_ref text, p_amount int)
returns int language plpgsql security definer set search_path = '' as $$
declare
  added int;
begin
  insert into public.gz_xp_events (user_id, session_id, reason, ref, amount)
  values (p_user, p_session, p_reason, p_ref, p_amount)
  on conflict (user_id, reason, ref) do nothing
  returning amount into added;
  return coalesce(added, 0);
end;
$$;

-- Distinct questions answered correctly in a stage of a session.
create or replace function public.gz_stage_correct(p_session uuid, p_stage int)
returns int language sql stable security definer set search_path = '' as $$
  select count(distinct question_id)::int from public.gz_answers
  where session_id = p_session and stage = p_stage and is_correct;
$$;

-- Chooses the next round's questions (does not store anything). New questions of
-- the session's unit first, closest difficulty first; when none are left, the
-- questions missed in this stage come back (second chance). Null = nothing left.
create or replace function public.gz_pick(p_session uuid)
returns text[] language plpgsql volatile security definer set search_path = '' as $$
declare
  s public.gz_sessions;
  skills text[];
  size int;
  target int;
  board int;
  sk text;
  i int;
  pick text[];
begin
  select * into s from public.gz_sessions where id = p_session;
  if not found or s.stage > 5 then
    return null;
  end if;
  skills := public.gz_stage_skills(s.stage);
  size := public.gz_round_size(s.stage);
  -- The Final Guardian is one level harder (except on Hard, already the top).
  target := public.gz_diff_rank(s.difficulty) + case when s.stage = 5 and s.difficulty <> 'hard' then 1 else 0 end;

  if s.stage = 1 then
    -- Matching boards keep one skill each, in turn: definitions, synonyms, antonyms.
    select count(distinct round) into board from public.gz_answers where session_id = s.id and stage = 1;
    for i in 0 .. 2 loop
      sk := skills[((board + i) % 3) + 1];
      select array_agg(id) into pick from (
        select q.id from public.gz_questions q
        where q.unit = s.unit and q.is_published and q.kind = 'match' and q.skill = sk
          and not exists (select 1 from public.gz_answers a where a.session_id = s.id and a.question_id = q.id)
        order by abs(public.gz_diff_rank(q.difficulty) - target), random()
        limit size
      ) x;
      exit when pick is not null;
    end loop;
  else
    select array_agg(id) into pick from (
      select q.id from public.gz_questions q
      where q.unit = s.unit and q.is_published and q.skill = any (skills) and q.kind <> 'match'
        and not exists (select 1 from public.gz_answers a where a.session_id = s.id and a.question_id = q.id)
      order by abs(public.gz_diff_rank(q.difficulty) - target), random()
      limit size
    ) x;
  end if;

  if pick is null then
    select array_agg(question_id) into pick from (
      select a.question_id from public.gz_answers a
      where a.session_id = s.id and a.stage = s.stage
      group by a.question_id
      having not bool_or(coalesce(a.is_correct, false)) and bool_and(a.answered_at is not null)
      order by min(a.id)
      limit size
    ) x;
  end if;
  return pick;
end;
$$;

create or replace function public.gz_session_json(p_session uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', s.id,
    'game_id', s.game_id,
    'unit', s.unit,
    'difficulty', s.difficulty,
    'status', s.status,
    'stage', s.stage,
    'keys', s.keys,
    'score', s.score,
    'xp', s.xp,
    'correct', s.correct,
    'wrong', s.wrong,
    'combo', s.combo,
    'best_combo', s.best_combo,
    'started_at', s.started_at,
    'finished_at', s.finished_at,
    'stage_need', public.gz_stage_need(least(s.stage, 5)),
    'stage_correct', public.gz_stage_correct(s.id, least(s.stage, 5)),
    'has_pending', exists (select 1 from public.gz_answers a where a.session_id = s.id and a.answered_at is null)
  )
  from public.gz_sessions s where s.id = p_session;
$$;

-- The questions of a round as the student receives them (never the answers).
-- Matching rounds also get their targets, shuffled.
create or replace function public.gz_round_json(p_session uuid, p_round int)
returns jsonb language sql volatile security definer set search_path = '' as $$
  with served as (
    select a.question_id, min(a.id) as first_id, bool_or(a.answered_at is not null) as done,
           bool_or(coalesce(a.is_correct, false)) as ok
    from public.gz_answers a
    where a.session_id = p_session and a.round = p_round
    group by a.question_id
  ), s as (
    select * from public.gz_sessions where id = p_session
  )
  select jsonb_build_object(
    'round', p_round,
    'stage', (select stage from public.gz_answers where session_id = p_session and round = p_round limit 1),
    'time_limit', public.gz_time_limit((select difficulty from s), (select stage from public.gz_answers where session_id = p_session and round = p_round limit 1)),
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', q.id,
        'kind', q.kind,
        'skill', q.skill,
        'prompt', q.prompt,
        'payload', case when q.kind = 'choice' then
            jsonb_build_object('options', (select jsonb_agg(o order by random()) from jsonb_array_elements(q.payload -> 'options') o))
          else q.payload end,
        'answered', sv.done,
        'correct', sv.ok,
        -- A matching pair already played (e.g. before a refresh) shows its target again.
        'solved', case when sv.done and q.kind = 'match' then
            (select k.answer ->> 0 from public.gz_question_keys k where k.question_id = q.id) end
      ) order by sv.first_id)
      from served sv join public.gz_questions q on q.id = sv.question_id
    ), '[]'::jsonb),
    'targets', case when exists (select 1 from served sv join public.gz_questions q on q.id = sv.question_id where q.kind = 'match') then (
      select jsonb_agg(k.answer ->> 0 order by random())
      from served sv join public.gz_question_keys k on k.question_id = sv.question_id
    ) else null end
  );
$$;

revoke execute on function public.gz_grade(text, jsonb, jsonb), public.gz_display(text, text),
  public.gz_award(uuid, uuid, text, text, int), public.gz_stage_correct(uuid, int), public.gz_pick(uuid),
  public.gz_session_json(uuid), public.gz_round_json(uuid, int) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Student API (the only functions the website calls)
-- ---------------------------------------------------------------------------

-- Starts an adventure, or returns the one in progress. p_restart abandons the
-- one in progress first (its XP stays earned).
create or replace function public.gz_start(p_game text, p_unit int, p_difficulty text, p_restart boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  sid uuid;
begin
  if uid is null or not public.can_view_content() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if not exists (select 1 from public.gz_games where id = p_game and is_published) then
    raise exception 'no_game' using errcode = 'P0001';
  end if;
  if p_difficulty not in ('easy', 'medium', 'hard') or p_unit not between 1 and 10 then
    raise exception 'bad_input' using errcode = '22023';
  end if;

  select id into sid from public.gz_sessions where user_id = uid and game_id = p_game and status = 'active' for update;
  if sid is not null and not coalesce(p_restart, false) then
    return public.gz_session_json(sid);
  end if;
  if not exists (select 1 from public.gz_questions where unit = p_unit and is_published) then
    raise exception 'no_questions' using errcode = 'P0001';
  end if;
  if sid is not null then
    update public.gz_sessions set status = 'abandoned', updated_at = now() where id = sid;
  end if;

  insert into public.gz_sessions (user_id, game_id, unit, difficulty)
  values (uid, p_game, p_unit, p_difficulty)
  returning id into sid;
  return public.gz_session_json(sid);
end;
$$;

-- The round to play now: the one waiting for answers (after a refresh), else a new one.
create or replace function public.gz_next_round(p_session uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  s public.gz_sessions;
  pending_round int;
  pick text[];
begin
  select * into s from public.gz_sessions where id = p_session and user_id = uid for update;
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  if s.status <> 'active' or s.stage > 5 then
    return jsonb_build_object('session', public.gz_session_json(s.id), 'round', null);
  end if;

  select round into pending_round from public.gz_answers
  where session_id = s.id and answered_at is null order by id limit 1;
  if pending_round is not null then
    return jsonb_build_object('session', public.gz_session_json(s.id), 'round', public.gz_round_json(s.id, pending_round));
  end if;

  pick := public.gz_pick(s.id);
  if pick is null then
    return jsonb_build_object('session', public.gz_session_json(s.id), 'round', null);
  end if;

  update public.gz_sessions set round = round + 1, updated_at = now() where id = s.id returning round into pending_round;
  insert into public.gz_answers (session_id, question_id, stage, round)
  select s.id, q, s.stage, pending_round from unnest(pick) q;
  return jsonb_build_object('session', public.gz_session_json(s.id), 'round', public.gz_round_json(s.id, pending_round));
end;
$$;

-- Answers one question of the current round. Grades it, times it with the server
-- clock, adds the points and the XP not earned before, and closes the stage (key)
-- and the game (treasure) when their goal is reached.
create or replace function public.gz_answer(p_session uuid, p_question text, p_response jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  s public.gz_sessions;
  ans public.gz_answers;
  q public.gz_questions;
  key jsonb;
  ok boolean;
  started timestamptz;
  elapsed numeric;
  pts int := 0;
  xp_correct int := 0;
  xp_speed int := 0;
  xp_combo int := 0;
  xp_stage int := 0;
  xp_game int := 0;
  combo_hit boolean := false;
  fast boolean := false;
  stage_done boolean := false;
  game_done boolean := false;
  done_stage int;
  new_badges text[] := '{}';
  b text;
  resp jsonb;
begin
  select * into s from public.gz_sessions where id = p_session and user_id = uid for update;
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  if s.status <> 'active' then
    raise exception 'not_active' using errcode = 'P0001';
  end if;

  select * into ans from public.gz_answers
  where session_id = s.id and question_id = p_question and answered_at is null
  order by id limit 1 for update;
  if not found then
    raise exception 'not_pending' using errcode = 'P0001';
  end if;

  -- Keep only a short list of short strings from the browser.
  resp := coalesce((
    select jsonb_agg(left(v, 300)) from (
      select v from jsonb_array_elements_text(case when jsonb_typeof(p_response) = 'array' then p_response else '[]'::jsonb end) v limit 5
    ) x
  ), '[]'::jsonb);

  select * into q from public.gz_questions where id = p_question;
  select answer into key from public.gz_question_keys where question_id = p_question;
  ok := key is not null and public.gz_grade(q.kind, key, resp);

  -- Time since the question appeared, or since the previous answer of the same board.
  select greatest(ans.served_at, coalesce(max(a.answered_at), ans.served_at)) into started
  from public.gz_answers a where a.session_id = s.id and a.round = ans.round and a.answered_at is not null;
  elapsed := extract(epoch from (clock_timestamp() - started));

  if ok then
    s.correct := s.correct + 1;
    s.combo := s.combo + 1;
    s.best_combo := greatest(s.best_combo, s.combo);
    pts := 10;
    xp_correct := public.gz_award(uid, s.id, 'correct', s.game_id || ':' || q.id, 10);
    if elapsed <= public.gz_fast_seconds(s.difficulty) then
      fast := true;
      pts := pts + 5;
      xp_speed := public.gz_award(uid, s.id, 'speed', s.game_id || ':' || q.id, 5);
    end if;
    if s.combo % 3 = 0 then
      combo_hit := true;
      pts := pts + 15;
      xp_combo := public.gz_award(uid, s.id, 'combo', s.game_id || ':' || q.id, 15);
    end if;
  else
    s.wrong := s.wrong + 1;
    s.combo := 0;
  end if;

  update public.gz_answers
  set answered_at = clock_timestamp(), response = resp, is_correct = ok, points = pts
  where id = ans.id;

  done_stage := s.stage;
  -- The stage closes when its round is finished and either the goal is reached
  -- or there is nothing left to ask.
  if not exists (select 1 from public.gz_answers a where a.session_id = s.id and a.answered_at is null) then
    if public.gz_stage_correct(s.id, s.stage) >= public.gz_stage_need(s.stage) or public.gz_pick(s.id) is null then
      stage_done := true;
      s.keys := least(s.keys + 1, 5);
      pts := pts + 20;
      xp_stage := public.gz_award(uid, s.id, 'stage', s.game_id || ':' || s.unit || ':' || s.difficulty || ':' || s.stage, 20);
      s.stage := s.stage + 1;
      if s.stage > 5 then
        game_done := true;
        s.status := 'finished';
        s.finished_at := now();
        pts := pts + 50;
        xp_game := public.gz_award(uid, s.id, 'game', s.game_id || ':' || s.unit || ':' || s.difficulty, 50);
      end if;
    end if;
  end if;

  s.score := s.score + pts;
  s.xp := s.xp + xp_correct + xp_speed + xp_combo + xp_stage + xp_game;
  update public.gz_sessions
  set correct = s.correct, wrong = s.wrong, combo = s.combo, best_combo = s.best_combo,
      score = s.score, xp = s.xp, keys = s.keys, stage = s.stage, status = s.status,
      finished_at = s.finished_at, updated_at = now()
  where id = s.id;

  if game_done then
    foreach b in array array['treasure_hunter']
      || case when s.wrong = 0 then array['perfect_explorer'] else '{}'::text[] end
      || case when s.difficulty = 'hard' then array['island_legend'] else '{}'::text[] end
    loop
      insert into public.gz_badges (user_id, badge, game_id, session_id)
      values (uid, b, s.game_id, s.id) on conflict do nothing;
      if found then
        new_badges := new_badges || b;
      end if;
    end loop;
  end if;

  return jsonb_build_object(
    'correct', ok,
    'answer', case when key is null then null else public.gz_display(q.id, key ->> 0) end,
    'explanation', q.explanation,
    'points', pts,
    'fast', fast,
    'combo_hit', combo_hit,
    'xp', jsonb_build_object('correct', xp_correct, 'speed', xp_speed, 'combo', xp_combo,
                             'stage', xp_stage, 'game', xp_game,
                             'total', xp_correct + xp_speed + xp_combo + xp_stage + xp_game),
    'stage_complete', stage_done,
    'completed_stage', case when stage_done then done_stage else null end,
    'game_complete', game_done,
    'new_badges', to_jsonb(new_badges),
    'session', public.gz_session_json(s.id)
  );
end;
$$;

-- The results of an adventure: totals, time, and every mistake with its correction.
create or replace function public.gz_results(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  s public.gz_sessions;
begin
  select * into s from public.gz_sessions where id = p_session;
  if not found or (s.user_id <> (select auth.uid()) and not public.is_admin()) then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  return jsonb_build_object(
    'session', public.gz_session_json(s.id),
    'seconds', greatest(0, extract(epoch from (coalesce(s.finished_at, s.updated_at) - s.started_at)))::int,
    'badges', coalesce((select jsonb_agg(badge order by earned_at) from public.gz_badges where session_id = s.id), '[]'::jsonb),
    'xp_by_reason', coalesce((
      select jsonb_object_agg(reason, total) from (
        select reason, sum(amount)::int as total from public.gz_xp_events where session_id = s.id group by reason
      ) x
    ), '{}'::jsonb),
    'mistakes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'stage', a.stage,
        'kind', q.kind,
        'skill', q.skill,
        'prompt', q.prompt,
        'clue', q.payload ->> 'clue',
        'your_answer', case when coalesce(a.response ->> 0, '') = '' then null else public.gz_display(q.id, a.response ->> 0) end,
        'correct_answer', public.gz_display(q.id, k.answer ->> 0),
        'explanation', q.explanation
      ) order by a.id)
      from public.gz_answers a
      join public.gz_questions q on q.id = a.question_id
      left join public.gz_question_keys k on k.question_id = a.question_id
      where a.session_id = s.id and a.answered_at is not null and not a.is_correct
    ), '[]'::jsonb)
  );
end;
$$;

-- Everything the Game Zone pages show: total Game Zone XP, badges, the adventure
-- in progress, recent adventures and how many questions each unit has.
create or replace function public.gz_overview(p_game text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  active_id uuid;
begin
  if uid is null then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select id into active_id from public.gz_sessions where user_id = uid and game_id = p_game and status = 'active';
  return jsonb_build_object(
    'xp_total', coalesce((select sum(amount)::int from public.gz_xp_events where user_id = uid), 0),
    'badges', coalesce((select jsonb_agg(jsonb_build_object('badge', badge, 'earned_at', earned_at) order by earned_at) from public.gz_badges where user_id = uid), '[]'::jsonb),
    'can_play', public.can_view_content(),
    'active', case when active_id is null then null else public.gz_session_json(active_id) end,
    'history', coalesce((
      select jsonb_agg(h order by (h ->> 'finished_at') desc) from (
        select jsonb_build_object('id', id, 'unit', unit, 'difficulty', difficulty, 'score', score, 'xp', xp,
                                  'correct', correct, 'wrong', wrong, 'keys', keys, 'finished_at', finished_at) as h
        from public.gz_sessions
        where user_id = uid and game_id = p_game and status = 'finished'
        order by finished_at desc limit 8
      ) x
    ), '[]'::jsonb),
    'units', coalesce((
      select jsonb_object_agg(unit::text, n) from (
        select unit, count(*)::int as n from public.gz_questions where is_published group by unit
      ) x
    ), '{}'::jsonb)
  );
end;
$$;

revoke execute on function public.gz_start(text, int, text, boolean), public.gz_next_round(uuid),
  public.gz_answer(uuid, text, jsonb), public.gz_results(uuid), public.gz_overview(text) from public, anon;
grant execute on function public.gz_start(text, int, text, boolean), public.gz_next_round(uuid),
  public.gz_answer(uuid, text, jsonb), public.gz_results(uuid), public.gz_overview(text) to authenticated;
