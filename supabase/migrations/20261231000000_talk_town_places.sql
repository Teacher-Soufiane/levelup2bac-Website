-- Level UP 2BAC · Talk Town: choose a function, then the place to talk in.
--
-- The student chooses a function (making requests…), then one of the places where
-- it can be practised (shop, restaurant, classroom…): each ready conversation of the
-- function is a place. The visit plays that conversation, at its own level.
--
-- Additive:
--   * gz_sessions.dialogue_id: the conversation (place) chosen for the visit.
--   * gz_start: an optional p_dialogue (the chosen place). Without it, the game picks
--     a conversation of the function as before; other games are not affected.
--   * gz_pick: plays the chosen conversation.
--   * gz_overview: for each function, its places (ready conversations).
--   * gz_session_json: the chosen conversation and its place.
--   * Ten starter conversations get a different place, so a function can be
--     practised in several places (only those the teacher has not edited yet).
-- No answer, XP record or policy is changed.
--
-- Rollback: re-run gz_pick, gz_start, gz_session_json and gz_overview from
-- 20261230000000_talk_town.sql (drop the 6-argument gz_start first), then
--   alter table public.gz_sessions drop column dialogue_id;

alter table public.gz_sessions add column if not exists dialogue_id text references public.gz_dialogues (id) on update cascade;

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
    -- The conversation the student chose (its place); without a choice, a new
    -- conversation of the function: first one not played yet, then the closest level.
    select array[q.id] into pick
    from public.gz_dialogues d
    join public.gz_questions q on q.dialogue_id = d.id and q.dialogue_step = 1
    where (s.topic is null or d.topic = s.topic) and (s.dialogue_id is null or d.id = s.dialogue_id)
      and public.gz_dialogue_ready(s.game_id, s.stage, s.unit, d.id)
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

drop function if exists public.gz_start(text, int, text, boolean, text);
create or replace function public.gz_start(p_game text, p_unit int, p_difficulty text, p_restart boolean default false,
  p_topic text default null, p_dialogue text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  sid uuid;
  g public.gz_games;
  plan smallint[];
  v_topic text;
  v_dialogue text;
  v_difficulty text := p_difficulty;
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
    -- A chosen place: one ready conversation of this function; its level is the visit's level.
    if p_dialogue is not null then
      select d.id, q.difficulty into v_dialogue, v_difficulty
      from public.gz_dialogues d join public.gz_questions q on q.dialogue_id = d.id and q.dialogue_step = 1
      where d.id = p_dialogue and d.topic = v_topic;
      if v_dialogue is null then
        raise exception 'bad_input' using errcode = '22023';
      end if;
      if not exists (select 1 from public.gz_stages st where st.game_id = p_game and st.mode = 'dialogue' and st.is_active
                     and public.gz_dialogue_ready(p_game, st.stage, p_unit, v_dialogue)) then
        raise exception 'no_questions' using errcode = 'P0001';
      end if;
    end if;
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

  insert into public.gz_sessions (user_id, game_id, unit, difficulty, stage_plan, stage, topic, dialogue_id)
  values (uid, p_game, p_unit, v_difficulty, plan, plan[1], v_topic, v_dialogue)
  returning id into sid;
  return public.gz_session_json(sid);
end;
$$;

create or replace function public.gz_session_json(p_session uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', s.id,
    'game_id', s.game_id,
    'unit', s.unit,
    'topic', s.topic,
    'topic_title', (select t.title from public.gz_topics t where t.id = s.topic),
    'dialogue_id', s.dialogue_id,
    'place', (select d.place from public.gz_dialogues d where d.id = s.dialogue_id),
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
                        where s2.user_id = uid and s2.game_id = g.id and s2.topic = t.id and s2.status = 'finished'),
        -- The places where this function can be practised: one per ready conversation.
        'places', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', d.id, 'title', d.title, 'place', d.place, 'place_icon', d.place_icon,
            'character', d.character, 'character_icon', d.character_icon,
            'difficulty', (select q.difficulty from public.gz_questions q where q.dialogue_id = d.id and q.dialogue_step = 1),
            'lines', (select count(*)::int from public.gz_questions q where q.dialogue_id = d.id),
            'done', exists (select 1 from public.gz_answers a
                            join public.gz_sessions s3 on s3.id = a.session_id
                            join public.gz_questions q on q.id = a.question_id
                            where s3.user_id = uid and s3.status = 'finished' and q.dialogue_id = d.id)
          ) order by public.gz_diff_rank((select q.difficulty from public.gz_questions q where q.dialogue_id = d.id and q.dialogue_step = 1)), d.place, d.id)
          from public.gz_dialogues d
          where d.topic = t.id and public.gz_dialogue_ready(g.id, talk_stage, 0, d.id)
        ), '[]'::jsonb)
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

revoke execute on function public.gz_pick(uuid), public.gz_session_json(uuid) from public, anon, authenticated;
revoke execute on function public.gz_start(text, int, text, boolean, text, text), public.gz_overview(text) from public, anon;
grant execute on function public.gz_start(text, int, text, boolean, text, text), public.gz_overview(text) to authenticated;

-- Starter conversations in more places (drafts the teacher has not edited).
update public.gz_dialogues set place = 'Park', place_icon = '🌳', intro = 'You meet Yasmine in the park after school.'
  where id = 'tt-opinion-1' and updated_at = created_at;
update public.gz_dialogues set place = 'Classroom', place_icon = '🏫', intro = 'Before the lesson starts, Karim is reading a newspaper article about women and work.'
  where id = 'tt-opinion-2' and updated_at = created_at;
update public.gz_dialogues set place = 'Home', place_icon = '🏠', intro = 'Your cousin Nadia, a nurse, is visiting your family. Today she needs YOUR advice.'
  where id = 'tt-advice-3' and updated_at = created_at;
update public.gz_dialogues set place = 'Classroom', place_icon = '🏫', intro = 'You are working with James in class. You want to buy a camera for the school club.'
  where id = 'tt-requests-2' and updated_at = created_at;
update public.gz_dialogues set place = 'Neighbourhood', place_icon = '🏘️', intro = 'Mr Chraibi parked in front of your garage. Your mother can''t take her car out.'
  where id = 'tt-apologising-3' and updated_at = created_at;
update public.gz_dialogues set place = 'School yard', place_icon = '🏫', intro = 'Imane runs to you in the school yard with her results.'
  where id = 'tt-news-2' and updated_at = created_at;
update public.gz_dialogues set place = 'Teacher''s office', place_icon = '🏫', intro = 'Mrs Saidi calls you to her office. She has news for you.'
  where id = 'tt-news-3' and updated_at = created_at;
update public.gz_dialogues set place = 'Café', place_icon = '☕', intro = 'Ahmed emigrated at twenty and came back after forty years. You meet him at a café.'
  where id = 'tt-regrets-3' and updated_at = created_at;
update public.gz_dialogues set place = 'Museum', place_icon = '🏛️', intro = 'A painting disappeared from the city museum. The inspector meets you there: he needs your help.'
  where id = 'tt-certainty-3' and updated_at = created_at;
update public.gz_dialogues set place = 'At home', place_icon = '🏡', intro = 'Emma, from England, is staying with your family for a week.'
  where id = 'tt-offering-2' and updated_at = created_at;

notify pgrst, 'reload schema';
