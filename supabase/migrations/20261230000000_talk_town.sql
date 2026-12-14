-- Level UP 2BAC · Game Zone · Talk Town (Functions game)
--
-- The student chooses a communicative function (asking for clarification, giving
-- advice, complaining…). Their stickman walks into a place (classroom, café,
-- hospital…) and has a conversation with someone there: each line the character
-- says is a question of the Question Bank, and the student picks the right reply.
-- The conversation goes on line after line (a wrong reply shows the right one and
-- the conversation continues).
--
-- Additive only:
--   * gz_topics: the functions the student chooses from (admins only; students get
--     them through gz_overview).
--   * gz_dialogues: one conversation (place, character, voice, intro, outro).
--   * gz_questions.dialogue_id / dialogue_step: a dialogue's lines are ordinary
--     Question Bank questions (multiple choice, Functions skill), in order.
--   * gz_sessions.topic: the function a Talk Town visit is about.
--   * gz_stages.mode 'dialogue': a stage that plays one whole conversation.
--   * The game "talk-town" (hidden until published), its 2 badges, and the
--     functions list.
-- Changed functions (same behaviour for every other game):
--   * gz_stage_playable / gz_start: an optional topic (the chosen function).
--   * gz_pick: a 'dialogue' stage serves the lines of one conversation in order.
--   * gz_answer / gz_complete_game: XP references name the topic instead of the
--     unit when there is one (for other games the references are unchanged).
--   * gz_session_json, gz_round_json, gz_overview: extra fields only.
-- No existing row, answer or XP record is changed. Policies are not weakened: the
-- two new tables are readable and writable by admins only.
--
-- Rollback (before any student has played Talk Town):
--   delete from public.gz_games where id = 'talk-town';           -- cascades its stages, rules, badges, placements
--   delete from public.gz_questions where dialogue_id is not null;
--   drop table public.gz_dialogues; drop table public.gz_topics;   -- after dropping the columns below
--   alter table public.gz_questions drop column dialogue_id, drop column dialogue_step;
--   alter table public.gz_sessions drop column topic;
--   then re-run gz_stage_playable / gz_pick / gz_start from 20261228000000_grammar_battle.sql and
--   gz_answer / gz_complete_game / gz_session_json / gz_overview from 20261225000010_game_admin.sql
--   and gz_round_json from 20261227000000_game_admin_3.sql.

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------
create table if not exists public.gz_topics (
  id text primary key check (id ~ '^[a-z_]{2,40}$'),
  title text not null check (char_length(title) between 1 and 120),
  place text not null default '' check (char_length(place) <= 60),
  icon text not null default '💬' check (char_length(icon) between 1 and 8),
  description text not null default '' check (char_length(description) <= 300),
  position integer not null default 0,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.gz_dialogues (
  id text primary key check (id ~ '^[a-z0-9-]{3,50}$'),
  topic text not null references public.gz_topics (id) on update cascade,
  title text not null check (char_length(title) between 1 and 120),
  place text not null check (char_length(place) between 1 and 60),
  place_icon text not null default '📍' check (char_length(place_icon) between 1 and 8),
  character text not null check (char_length(character) between 1 and 60),
  character_icon text not null default '🙂' check (char_length(character_icon) between 1 and 8),
  voice text not null default 'female' check (voice in ('female', 'male')),
  intro text not null default '' check (char_length(intro) <= 500),
  outro text not null default '' check (char_length(outro) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists gz_dialogues_topic_idx on public.gz_dialogues (topic);

alter table public.gz_questions
  add column if not exists dialogue_id text references public.gz_dialogues (id) on update cascade on delete restrict,
  add column if not exists dialogue_step smallint check (dialogue_step between 1 and 20);
alter table public.gz_questions drop constraint if exists gz_questions_dialogue_pair_check;
alter table public.gz_questions add constraint gz_questions_dialogue_pair_check check ((dialogue_id is null) = (dialogue_step is null));
create unique index if not exists gz_questions_dialogue_step_idx on public.gz_questions (dialogue_id, dialogue_step) where dialogue_id is not null;

alter table public.gz_sessions add column if not exists topic text references public.gz_topics (id) on update cascade;

alter table public.gz_stages drop constraint if exists gz_stages_mode_check;
alter table public.gz_stages add constraint gz_stages_mode_check check (mode in ('board', 'single', 'dialogue'));

drop trigger if exists gz_topics_touch_updated_at on public.gz_topics;
create trigger gz_topics_touch_updated_at before update on public.gz_topics for each row execute function public.touch_updated_at();
drop trigger if exists gz_dialogues_touch_updated_at on public.gz_dialogues;
create trigger gz_dialogues_touch_updated_at before update on public.gz_dialogues for each row execute function public.touch_updated_at();
drop trigger if exists gz_topics_log on public.gz_topics;
create trigger gz_topics_log after insert or update or delete on public.gz_topics for each row execute function public.gz_log_change();
drop trigger if exists gz_dialogues_log on public.gz_dialogues;
create trigger gz_dialogues_log after insert or update or delete on public.gz_dialogues for each row execute function public.gz_log_change();

alter table public.gz_topics enable row level security;
alter table public.gz_dialogues enable row level security;
drop policy if exists "Admins manage topics" on public.gz_topics;
create policy "Admins manage topics" on public.gz_topics for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admins manage dialogues" on public.gz_dialogues;
create policy "Admins manage dialogues" on public.gz_dialogues for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.gz_topics, public.gz_dialogues from anon;
grant select, insert, update, delete on public.gz_topics, public.gz_dialogues to authenticated; -- RLS: admins only

-- ---------------------------------------------------------------------------
-- 2. A dialogue's lines only go in conversation stages, and nothing else does
-- ---------------------------------------------------------------------------
create or replace function public.gz_game_questions_dialogue()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  st public.gz_stages;
  in_dialogue boolean;
begin
  select * into st from public.gz_stages where game_id = new.game_id and stage = new.stage;
  select dialogue_id is not null into in_dialogue from public.gz_questions where id = new.question_id;
  if st.mode = 'dialogue' and not coalesce(in_dialogue, false) then
    raise exception 'invalid: % (stage %) plays conversations: only the lines of a dialogue can go there (Game Admin → Dialogues).',
      st.title, st.stage using errcode = '22023';
  end if;
  if st.mode <> 'dialogue' and coalesce(in_dialogue, false) then
    raise exception 'invalid: This question is a line of a dialogue: it can only go in a conversation stage.' using errcode = '22023';
  end if;
  return new;
end;
$$;
drop trigger if exists gz_game_questions_dialogue on public.gz_game_questions;
create trigger gz_game_questions_dialogue before insert or update on public.gz_game_questions
  for each row execute function public.gz_game_questions_dialogue();

-- ---------------------------------------------------------------------------
-- 3. Playing a conversation
-- ---------------------------------------------------------------------------
-- A dialogue can be played in this stage when all its lines (1, 2, 3… with no gap)
-- are published, fit the game and the unit, and are placed in the stage.
create or replace function public.gz_dialogue_ready(p_game text, p_stage int, p_unit int, p_dialogue text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((
    select count(*) > 0 and max(q.dialogue_step) = count(*)
       and bool_and(q.is_published and public.gz_fits(p_game, p_unit, q.unit, q.area)
                    and exists (select 1 from public.gz_game_questions gq
                                where gq.game_id = p_game and gq.stage = p_stage and gq.question_id = q.id))
    from public.gz_questions q where q.dialogue_id = p_dialogue
  ), false);
$$;

drop function if exists public.gz_stage_playable(text, int, int);
create or replace function public.gz_stage_playable(p_game text, p_unit int, p_stage int, p_topic text default null)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((
    select case
      when st.mode = 'dialogue' then exists (
        select 1 from public.gz_dialogues d
        where (p_topic is null or d.topic = p_topic) and public.gz_dialogue_ready(p_game, p_stage, p_unit, d.id))
      else exists (
        select 1
        from public.gz_game_questions gq
        join public.gz_questions q on q.id = gq.question_id
        where gq.game_id = st.game_id and gq.stage = st.stage
          and public.gz_fits(p_game, p_unit, q.unit, q.area) and q.is_published and q.dialogue_id is null
          and (case when st.mode = 'board' then q.kind = 'match' else q.kind <> 'match' end))
    end
    from public.gz_stages st
    where st.game_id = p_game and st.stage = p_stage and st.is_active
  ), false);
$$;

create or replace function public.gz_pick(p_session uuid)
returns text[] language plpgsql volatile security definer set search_path = '' as $$
declare
  s public.gz_sessions;
  cfg public.gz_stages;
  skills text[];
  size int;
  target int;
  board int;
  sk text;
  i int;
  pick text[];
  cur text;
  last_step int;
begin
  select * into s from public.gz_sessions where id = p_session;
  if not found or s.stage > 5 then
    return null;
  end if;
  cfg := public.gz_stage_cfg(s.game_id, s.stage);
  if cfg.game_id is null then
    return null;
  end if;
  size := case when cfg.mode = 'board' then 4 else 1 end;
  target := public.gz_diff_rank(s.difficulty) + case when s.difficulty = 'hard' and cfg.level_shift > 0 then 0 else cfg.level_shift end;

  if cfg.mode = 'dialogue' then
    -- One conversation per stage, line after line. A missed line is not asked
    -- again: the student saw the right reply and the conversation goes on.
    select q.dialogue_id, max(q.dialogue_step) into cur, last_step
    from public.gz_answers a join public.gz_questions q on q.id = a.question_id
    where a.session_id = s.id and a.stage = s.stage and q.dialogue_id is not null
    group by q.dialogue_id
    order by min(a.id) desc
    limit 1;
    if cur is not null then
      select array[q.id] into pick from public.gz_questions q
      where q.dialogue_id = cur and q.dialogue_step = last_step + 1 and q.is_published;
      return pick; -- null: the conversation is over
    end if;
    -- A new conversation of the chosen function: first one the student has not
    -- played yet, then the closest to the chosen level.
    select array[q.id] into pick
    from public.gz_dialogues d
    join public.gz_questions q on q.dialogue_id = d.id and q.dialogue_step = 1
    where (s.topic is null or d.topic = s.topic) and public.gz_dialogue_ready(s.game_id, s.stage, s.unit, d.id)
    order by exists (select 1 from public.gz_answers a2
                     join public.gz_sessions s2 on s2.id = a2.session_id
                     join public.gz_questions q2 on q2.id = a2.question_id
                     where s2.user_id = s.user_id and q2.dialogue_id = d.id and a2.answered_at is not null),
             abs(public.gz_diff_rank(q.difficulty) - target), random()
    limit 1;
    return pick;
  end if;

  if cfg.mode = 'board' then
    -- Each board keeps one skill (definitions, synonyms, antonyms…), in turn.
    select array_agg(skill order by p) into skills from (
      select q.skill, min(gq.position) as p
      from public.gz_game_questions gq join public.gz_questions q on q.id = gq.question_id
      where gq.game_id = s.game_id and gq.stage = s.stage and public.gz_fits(s.game_id, s.unit, q.unit, q.area) and q.is_published and q.kind = 'match'
      group by q.skill
    ) x;
    select count(distinct round) into board from public.gz_answers where session_id = s.id and stage = s.stage;
    for i in 0 .. coalesce(cardinality(skills), 0) - 1 loop
      sk := skills[((board + i) % cardinality(skills)) + 1];
      select array_agg(id) into pick from (
        select q.id from public.gz_game_questions gq join public.gz_questions q on q.id = gq.question_id
        where gq.game_id = s.game_id and gq.stage = s.stage and public.gz_fits(s.game_id, s.unit, q.unit, q.area) and q.is_published
          and q.kind = 'match' and q.skill = sk
          and not exists (select 1 from public.gz_answers a where a.session_id = s.id and a.question_id = q.id)
        order by abs(public.gz_diff_rank(q.difficulty) - target),
                 case when cfg.order_mode = 'fixed' then gq.position else 0 end, random()
        limit size
      ) x;
      exit when pick is not null;
    end loop;
  else
    select array_agg(id) into pick from (
      select q.id from public.gz_game_questions gq join public.gz_questions q on q.id = gq.question_id
      where gq.game_id = s.game_id and gq.stage = s.stage and public.gz_fits(s.game_id, s.unit, q.unit, q.area) and q.is_published
        and q.kind <> 'match' and q.dialogue_id is null
        and not exists (select 1 from public.gz_answers a where a.session_id = s.id and a.question_id = q.id)
      order by abs(public.gz_diff_rank(q.difficulty) - target),
               case when cfg.order_mode = 'fixed' then gq.position else 0 end, random()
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

drop function if exists public.gz_start(text, int, text, boolean);
create or replace function public.gz_start(p_game text, p_unit int, p_difficulty text, p_restart boolean default false, p_topic text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  sid uuid;
  g public.gz_games;
  plan smallint[];
  v_topic text;
begin
  if uid is null or not public.can_view_content() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select * into g from public.gz_games where id = p_game and ((is_published and is_active) or public.is_admin());
  if not found then
    raise exception 'no_game' using errcode = 'P0001';
  end if;
  if p_difficulty not in ('easy', 'medium', 'hard') or p_unit is null or p_unit not between 0 and 10 then
    raise exception 'bad_input' using errcode = '22023';
  end if;
  -- A game with conversations is played by function (topic); other games ignore it.
  if exists (select 1 from public.gz_stages where game_id = p_game and mode = 'dialogue' and is_active) then
    if p_topic is null or not exists (select 1 from public.gz_topics where id = p_topic and is_active) then
      raise exception 'bad_input' using errcode = '22023';
    end if;
    v_topic := p_topic;
  end if;

  select id into sid from public.gz_sessions where user_id = uid and game_id = p_game and status = 'active' for update;
  if sid is not null and not coalesce(p_restart, false) then
    return public.gz_session_json(sid);
  end if;

  select array_agg(n::smallint order by n) into plan
  from generate_series(1, 5) n
  where public.gz_stage_playable(p_game, p_unit, n, v_topic);
  -- Unit 0 = all the units of the game (only active units are picked, see gz_fits).
  if plan is null or (p_unit > 0 and (not (p_unit = any (g.units))
     or not exists (select 1 from public.gz_units where unit = p_unit and is_active))) then
    raise exception 'no_questions' using errcode = 'P0001';
  end if;
  if sid is not null then
    update public.gz_sessions set status = 'abandoned', updated_at = now() where id = sid;
  end if;

  insert into public.gz_sessions (user_id, game_id, unit, difficulty, stage_plan, stage, topic)
  values (uid, p_game, p_unit, p_difficulty, plan, plan[1], v_topic)
  returning id into sid;
  return public.gz_session_json(sid);
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. XP references: a Talk Town visit is about a function, not a unit
-- ---------------------------------------------------------------------------
-- Same as before (20261225000010) except the stage reference: coalesce(topic, unit).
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
  fin jsonb;
  new_badges jsonb := '[]'::jsonb;
  resp jsonb;
  every int;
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

  select greatest(ans.served_at, coalesce(max(a.answered_at), ans.served_at)) into started
  from public.gz_answers a where a.session_id = s.id and a.round = ans.round and a.answered_at is not null;
  elapsed := extract(epoch from (clock_timestamp() - started));

  if ok then
    s.correct := s.correct + 1;
    s.combo := s.combo + 1;
    s.best_combo := greatest(s.best_combo, s.combo);
    pts := public.gz_rule(s.game_id, 'correct');
    xp_correct := public.gz_award(uid, s.id, 'correct', s.game_id || ':' || q.id, pts);
    if elapsed <= public.gz_rule(s.game_id, 'fast_' || s.difficulty) then
      fast := true;
      pts := pts + public.gz_rule(s.game_id, 'speed');
      xp_speed := public.gz_award(uid, s.id, 'speed', s.game_id || ':' || q.id, public.gz_rule(s.game_id, 'speed'));
    end if;
    every := public.gz_rule(s.game_id, 'combo_every');
    if s.combo % every = 0 then
      combo_hit := true;
      pts := pts + public.gz_rule(s.game_id, 'combo');
      xp_combo := public.gz_award(uid, s.id, 'combo', s.game_id || ':' || q.id, public.gz_rule(s.game_id, 'combo'));
    end if;
  else
    s.wrong := s.wrong + 1;
    s.combo := 0;
  end if;

  update public.gz_answers
  set answered_at = clock_timestamp(), response = resp, is_correct = ok, points = pts
  where id = ans.id;

  done_stage := s.stage;
  if not exists (select 1 from public.gz_answers a where a.session_id = s.id and a.answered_at is null) then
    if public.gz_stage_correct(s.id, s.stage) >= public.gz_stage_need(s.game_id, s.stage) or public.gz_pick(s.id) is null then
      stage_done := true;
      s.keys := least(s.keys + 1, 5);
      pts := pts + public.gz_rule(s.game_id, 'stage');
      xp_stage := public.gz_award(uid, s.id, 'stage', s.game_id || ':' || coalesce(s.topic, s.unit::text) || ':' || s.difficulty || ':' || s.stage,
                                  public.gz_rule(s.game_id, 'stage'));
      s.stage := public.gz_next_stage(s.stage_plan, s.stage);
      game_done := s.stage > 5;
    end if;
  end if;

  s.score := s.score + pts;
  s.xp := s.xp + xp_correct + xp_speed + xp_combo + xp_stage;
  update public.gz_sessions
  set correct = s.correct, wrong = s.wrong, combo = s.combo, best_combo = s.best_combo,
      score = s.score, xp = s.xp, keys = s.keys, stage = least(s.stage, 6), updated_at = now()
  where id = s.id;

  if game_done then
    fin := public.gz_complete_game(s.id);
    pts := pts + (fin ->> 'points')::int;
    xp_game := (fin ->> 'xp')::int;
    new_badges := fin -> 'badges';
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
    'new_badges', new_badges,
    'new_badge_info', coalesce((select jsonb_agg(public.gz_badge_json(b)) from jsonb_array_elements_text(new_badges) b), '[]'::jsonb),
    'session', public.gz_session_json(s.id)
  );
end;
$$;

-- Same as before (20261225000010) except the game reference: coalesce(topic, unit).
create or replace function public.gz_complete_game(p_session uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s public.gz_sessions;
  d public.gz_badge_defs;
  pts int;
  v_xp int;
  ok boolean;
  badges text[] := '{}';
begin
  select * into s from public.gz_sessions where id = p_session for update;
  pts := public.gz_rule(s.game_id, 'game');
  v_xp := public.gz_award(s.user_id, s.id, 'game', s.game_id || ':' || coalesce(s.topic, s.unit::text) || ':' || s.difficulty, pts);
  update public.gz_sessions
  set status = 'finished', finished_at = now(), stage = 6, score = score + pts, xp = public.gz_sessions.xp + v_xp, updated_at = now()
  where id = s.id
  returning * into s;

  for d in select * from public.gz_badge_defs
           where is_active and (game_id is null or game_id = s.game_id) order by position, id loop
    ok := case d.rule
      when 'finish_game' then true
      when 'perfect_game' then s.wrong = 0
      when 'finish_hard' then s.difficulty = 'hard'
      when 'xp_total' then coalesce((select sum(amount) from public.gz_xp_events where user_id = s.user_id), 0) >= d.threshold
      when 'games_finished' then (select count(*) from public.gz_sessions where user_id = s.user_id and status = 'finished') >= d.threshold
      else false
    end;
    if ok then
      insert into public.gz_badges (user_id, badge, game_id, session_id)
      values (s.user_id, d.id, s.game_id, s.id) on conflict do nothing;
      if found then
        badges := badges || d.id;
      end if;
    end if;
  end loop;
  return jsonb_build_object('points', pts, 'xp', v_xp, 'badges', to_jsonb(badges));
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. What the student receives (fields added only)
-- ---------------------------------------------------------------------------
create or replace function public.gz_session_json(p_session uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', s.id,
    'game_id', s.game_id,
    'unit', s.unit,
    'topic', s.topic,
    'topic_title', (select t.title from public.gz_topics t where t.id = s.topic),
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
    'stage_need', public.gz_stage_need(s.game_id, least(s.stage, 5)),
    'stage_correct', public.gz_stage_correct(s.id, least(s.stage, 5)),
    'has_pending', exists (select 1 from public.gz_answers a where a.session_id = s.id and a.answered_at is null),
    'stage_plan', to_jsonb(s.stage_plan),
    'stages', (
      select jsonb_agg(jsonb_build_object(
        'stage', st.stage, 'title', st.title, 'label', st.label, 'tagline', st.tagline,
        'description', st.description, 'how_to', to_jsonb(st.how_to), 'hint_ar', st.hint_ar,
        'mode', st.mode, 'need', st.need, 'in_plan', st.stage = any (s.stage_plan)
      ) order by st.stage)
      from public.gz_stages st where st.game_id = s.game_id
    )
  )
  from public.gz_sessions s where s.id = p_session;
$$;

-- Same as 20261227000000 plus, for a line of a dialogue, the scene: place,
-- character, voice, intro/outro, the line number and the conversation so far
-- (only lines already answered in this session, with the right reply).
create or replace function public.gz_round_json(p_session uuid, p_round int)
returns jsonb language sql volatile security definer set search_path = '' as $$
  with served as (
    select a.question_id, min(a.id) as first_id, bool_or(a.answered_at is not null) as done,
           bool_or(coalesce(a.is_correct, false)) as ok, min(a.stage) as stage
    from public.gz_answers a
    where a.session_id = p_session and a.round = p_round
    group by a.question_id
  ), s as (
    select * from public.gz_sessions where id = p_session
  )
  select jsonb_build_object(
    'round', p_round,
    'stage', (select min(stage) from served),
    'time_limit', public.gz_time_limit((select game_id from s), (select difficulty from s), (select min(stage) from served)),
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', q.id,
        'kind', q.kind,
        'qtype', q.qtype,
        'skill', q.skill,
        'prompt', q.prompt,
        -- Picture and sound only: the example sentence could give the answer away, so it comes after answering.
        'media', (q.media - 'example') || case when q.media ? 'example' then '{"has_example": true}'::jsonb else '{}'::jsonb end,
        'payload', case
            when q.kind = 'choice' then
              jsonb_build_object('options', (select jsonb_agg(o order by random()) from jsonb_array_elements(q.payload -> 'options') o))
            -- Words of a sentence to put in order: never served in the right order.
            when q.kind = 'order' then
              jsonb_build_object('tokens', (
                select case when jsonb_agg(t order by r) = q.payload -> 'tokens'
                            then (select jsonb_agg(t2 order by n2 desc) from jsonb_array_elements(q.payload -> 'tokens') with ordinality u(t2, n2))
                            else jsonb_agg(t order by r) end
                from (select t, random() as r from jsonb_array_elements(q.payload -> 'tokens') t) x))
            else q.payload end,
        'answered', sv.done,
        'correct', sv.ok,
        'solved', case when sv.done and q.kind = 'match' then
            (select k.answer ->> 0 from public.gz_question_keys k where k.question_id = q.id) end,
        'dialogue', case when q.dialogue_id is null then null else (
            select jsonb_build_object(
              'id', d.id, 'title', d.title, 'place', d.place, 'place_icon', d.place_icon,
              'character', d.character, 'character_icon', d.character_icon, 'voice', d.voice,
              'intro', d.intro, 'outro', d.outro,
              'step', q.dialogue_step,
              'steps', (select count(*) from public.gz_questions x where x.dialogue_id = d.id),
              'history', coalesce((
                select jsonb_agg(jsonb_build_object('npc', x.prompt, 'reply', public.gz_display(x.id, k.answer ->> 0), 'correct', h.ok)
                                 order by x.dialogue_step)
                from public.gz_questions x
                join public.gz_question_keys k on k.question_id = x.id
                join lateral (
                  select bool_or(coalesce(a.is_correct, false)) as ok
                  from public.gz_answers a
                  where a.session_id = p_session and a.question_id = x.id and a.answered_at is not null
                ) h on h.ok is not null
                where x.dialogue_id = d.id and x.dialogue_step < q.dialogue_step
              ), '[]'::jsonb))
            from public.gz_dialogues d where d.id = q.dialogue_id) end
      ) order by sv.first_id)
      from served sv join public.gz_questions q on q.id = sv.question_id
    ), '[]'::jsonb),
    'targets', case when exists (select 1 from served sv join public.gz_questions q on q.id = sv.question_id where q.kind = 'match') then (
      select jsonb_agg(k.answer ->> 0 order by random())
      from served sv join public.gz_question_keys k on k.question_id = sv.question_id
    ) else null end
  );
$$;

-- Same as 20261225000010 plus the topic of each past visit and, for a game with
-- conversations, the functions the student can choose from.
create or replace function public.gz_overview(p_game text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  active_id uuid;
  g public.gz_games;
  talk_stage int;
begin
  if uid is null then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select * into g from public.gz_games where id = p_game and (is_published or public.is_admin());
  select id into active_id from public.gz_sessions where user_id = uid and game_id = p_game and status = 'active';
  select min(stage) into talk_stage from public.gz_stages where game_id = g.id and mode = 'dialogue' and is_active;
  return jsonb_build_object(
    'xp_total', coalesce((select sum(amount)::int from public.gz_xp_events where user_id = uid), 0),
    'badges', coalesce((
      select jsonb_agg(jsonb_build_object('badge', b.badge, 'earned_at', b.earned_at) || public.gz_badge_json(b.badge) order by b.earned_at)
      from public.gz_badges b where b.user_id = uid), '[]'::jsonb),
    'can_play', public.can_view_content(),
    'active', case when active_id is null then null else public.gz_session_json(active_id) end,
    'history', coalesce((
      select jsonb_agg(h order by (h ->> 'finished_at') desc) from (
        select jsonb_build_object('id', id, 'unit', unit, 'topic', topic, 'difficulty', difficulty, 'score', score, 'xp', xp,
                                  'correct', correct, 'wrong', wrong, 'keys', keys, 'finished_at', finished_at) as h
        from public.gz_sessions
        where user_id = uid and game_id = p_game and status = 'finished'
        order by finished_at desc limit 8
      ) x
    ), '[]'::jsonb),
    -- Units that can be played in this game (at least one playable stage).
    'units', coalesce((
      select jsonb_object_agg(u.unit::text, n) from (
        select gu.unit, count(distinct q.id)::int as n
        from public.gz_units gu
        join public.gz_questions q on q.unit = gu.unit and q.is_published
        join public.gz_game_questions gq on gq.question_id = q.id and gq.game_id = p_game
        join public.gz_stages st on st.game_id = gq.game_id and st.stage = gq.stage and st.is_active
        where gu.is_active and g.id is not null and gu.unit = any (g.units)
        group by gu.unit
      ) u
    ), '{}'::jsonb),
    -- Talk Town: the functions, with how many conversations each one has.
    'topics', case when talk_stage is null then null else coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', t.id, 'title', t.title, 'place', t.place, 'icon', t.icon, 'description', t.description,
        'dialogues', (select count(*)::int from public.gz_dialogues d
                      where d.topic = t.id and public.gz_dialogue_ready(g.id, talk_stage, 0, d.id)),
        'done', exists (select 1 from public.gz_sessions s2
                        where s2.user_id = uid and s2.game_id = g.id and s2.topic = t.id and s2.status = 'finished')
      ) order by t.position, t.id)
      from public.gz_topics t where t.is_active
    ), '[]'::jsonb) end,
    'game', case when g.id is null then null else jsonb_build_object(
      'id', g.id, 'title', g.title, 'description', g.description, 'instructions', g.instructions,
      'thumbnail_path', g.thumbnail_path, 'is_active', g.is_active,
      'unit_titles', (select jsonb_object_agg(unit::text, title) from public.gz_units),
      'stages', (
        select jsonb_agg(jsonb_build_object('stage', stage, 'title', title, 'label', label, 'tagline', tagline,
                                            'description', description, 'how_to', to_jsonb(how_to), 'hint_ar', hint_ar,
                                            'mode', mode, 'need', need, 'is_active', is_active) order by stage)
        from public.gz_stages where game_id = g.id),
      'rewards', (select jsonb_object_agg(rule, value) from public.gz_reward_rules where game_id = g.id)
    ) end
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- 6. Admin: dialogues are written, read and removed as a whole
-- ---------------------------------------------------------------------------
-- p: { id?, topic, title, place, place_icon, character, character_icon, voice, intro, outro,
--      unit, difficulty, status, is_sample?, turns: [{ npc, options: [..], correct, explanation }] }
-- Each turn is saved through the question editor's own save (gz_admin_save), as
-- question "<dialogue id>-<n>", then placed in every conversation stage.
create or replace function public.gz_admin_save_dialogue(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  errs text[] := '{}';
  did text := public.gz_clean(p ->> 'id');
  v_topic text := public.gz_clean(p ->> 'topic');
  v_title text := public.gz_clean(p ->> 'title');
  v_place text := public.gz_clean(p ->> 'place');
  v_character text := public.gz_clean(p ->> 'character');
  v_voice text := coalesce(public.gz_clean(p ->> 'voice'), 'female');
  v_unit int;
  v_status text := coalesce(public.gz_clean(p ->> 'status'), 'draft');
  turns jsonb := p -> 'turns';
  n int;
  i int;
  t jsonb;
  form jsonb;
  qid text;
  is_new boolean;
  x record;
begin
  perform public.gz_require_admin();
  if did is null then
    did := 'dlg-' || coalesce(v_topic, 'x') || '-' || substr(md5(gen_random_uuid()::text), 1, 6);
    did := regexp_replace(replace(did, '_', '-'), '[^a-z0-9-]', '', 'g');
  end if;
  if did !~ '^[a-z0-9-]{3,50}$' then
    errs := array_append(errs, 'The dialogue ID may only use small letters, numbers and dashes (3 to 50 characters).');
  end if;
  if v_topic is null or not exists (select 1 from public.gz_topics where id = v_topic) then
    errs := array_append(errs, 'Choose the function this dialogue practises.');
  end if;
  if v_title is null or char_length(v_title) > 120 then errs := array_append(errs, 'Give the dialogue a title (up to 120 characters).'); end if;
  if v_place is null or char_length(v_place) > 60 then errs := array_append(errs, 'Write the place (up to 60 characters).'); end if;
  if v_character is null or char_length(v_character) > 60 then errs := array_append(errs, 'Write who the student talks to (up to 60 characters).'); end if;
  if v_voice not in ('female', 'male') then errs := array_append(errs, 'The voice is female or male.'); end if;
  if char_length(coalesce(p ->> 'intro', '')) > 500 then errs := array_append(errs, 'The introduction is too long (500 characters at most).'); end if;
  if char_length(coalesce(p ->> 'outro', '')) > 300 then errs := array_append(errs, 'The last line is too long (300 characters at most).'); end if;
  v_unit := case when (p ->> 'unit') ~ '^\d{1,2}$' then (p ->> 'unit')::int end;
  if v_unit is null or v_unit not between 1 and 10 then errs := array_append(errs, 'Choose a unit (1 to 10).'); end if;
  if v_status not in ('draft', 'published', 'archived') then errs := array_append(errs, 'Unknown status.'); end if;
  if jsonb_typeof(turns) <> 'array' or jsonb_array_length(turns) not between 1 and 20 then
    errs := array_append(errs, 'A dialogue has 1 to 20 lines.');
  end if;
  if cardinality(errs) > 0 then
    raise exception 'invalid: %', array_to_string(errs, ' | ') using errcode = '22023';
  end if;

  is_new := not exists (select 1 from public.gz_dialogues where id = did);
  insert into public.gz_dialogues (id, topic, title, place, place_icon, character, character_icon, voice, intro, outro)
  values (did, v_topic, v_title, v_place, coalesce(public.gz_clean(p ->> 'place_icon'), '📍'), v_character,
          coalesce(public.gz_clean(p ->> 'character_icon'), '🙂'), v_voice,
          coalesce(public.gz_clean(p ->> 'intro'), ''), coalesce(public.gz_clean(p ->> 'outro'), ''))
  on conflict (id) do update set
    topic = excluded.topic, title = excluded.title, place = excluded.place, place_icon = excluded.place_icon,
    character = excluded.character, character_icon = excluded.character_icon, voice = excluded.voice,
    intro = excluded.intro, outro = excluded.outro;

  n := jsonb_array_length(turns);
  for i in 1 .. n loop
    t := turns -> (i - 1);
    qid := did || '-' || i;
    form := jsonb_build_object('id', qid, 'qtype', 'multiple_choice', 'unit', v_unit,
                               'difficulty', coalesce(public.gz_clean(p ->> 'difficulty'), 'medium'), 'area', 'functions',
                               'prompt', t ->> 'npc', 'options', coalesce(t -> 'options', '[]'::jsonb), 'correct', t -> 'correct',
                               'explanation', coalesce(t ->> 'explanation', ''), 'status', v_status);
    if p ? 'is_sample' then
      form := form || jsonb_build_object('is_sample', p -> 'is_sample');
    end if;
    begin
      perform public.gz_admin_save(form);
    exception when sqlstate '22023' then
      raise exception 'invalid: Line %: %', i, regexp_replace(sqlerrm, '^invalid: ', '') using errcode = '22023';
    end;
    -- A line that belonged to another dialogue cannot be taken over.
    if exists (select 1 from public.gz_questions where id = qid and dialogue_id is not null and dialogue_id <> did) then
      raise exception 'invalid: The question % already belongs to another dialogue.', qid using errcode = '22023';
    end if;
    update public.gz_questions set dialogue_id = did, dialogue_step = i
    where id = qid and (dialogue_id is distinct from did or dialogue_step is distinct from i);
    insert into public.gz_game_questions (game_id, stage, question_id, position)
    select st.game_id, st.stage, qid,
           coalesce((select max(position) + 1 from public.gz_game_questions g2 where g2.game_id = st.game_id and g2.stage = st.stage), 1)
    from public.gz_stages st where st.mode = 'dialogue'
    on conflict do nothing;
  end loop;

  -- Lines removed from the dialogue: deleted, or archived (and detached) once played.
  for x in select q.id from public.gz_questions q where q.dialogue_id = did and q.dialogue_step > n loop
    if exists (select 1 from public.gz_answers where question_id = x.id) then
      delete from public.gz_game_questions where question_id = x.id;
      update public.gz_questions set dialogue_id = null, dialogue_step = null, status = 'archived' where id = x.id;
    else
      delete from public.gz_questions where id = x.id;
    end if;
  end loop;

  return jsonb_build_object('id', did, 'created', is_new, 'lines', n);
end;
$$;

-- The dialogue as the editor shows it.
create or replace function public.gz_admin_dialogue(p_id text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  d public.gz_dialogues;
begin
  perform public.gz_require_admin();
  select * into d from public.gz_dialogues where id = p_id;
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  return to_jsonb(d) || jsonb_build_object(
    'unit', (select unit from public.gz_questions where dialogue_id = d.id order by dialogue_step limit 1),
    'difficulty', (select difficulty from public.gz_questions where dialogue_id = d.id order by dialogue_step limit 1),
    'statuses', (select coalesce(jsonb_agg(distinct status), '[]'::jsonb) from public.gz_questions where dialogue_id = d.id),
    'answered', (select count(*) from public.gz_answers a join public.gz_questions q on q.id = a.question_id where q.dialogue_id = d.id),
    'turns', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', q.id,
        'npc', q.prompt,
        'options', f -> 'options',
        'correct', f -> 'correct',
        'explanation', q.explanation,
        'status', q.status
      ) order by q.dialogue_step), '[]'::jsonb)
      from public.gz_questions q
      cross join lateral (select public.gz_admin_form(q.id) as f) ff
      where q.dialogue_id = d.id)
  );
end;
$$;

create or replace function public.gz_admin_delete_dialogue(p_id text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  n int;
begin
  perform public.gz_require_admin();
  if exists (select 1 from public.gz_answers a join public.gz_questions q on q.id = a.question_id where q.dialogue_id = p_id) then
    raise exception 'invalid: Students have already played this dialogue: archive it instead of deleting it.' using errcode = '22023';
  end if;
  delete from public.gz_questions where dialogue_id = p_id;
  get diagnostics n = row_count;
  delete from public.gz_dialogues where id = p_id;
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  return jsonb_build_object('id', p_id, 'deleted_lines', n);
end;
$$;

-- ---------------------------------------------------------------------------
-- 7. Rights
-- ---------------------------------------------------------------------------
revoke execute on function public.gz_dialogue_ready(text, int, int, text), public.gz_stage_playable(text, int, int, text),
  public.gz_game_questions_dialogue(), public.gz_pick(uuid), public.gz_round_json(uuid, int),
  public.gz_session_json(uuid), public.gz_complete_game(uuid)
  from public, anon, authenticated;
revoke execute on function public.gz_start(text, int, text, boolean, text), public.gz_answer(uuid, text, jsonb),
  public.gz_overview(text) from public, anon;
grant execute on function public.gz_start(text, int, text, boolean, text), public.gz_answer(uuid, text, jsonb),
  public.gz_overview(text) to authenticated;
revoke execute on function public.gz_admin_save_dialogue(jsonb), public.gz_admin_dialogue(text), public.gz_admin_delete_dialogue(text)
  from public, anon;
grant execute on function public.gz_admin_save_dialogue(jsonb), public.gz_admin_dialogue(text), public.gz_admin_delete_dialogue(text)
  to authenticated; -- each one checks gz_require_admin()

-- ---------------------------------------------------------------------------
-- 8. The functions, the game, its stage, rewards and badges
-- ---------------------------------------------------------------------------
insert into public.gz_topics (id, title, place, icon, description, position) values
  ('clarification', 'Expressing lack of understanding & asking for clarification', 'Classroom', '🏫',
   'Tell the teacher you did not understand and ask them to explain.', 1),
  ('opinion', 'Asking for & giving opinions · Agreeing & disagreeing', 'Café', '☕',
   'Share your opinion with friends, agree and disagree politely.', 2),
  ('advice', 'Asking for & giving advice', 'Hospital', '🏥', 'Ask the doctor for advice, and give advice yourself.', 3),
  ('complaining', 'Making & responding to complaints', 'Shop', '🛒', 'Complain politely about a problem and answer a complaint.', 4),
  ('requests', 'Making & responding to requests', 'Library', '📚', 'Ask for things politely, accept and refuse requests.', 5),
  ('apologising', 'Apologising & responding to apologies', 'Home', '🏠', 'Say sorry, give a reason, and accept an apology.', 6),
  ('news', 'Responding to good news & bad news', 'Results day', '🎓', 'Congratulate, show you are happy for someone, or show sympathy.', 7),
  ('suggestions', 'Making & responding to suggestions', 'Youth club', '🎨', 'Suggest ideas, accept them or refuse them politely.', 8),
  ('regrets', 'Expressing regrets & wishes', 'Park', '🌳', 'Talk about what you wish had happened differently.', 9),
  ('certainty', 'Expressing certainty & possibility', 'Police station', '🚓', 'Say what must, might or can''t have happened.', 10),
  ('permission', 'Asking for & giving permission', 'At home', '🏡', 'Ask if you may do something, give or refuse permission.', 11),
  ('defining', 'Defining', 'Science museum', '🔬', 'Explain what a word or a thing is.', 12),
  ('offering', 'Making & responding to offers', 'Dinner', '🍽️', 'Offer help or something to eat, accept or refuse politely.', 13)
on conflict (id) do nothing;

insert into public.gz_games (id, title, description, instructions, category, category_only, difficulty, units, position, is_published, is_active)
values ('talk-town', 'Talk Town',
  'Walk into the places of Talk Town and talk to the people you meet. Choose the right expression at the right moment: every good reply keeps the conversation going.',
  'Choose a function and a level. In each place, someone talks to you: listen, read, and choose what you would say. A wrong reply shows the right one and the conversation goes on. Mistakes cost nothing.',
  'functions', true, 'mixed', '{1,2,3,4,5,6,7,8,9,10}',
  coalesce((select max(position) + 1 from public.gz_games), 3), false, true)
on conflict (id) do nothing;

-- The game's five default stages (gz_game_defaults): stage 1 becomes the conversation,
-- the others are switched off. A stage the teacher has renamed since is left alone.
update public.gz_stages set
  title = 'The conversation', label = 'Conversation', tagline = 'Say the right thing at the right moment.',
  description = 'Someone in town talks to you. Choose the best reply each time to keep the conversation going.',
  how_to = '{"Listen and read what the person says.","Choose the reply that fits the situation.","A wrong reply shows the right one: keep talking!"}',
  hint_ar = 'استمع واقرأ، ثم اختر الرد المناسب للموقف.', mode = 'dialogue', need = 50, time_factor = 2, level_shift = 0
where game_id = 'talk-town' and stage = 1 and title = 'Stage 1';
update public.gz_stages set is_active = false
where game_id = 'talk-town' and stage between 2 and 5 and title = 'Stage ' || stage;

-- Listening takes time: "fast" answers get more seconds than in the other games.
update public.gz_reward_rules set value = case rule when 'fast_easy' then 20 when 'fast_medium' then 16 else 12 end
where game_id = 'talk-town' and rule in ('fast_easy', 'fast_medium', 'fast_hard') and value = public.gz_rule_default(rule);

insert into public.gz_badge_defs (id, title, description, icon, game_id, rule, position) values
  ('smooth_talker', 'Smooth Talker', 'Finished a conversation in Talk Town.', '💬', 'talk-town', 'finish_game', 30),
  ('perfect_speaker', 'Perfect Speaker', 'Finished a Talk Town conversation without a single mistake.', '🎙️', 'talk-town', 'perfect_game', 31)
on conflict (id) do nothing;

notify pgrst, 'reload schema';
