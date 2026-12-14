-- Level UP 2BAC · LEVEL-UP GAME ZONE: Grammar Battle.
-- Run after 20261227000000_game_admin_3.sql. Additive: no existing row is changed
-- except that game rows get category_only = false (today's behaviour).
--
-- * All-units mode: a session may have unit 0 = questions from every active unit
--   of the game. Units 1-10 behave exactly as before.
-- * gz_games.category_only: when on, the game only takes questions whose skill
--   (area) is the game's category. Checked when a question is placed in the game
--   and again when questions are picked.
-- * The game "grammar-battle" (hidden until published in Game Admin), its five
--   rounds, XP values and two badges.
--
-- Rollback (before any student has played Grammar Battle with unit 0):
--   delete from public.gz_games where id = 'grammar-battle';   -- cascades to its stages, rules, badges, placements, sessions
--   drop trigger gz_game_questions_skill on public.gz_game_questions; drop function public.gz_game_questions_skill();
--   then re-run the previous gz_stage_playable / gz_pick / gz_start from 20261225000010 and 20261225000100,
--   alter table public.gz_sessions drop constraint gz_sessions_unit_check, add constraint gz_sessions_unit_check check (unit between 1 and 10);
--   alter table public.gz_games drop column category_only; drop function public.gz_fits(text, int, int, text);

alter table public.gz_games add column if not exists category_only boolean not null default false;

alter table public.gz_sessions drop constraint if exists gz_sessions_unit_check;
alter table public.gz_sessions add constraint gz_sessions_unit_check check (unit between 0 and 10);

-- Can a question of this unit and skill play in this game and session unit?
create or replace function public.gz_fits(p_game text, p_unit int, p_q_unit int, p_q_area text)
returns boolean language sql stable security definer set search_path = '' as $$
  select (p_q_unit = p_unit
          or (p_unit = 0 and exists (
                select 1 from public.gz_games g join public.gz_units u on u.unit = p_q_unit and u.is_active
                where g.id = p_game and p_q_unit = any (g.units))))
     and not exists (select 1 from public.gz_games g where g.id = p_game and g.category_only and g.category <> p_q_area);
$$;

create or replace function public.gz_stage_playable(p_game text, p_unit int, p_stage int)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.gz_stages st
    join public.gz_game_questions gq on gq.game_id = st.game_id and gq.stage = st.stage
    join public.gz_questions q on q.id = gq.question_id
    where st.game_id = p_game and st.stage = p_stage and st.is_active
      and public.gz_fits(p_game, p_unit, q.unit, q.area) and q.is_published
      and (case when st.mode = 'board' then q.kind = 'match' else q.kind <> 'match' end)
  );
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
      where gq.game_id = s.game_id and gq.stage = s.stage and public.gz_fits(s.game_id, s.unit, q.unit, q.area) and q.is_published and q.kind <> 'match'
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

create or replace function public.gz_start(p_game text, p_unit int, p_difficulty text, p_restart boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  sid uuid;
  g public.gz_games;
  plan smallint[];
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

  select id into sid from public.gz_sessions where user_id = uid and game_id = p_game and status = 'active' for update;
  if sid is not null and not coalesce(p_restart, false) then
    return public.gz_session_json(sid);
  end if;

  select array_agg(n::smallint order by n) into plan
  from generate_series(1, 5) n
  where public.gz_stage_playable(p_game, p_unit, n);
  -- Unit 0 = all the units of the game (only active units are picked, see gz_fits).
  if plan is null or (p_unit > 0 and (not (p_unit = any (g.units))
     or not exists (select 1 from public.gz_units where unit = p_unit and is_active))) then
    raise exception 'no_questions' using errcode = 'P0001';
  end if;
  if sid is not null then
    update public.gz_sessions set status = 'abandoned', updated_at = now() where id = sid;
  end if;

  insert into public.gz_sessions (user_id, game_id, unit, difficulty, stage_plan, stage)
  values (uid, p_game, p_unit, p_difficulty, plan, plan[1])
  returning id into sid;
  return public.gz_session_json(sid);
end;
$$;

-- A game that takes one skill only refuses questions of another skill, whichever
-- screen places them (editor, bulk creator, stages, import, duplicate).
create or replace function public.gz_game_questions_skill()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  g public.gz_games;
  q_area text;
begin
  select * into g from public.gz_games where id = new.game_id;
  if g.category_only then
    select area into q_area from public.gz_questions where id = new.question_id;
    if q_area is distinct from g.category then
      raise exception 'invalid: % only takes % questions.', g.title,
        coalesce((select title from public.gz_areas where id = g.category), g.category) using errcode = '22023';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists gz_game_questions_skill on public.gz_game_questions;
create trigger gz_game_questions_skill before insert or update on public.gz_game_questions
  for each row execute function public.gz_game_questions_skill();

-- The game, hidden from students until it is published in Game Admin.
insert into public.gz_games (id, title, description, instructions, category, category_only, difficulty, units, position, is_published, is_active)
values ('grammar-battle', 'Grammar Battle',
  'Face five grammar opponents in timed battles. Every correct answer is a hit: defeat them all to become the Grammar Champion.',
  'Choose a unit, or all units, and a difficulty. Answer each grammar question before the time runs out: every correct answer hits your opponent. Fast answers and answer streaks hit harder. Mistakes cost nothing: read the explanation and keep fighting.',
  'grammar', true, 'mixed', '{1,2,3,4,5,6,7,8,9,10}',
  coalesce((select max(position) + 1 from public.gz_games), 2), false, true)
on conflict (id) do nothing;

insert into public.gz_stages (game_id, stage, title, label, tagline, description, how_to, hint_ar, mode, need, time_factor, level_shift) values
  ('grammar-battle', 1, 'The Apprentice', 'Round 1', 'A first duel to warm up.',
   'Your first opponent is still learning. Land enough correct answers to win the round.',
   '{"Read the sentence carefully.","Choose or write the correct form.","Each correct answer is a hit."}', 'اقرأ الجملة جيداً واختر الصيغة الصحيحة.', 'single', 3, 0.8, -1),
  ('grammar-battle', 2, 'The Knight', 'Round 2', 'Sharper questions, less time.',
   'The Knight knows the tenses well. Keep your answers accurate.',
   '{"Watch the time words (since, yet, already…).","Fast answers hit harder."}', 'انتبه إلى كلمات الزمن.', 'single', 4, 0.7, 0),
  ('grammar-battle', 3, 'The Champion', 'Round 3', 'Build a streak.',
   'The Champion strikes back fast. Three correct answers in a row make a combo.',
   '{"Look at the whole sentence before answering.","Combos give bonus points."}', 'سلسلة من الإجابات الصحيحة تمنحك مكافأة.', 'single', 4, 0.65, 0),
  ('grammar-battle', 4, 'The Warlord', 'Round 4', 'Harder structures.',
   'The Warlord brings conditionals, passives and reported speech.',
   '{"Check the verb form and the word order.","Read the explanation after a mistake."}', 'تحقق من صيغة الفعل وترتيب الكلمات.', 'single', 5, 0.6, 1),
  ('grammar-battle', 5, 'The Grammar King', 'Final round', 'The last battle.',
   'Defeat the Grammar King to win the battle and the Grammar Champion badge.',
   '{"Stay calm and read twice.","Every hit counts."}', 'المعركة الأخيرة: ركّز!', 'single', 5, 0.55, 1)
-- Inserting the game already made five default stages (gz_game_defaults): replace
-- them, but never a stage the teacher has renamed since.
on conflict (game_id, stage) do update set
  title = excluded.title, label = excluded.label, tagline = excluded.tagline, description = excluded.description,
  how_to = excluded.how_to, hint_ar = excluded.hint_ar, mode = excluded.mode, need = excluded.need,
  time_factor = excluded.time_factor, level_shift = excluded.level_shift
where public.gz_stages.title = 'Stage ' || public.gz_stages.stage;

insert into public.gz_reward_rules (game_id, rule, value)
select 'grammar-battle', r, public.gz_rule_default(r)
from unnest(array['correct', 'speed', 'combo', 'combo_every', 'stage', 'game', 'fast_easy', 'fast_medium', 'fast_hard']) r
on conflict (game_id, rule) do nothing;

insert into public.gz_badge_defs (id, title, description, icon, game_id, rule, position) values
  ('grammar_champion', 'Grammar Champion', 'Won a Grammar Battle.', '⚔️', 'grammar-battle', 'finish_game', 20),
  ('grammar_flawless', 'Flawless Fighter', 'Won a Grammar Battle without a single mistake.', '🛡️', 'grammar-battle', 'perfect_game', 21)
on conflict (id) do nothing;

revoke execute on function public.gz_fits(text, int, int, text), public.gz_game_questions_skill() from public, anon, authenticated;

notify pgrst, 'reload schema';
