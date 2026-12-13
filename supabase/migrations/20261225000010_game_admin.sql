-- Level UP 2BAC · LEVEL-UP GAME ADMIN
--
-- The Game Zone becomes editable from /admin/game-zone. This migration only ADDS:
--   * columns on gz_games and gz_questions (nothing removed; is_published becomes
--     a value computed from the new status column);
--   * curriculum (gz_units, gz_areas), stages (gz_stages), the questions of each
--     game and stage (gz_game_questions), reward rules (gz_reward_rules), badge
--     definitions (gz_badge_defs) and an audit log (gz_admin_log);
--   * admin functions that validate every question before it is saved.
-- Today's settings of The Lost Treasure (stage texts, goals, timers, XP values,
-- badges, and which question plays in which stage) are copied in as data, so the
-- game plays exactly as before until a teacher changes something.
-- Students' sessions, answers, XP and badges are never rewritten. Questions and
-- games that students have played can no longer be deleted (only archived or
-- deactivated), so their history always stays.

-- ---------------------------------------------------------------------------
-- 1. Curriculum: the 10 units of Ticket 2 and the skill areas
-- ---------------------------------------------------------------------------
create table public.gz_units (
  unit smallint primary key check (unit between 1 and 10),
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into public.gz_units (unit, title) values
  (1, 'Gifts of Youth'), (2, 'Humour'), (3, 'Education'), (4, 'Sustainable Development'),
  (5, 'Women & Power'), (6, 'Cultural Values'), (7, 'Citizenship'),
  (8, 'International Organisations'), (9, 'Advances in Science & Technology'), (10, 'Brain Drain');

create table public.gz_areas (
  id text primary key check (id ~ '^[a-z_]{2,30}$'),
  title text not null check (char_length(title) between 1 and 60),
  description text not null default '' check (char_length(description) <= 500),
  position integer not null default 0,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into public.gz_areas (id, title, position) values
  ('vocabulary', 'Vocabulary', 1), ('grammar', 'Grammar', 2), ('functions', 'Functions', 3),
  ('reading', 'Reading', 4), ('writing', 'Writing', 5);

-- ---------------------------------------------------------------------------
-- 2. Games: details shown on the Game Zone, and history protection
-- ---------------------------------------------------------------------------
-- The id is the game's address (slug). It cannot change after creation, because
-- XP records name the game: a renamed game would pay its XP a second time.
alter table public.gz_games
  add column description text not null default '' check (char_length(description) <= 2000),
  add column instructions text not null default '' check (char_length(instructions) <= 4000),
  add column thumbnail_path text check (thumbnail_path is null or char_length(thumbnail_path) <= 300),
  add column category text not null default 'vocabulary' references public.gz_areas (id) on update cascade,
  add column difficulty text not null default 'mixed' check (difficulty in ('easy', 'medium', 'hard', 'mixed')),
  add column units smallint[] not null default '{1,2,3,4,5,6,7,8,9,10}'
    check (units <@ '{1,2,3,4,5,6,7,8,9,10}'::smallint[] and cardinality(units) between 1 and 10),
  add column position integer not null default 0,
  add column is_active boolean not null default true,
  add column updated_at timestamptz not null default now();
create trigger gz_games_touch_updated_at before update on public.gz_games
  for each row execute function public.touch_updated_at();

update public.gz_games set
  description = 'Explore a forgotten island, beat five vocabulary challenges, collect five golden keys and open the treasure chest.',
  instructions = 'Legend says that a mysterious treasure is hidden somewhere on a forgotten island. Only the smartest adventurers can find it. Five challenges stand between you and the treasure. Are you ready?',
  position = 1
where id = 'lost-treasure';

-- A game or question that students have played keeps its history: deleting it
-- is refused (deactivate or archive it instead).
alter table public.gz_sessions drop constraint gz_sessions_game_id_fkey;
alter table public.gz_sessions add constraint gz_sessions_game_id_fkey
  foreign key (game_id) references public.gz_games (id) on delete restrict;
alter table public.gz_answers drop constraint gz_answers_question_id_fkey;
alter table public.gz_answers add constraint gz_answers_question_id_fkey
  foreign key (question_id) references public.gz_questions (id) on delete restrict;

-- The stages an adventure includes, decided when it starts (stages that are off
-- or have no questions for the unit are left out). Existing adventures: all five.
alter table public.gz_sessions add column stage_plan smallint[] not null default '{1,2,3,4,5}';

-- ---------------------------------------------------------------------------
-- 3. Stages of each game (numbers 1 to 5 never change: progress refers to them)
-- ---------------------------------------------------------------------------
--   mode 'board'  : matching boards of 4 pairs (matching questions only)
--   mode 'single' : one question at a time (every other type)
create table public.gz_stages (
  game_id text not null references public.gz_games (id) on delete cascade,
  stage smallint not null check (stage between 1 and 5),
  title text not null check (char_length(title) between 1 and 80),
  label text not null default '' check (char_length(label) <= 60),
  tagline text not null default '' check (char_length(tagline) <= 160),
  description text not null default '' check (char_length(description) <= 1000),
  how_to text[] not null default '{}' check (cardinality(how_to) <= 6),
  hint_ar text not null default '' check (char_length(hint_ar) <= 400),
  mode text not null default 'single' check (mode in ('board', 'single')),
  need smallint not null default 4 check (need between 1 and 50),
  time_factor numeric(3, 2) not null default 1 check (time_factor between 0.3 and 3),
  level_shift smallint not null default 0 check (level_shift between -1 and 1),
  order_mode text not null default 'random' check (order_mode in ('random', 'fixed')),
  is_active boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (game_id, stage)
);
create trigger gz_stages_touch_updated_at before update on public.gz_stages
  for each row execute function public.touch_updated_at();

insert into public.gz_stages (game_id, stage, title, label, tagline, description, how_to, hint_ar, mode, need, time_factor, level_shift) values
  ('lost-treasure', 1, 'The Word Hunter', 'Vocabulary Matching', 'Hunt the words hidden in the jungle.',
   'The jungle is full of lost words. Catch each one and match it with its partner to earn the first golden key.',
   array['Tap a word on the left.', 'Then tap its definition, synonym or antonym on the right.', 'Each board has 4 pairs. Watch the label on each word.'],
   'اختر كلمة ثم اختر ما يناسبها: التعريف أو المرادف أو الضد.', 'board', 8, 2, 0),
  ('lost-treasure', 2, 'The Secret Code', 'Guess the Word', 'Crack the code carved on the cave wall.',
   'A locked cave door shows words with missing letters. Read each clue and type the secret word to open it.',
   array['Read the clue.', 'Type the missing letters (keyboard or the letter pad).', 'Press Check when the word is complete.'],
   'اقرأ التلميح واكتب الحروف الناقصة لتكوين الكلمة السرية.', 'single', 4, 1, 0),
  ('lost-treasure', 3, 'The Danger Bridge', 'Context Challenge', 'One wrong plank and you wobble.',
   'An old rope bridge crosses the canyon. Each right word is a solid plank. Choose carefully to reach the other side.',
   array['Read the whole sentence.', 'Choose the word or expression that fits the context.', 'Press Check answer.'],
   'اقرأ الجملة كاملة واختر الكلمة أو التعبير المناسب للسياق.', 'single', 4, 1, 0),
  ('lost-treasure', 4, 'The Ancient Temple', 'Vocabulary Mastery', 'The temple tests true word masters.',
   'Inside the temple, the walls ask about word families, collocations and the word that does not belong.',
   array['Word formation: choose the right form (noun, adjective…).', 'Collocations: choose the word that naturally goes with another.', 'Odd one out: find the word that does not belong.'],
   'اشتقاق الكلمات، المتلازمات اللفظية، والكلمة الدخيلة.', 'single', 4, 1, 0),
  ('lost-treasure', 5, 'The Final Guardian', 'Final Challenge', 'Beat the Guardian against the clock.',
   'The Guardian of the treasure wakes up. Mixed, harder questions, and less time. Answer well to unlock the chest!',
   array['Mixed questions from the whole unit, one level harder.', 'The clock is faster here.', 'Wrong answers never cost points: keep going!'],
   'أسئلة متنوعة وأصعب مع وقت أقل. الخطأ لا يُنقص نقاطك.', 'single', 5, 0.7, 1);

-- ---------------------------------------------------------------------------
-- 4. Question bank: teacher-facing type, skill area, status
-- ---------------------------------------------------------------------------
-- qtype is what the teacher picks; kind is how the game plays it:
--   multiple_choice, true_false, odd_one_out, context_vocab      -> choice
--   fill_blank, word_formation   -> choice (with options) or text (typed answer)
--   matching, synonym_antonym    -> match (pairs on a board)
--   guess_word                   -> letters
--   sentence_order               -> order (tap the words in the right order)
alter table public.gz_questions drop constraint gz_questions_kind_check;
alter table public.gz_questions add constraint gz_questions_kind_check
  check (kind in ('match', 'letters', 'choice', 'text', 'order'));
alter table public.gz_questions drop constraint gz_questions_skill_check;
alter table public.gz_questions add constraint gz_questions_skill_check check (skill in (
  'definition', 'synonym', 'antonym',
  'missing_letters', 'definition_guess', 'riddle',
  'context', 'expression',
  'word_formation', 'collocation', 'odd_one_out',
  'challenge',
  'multiple_choice', 'true_false', 'fill_blank', 'sentence_order'
));

alter table public.gz_questions
  add column qtype text check (qtype in (
    'multiple_choice', 'true_false', 'matching', 'fill_blank', 'guess_word',
    'sentence_order', 'word_formation', 'odd_one_out', 'synonym_antonym', 'context_vocab'
  )),
  add column area text not null default 'vocabulary' references public.gz_areas (id) on update cascade,
  add column status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  add column created_by uuid references public.profiles (id) on delete set null;

update public.gz_questions set qtype = case
    when kind = 'match' and skill in ('synonym', 'antonym') then 'synonym_antonym'
    when kind = 'match' then 'matching'
    when kind = 'letters' then 'guess_word'
    when skill = 'word_formation' then 'word_formation'
    when skill = 'odd_one_out' then 'odd_one_out'
    when skill in ('context', 'expression') and prompt ~ '_{3,}' then 'context_vocab'
    else 'multiple_choice'
  end,
  status = case when is_published then 'published' else 'archived' end;
alter table public.gz_questions alter column qtype set not null;

-- is_published now follows status (the game functions keep reading it).
drop index public.gz_questions_pick_idx;
alter table public.gz_questions drop column is_published;
alter table public.gz_questions add column is_published boolean generated always as (status = 'published') stored;
create index gz_questions_pick_idx on public.gz_questions (unit, is_published);
create index gz_questions_bank_idx on public.gz_questions (unit, qtype, difficulty, status);

-- ---------------------------------------------------------------------------
-- 5. Which questions play in which game and stage (one question, many games)
-- ---------------------------------------------------------------------------
create table public.gz_game_questions (
  game_id text not null,
  stage smallint not null,
  question_id text not null references public.gz_questions (id) on delete cascade,
  position integer not null default 0,
  added_at timestamptz not null default now(),
  primary key (game_id, stage, question_id),
  foreign key (game_id, stage) references public.gz_stages (game_id, stage) on delete cascade
);
create index gz_game_questions_question_idx on public.gz_game_questions (question_id);

-- Today's rule, as data: stage by skill.
insert into public.gz_game_questions (game_id, stage, question_id, position)
select 'lost-treasure', st, id, row_number() over (partition by st order by id)
from (
  select id, case
      when skill in ('definition', 'synonym', 'antonym') and kind = 'match' then 1
      when skill in ('missing_letters', 'definition_guess', 'riddle') then 2
      when skill in ('context', 'expression') then 3
      when skill in ('word_formation', 'collocation', 'odd_one_out') then 4
      else 5
    end as st
  from public.gz_questions
) x;

-- ---------------------------------------------------------------------------
-- 6. Rewards: XP values per game, badge definitions
-- ---------------------------------------------------------------------------
-- Changing a value only affects XP earned from then on: past XP stays as it was.
create table public.gz_reward_rules (
  game_id text not null references public.gz_games (id) on delete cascade,
  rule text not null check (rule in ('correct', 'speed', 'combo', 'combo_every', 'stage', 'game', 'fast_easy', 'fast_medium', 'fast_hard')),
  value integer not null check (
    case
      when rule = 'combo_every' then value between 2 and 20
      when rule like 'fast_%' then value between 1 and 120
      else value between 0 and 1000
    end
  ),
  updated_at timestamptz not null default now(),
  primary key (game_id, rule)
);
create trigger gz_reward_rules_touch_updated_at before update on public.gz_reward_rules
  for each row execute function public.touch_updated_at();

create or replace function public.gz_rule_default(p_rule text)
returns int language sql immutable set search_path = '' as $$
  select case p_rule
    when 'correct' then 10 when 'speed' then 5 when 'combo' then 15 when 'combo_every' then 3
    when 'stage' then 20 when 'game' then 50
    when 'fast_easy' then 12 when 'fast_medium' then 10 when 'fast_hard' then 8
  end;
$$;

insert into public.gz_reward_rules (game_id, rule, value)
select 'lost-treasure', r, public.gz_rule_default(r)
from unnest(array['correct', 'speed', 'combo', 'combo_every', 'stage', 'game', 'fast_easy', 'fast_medium', 'fast_hard']) r;

-- Badges (and achievements: badges with a threshold). Earned badges stay in
-- gz_badges even if their definition is switched off.
create table public.gz_badge_defs (
  id text primary key check (id ~ '^[a-z0-9_]{2,40}$'),
  title text not null check (char_length(title) between 1 and 60),
  description text not null default '' check (char_length(description) <= 300),
  icon text not null default '🏅' check (char_length(icon) between 1 and 8),
  game_id text references public.gz_games (id) on delete cascade, -- null = any game
  rule text not null check (rule in ('finish_game', 'perfect_game', 'finish_hard', 'xp_total', 'games_finished')),
  threshold integer not null default 0 check (threshold between 0 and 1000000),
  position integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger gz_badge_defs_touch_updated_at before update on public.gz_badge_defs
  for each row execute function public.touch_updated_at();
insert into public.gz_badge_defs (id, title, description, icon, game_id, rule, position) values
  ('treasure_hunter', 'Treasure Hunter', 'Found the Lost Treasure.', '🏆', 'lost-treasure', 'finish_game', 1),
  ('perfect_explorer', 'Perfect Explorer', 'A whole adventure without a single mistake.', '💎', 'lost-treasure', 'perfect_game', 2),
  ('island_legend', 'Island Legend', 'Found the treasure on Hard.', '👑', 'lost-treasure', 'finish_hard', 3);

-- A new game starts with five stages and the usual XP values.
create or replace function public.gz_game_defaults()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.gz_stages (game_id, stage, title, mode, need, time_factor, level_shift)
  select new.id, n, 'Stage ' || n, case when n = 1 then 'board' else 'single' end,
         case n when 1 then 8 when 5 then 5 else 4 end,
         case n when 1 then 2 when 5 then 0.7 else 1 end,
         case when n = 5 then 1 else 0 end
  from generate_series(1, 5) n
  on conflict do nothing;
  insert into public.gz_reward_rules (game_id, rule, value)
  select new.id, r, public.gz_rule_default(r)
  from unnest(array['correct', 'speed', 'combo', 'combo_every', 'stage', 'game', 'fast_easy', 'fast_medium', 'fast_hard']) r
  on conflict do nothing;
  return new;
end;
$$;
create trigger gz_games_defaults after insert on public.gz_games
  for each row execute function public.gz_game_defaults();

-- ---------------------------------------------------------------------------
-- 7. Audit log: every change an admin makes in the Game Zone
-- ---------------------------------------------------------------------------
create table public.gz_admin_log (
  id bigint generated always as identity primary key,
  admin_id uuid references public.profiles (id) on delete set null,
  action text not null check (action in ('create', 'update', 'delete', 'import')),
  entity text not null,
  entity_id text not null,
  summary text not null default '',
  details jsonb,
  created_at timestamptz not null default now()
);
create index gz_admin_log_created_idx on public.gz_admin_log (created_at desc);
create index gz_admin_log_entity_idx on public.gz_admin_log (entity, entity_id);

create or replace function public.gz_log_change()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
  n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
  r jsonb := coalesce(n, o);
  changed jsonb;
  ent text := replace(tg_table_name, 'gz_', '');
  eid text;
begin
  eid := case tg_table_name
    when 'gz_stages' then concat_ws(':', r ->> 'game_id', r ->> 'stage')
    when 'gz_game_questions' then concat_ws(':', r ->> 'game_id', r ->> 'stage', r ->> 'question_id')
    when 'gz_reward_rules' then concat_ws(':', r ->> 'game_id', r ->> 'rule')
    when 'gz_question_keys' then r ->> 'question_id'
    when 'gz_units' then r ->> 'unit'
    else r ->> 'id' end;
  if tg_op = 'UPDATE' then
    select jsonb_object_agg(k, jsonb_build_object('from', o -> k, 'to', n -> k)) into changed
    from jsonb_object_keys(n) k
    where k not in ('updated_at', 'is_published') and (o -> k) is distinct from (n -> k);
    if changed is null then
      return new;
    end if;
  end if;
  insert into public.gz_admin_log (admin_id, action, entity, entity_id, details)
  values ((select auth.uid()),
          case tg_op when 'INSERT' then 'create' when 'UPDATE' then 'update' else 'delete' end,
          ent, coalesce(eid, '?'),
          case tg_op when 'UPDATE' then changed when 'INSERT' then n else o end);
  return coalesce(new, old);
end;
$$;

create trigger gz_games_log after insert or update or delete on public.gz_games for each row execute function public.gz_log_change();
create trigger gz_questions_log after insert or update or delete on public.gz_questions for each row execute function public.gz_log_change();
create trigger gz_question_keys_log after insert or update or delete on public.gz_question_keys for each row execute function public.gz_log_change();
create trigger gz_stages_log after update on public.gz_stages for each row execute function public.gz_log_change();
create trigger gz_game_questions_log after insert or delete on public.gz_game_questions for each row execute function public.gz_log_change();
create trigger gz_units_log after update on public.gz_units for each row execute function public.gz_log_change();
create trigger gz_areas_log after insert or update or delete on public.gz_areas for each row execute function public.gz_log_change();
create trigger gz_reward_rules_log after update on public.gz_reward_rules for each row execute function public.gz_log_change();
create trigger gz_badge_defs_log after insert or update or delete on public.gz_badge_defs for each row execute function public.gz_log_change();

-- ---------------------------------------------------------------------------
-- 8. Row level security for the new tables
-- ---------------------------------------------------------------------------
alter table public.gz_units enable row level security;
alter table public.gz_areas enable row level security;
alter table public.gz_stages enable row level security;
alter table public.gz_game_questions enable row level security;
alter table public.gz_reward_rules enable row level security;
alter table public.gz_badge_defs enable row level security;
alter table public.gz_admin_log enable row level security;

-- Titles and settings students may see (no answers anywhere in these).
create policy "Read units" on public.gz_units for select to authenticated using (true);
create policy "Read areas" on public.gz_areas for select to authenticated using (true);
create policy "Read stages" on public.gz_stages for select to authenticated using (true);
create policy "Read reward rules" on public.gz_reward_rules for select to authenticated using (true);
create policy "Read badge definitions" on public.gz_badge_defs for select to authenticated using (true);
-- Admins only.
create policy "Admins read stage questions" on public.gz_game_questions for select to authenticated using ((select public.is_admin()));
create policy "Admins read the game log" on public.gz_admin_log for select to authenticated using ((select public.is_admin()));
create policy "Admins manage units" on public.gz_units for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage areas" on public.gz_areas for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage stages" on public.gz_stages for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage stage questions" on public.gz_game_questions for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage reward rules" on public.gz_reward_rules for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage badges" on public.gz_badge_defs for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

revoke all on public.gz_units, public.gz_areas, public.gz_stages, public.gz_game_questions,
  public.gz_reward_rules, public.gz_badge_defs, public.gz_admin_log from anon;
grant select, insert, update, delete on public.gz_units, public.gz_areas, public.gz_stages,
  public.gz_game_questions, public.gz_reward_rules, public.gz_badge_defs to authenticated; -- RLS: writes admins only
grant select on public.gz_admin_log to authenticated; -- RLS: admins only; written by triggers
revoke insert, update, delete on public.gz_admin_log from authenticated;

-- ---------------------------------------------------------------------------
-- 9. Game rules read from the tables
-- ---------------------------------------------------------------------------
create or replace function public.gz_rule(p_game text, p_rule text)
returns int language sql stable security definer set search_path = '' as $$
  select coalesce((select value from public.gz_reward_rules where game_id = p_game and rule = p_rule),
                  public.gz_rule_default(p_rule));
$$;

create or replace function public.gz_stage_cfg(p_game text, p_stage int)
returns public.gz_stages language sql stable security definer set search_path = '' as $$
  select * from public.gz_stages where game_id = p_game and stage = p_stage;
$$;

-- A stage can be played for a unit when it is on and has at least one published
-- question of the right kind for that unit.
create or replace function public.gz_stage_playable(p_game text, p_unit int, p_stage int)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.gz_stages st
    join public.gz_game_questions gq on gq.game_id = st.game_id and gq.stage = st.stage
    join public.gz_questions q on q.id = gq.question_id
    where st.game_id = p_game and st.stage = p_stage and st.is_active
      and q.unit = p_unit and q.is_published
      and (case when st.mode = 'board' then q.kind = 'match' else q.kind <> 'match' end)
  );
$$;

create or replace function public.gz_stage_need(p_game text, p_stage int)
returns int language sql stable security definer set search_path = '' as $$
  select coalesce((select need from public.gz_stages where game_id = p_game and stage = p_stage), 4);
$$;

create or replace function public.gz_time_limit(p_game text, p_difficulty text, p_stage int)
returns int language sql stable security definer set search_path = '' as $$
  select greatest(5, round(
    (case p_difficulty when 'easy' then 45 when 'medium' then 35 else 25 end)
    * coalesce((select time_factor from public.gz_stages where game_id = p_game and stage = p_stage), 1)
  ))::int;
$$;

-- The next stage of an adventure after p_stage (6 = none left).
create or replace function public.gz_next_stage(p_plan smallint[], p_stage int)
returns int language sql immutable set search_path = '' as $$
  select coalesce((select min(x) from unnest(p_plan) x where x > p_stage), 6);
$$;

-- The old fixed-rule helpers are replaced by the table-driven ones above.
drop function if exists public.gz_stage_skills(int);
drop function if exists public.gz_stage_need(int);
drop function if exists public.gz_round_size(int);
drop function if exists public.gz_time_limit(text, int);
drop function if exists public.gz_fast_seconds(text);

-- XP of 0 is allowed in the rules (that reward is then off).
create or replace function public.gz_award(p_user uuid, p_session uuid, p_reason text, p_ref text, p_amount int)
returns int language plpgsql security definer set search_path = '' as $$
declare
  added int;
begin
  if coalesce(p_amount, 0) <= 0 then
    return 0;
  end if;
  insert into public.gz_xp_events (user_id, session_id, reason, ref, amount)
  values (p_user, p_session, p_reason, p_ref, p_amount)
  on conflict (user_id, reason, ref) do nothing
  returning amount into added;
  return coalesce(added, 0);
end;
$$;

create or replace function public.gz_badge_json(p_badge text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select jsonb_build_object('id', id, 'title', title, 'description', description, 'icon', icon)
       from public.gz_badge_defs where id = p_badge),
    jsonb_build_object('id', p_badge, 'title', initcap(replace(p_badge, '_', ' ')), 'description', '', 'icon', '🏅'));
$$;

-- Chooses the next round's questions (stores nothing). The questions assigned to
-- the stage, for the adventure's unit, not asked yet in this adventure, closest
-- difficulty first (then the teacher's order, or at random). When none are left,
-- the questions missed in this stage come back (second chance). Null = nothing.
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
      where gq.game_id = s.game_id and gq.stage = s.stage and q.unit = s.unit and q.is_published and q.kind = 'match'
      group by q.skill
    ) x;
    select count(distinct round) into board from public.gz_answers where session_id = s.id and stage = s.stage;
    for i in 0 .. coalesce(cardinality(skills), 0) - 1 loop
      sk := skills[((board + i) % cardinality(skills)) + 1];
      select array_agg(id) into pick from (
        select q.id from public.gz_game_questions gq join public.gz_questions q on q.id = gq.question_id
        where gq.game_id = s.game_id and gq.stage = s.stage and q.unit = s.unit and q.is_published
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
      where gq.game_id = s.game_id and gq.stage = s.stage and q.unit = s.unit and q.is_published and q.kind <> 'match'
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

-- The questions of a round as the student receives them (never the answers).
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

-- Closes an adventure: treasure bonus and badges. Returns what was added.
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
  v_xp := public.gz_award(s.user_id, s.id, 'game', s.game_id || ':' || s.unit || ':' || s.difficulty, pts);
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

revoke execute on function public.gz_rule(text, text), public.gz_stage_cfg(text, int), public.gz_stage_playable(text, int, int),
  public.gz_stage_need(text, int), public.gz_time_limit(text, text, int), public.gz_award(uuid, uuid, text, text, int),
  public.gz_pick(uuid), public.gz_session_json(uuid), public.gz_round_json(uuid, int), public.gz_complete_game(uuid),
  public.gz_badge_json(text), public.gz_game_defaults(), public.gz_log_change()
  from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 10. Student API (same names, inputs and fields as before; fields only added)
-- ---------------------------------------------------------------------------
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
  select * into g from public.gz_games where id = p_game and is_published and is_active;
  if not found then
    raise exception 'no_game' using errcode = 'P0001';
  end if;
  if p_difficulty not in ('easy', 'medium', 'hard') or p_unit not between 1 and 10 then
    raise exception 'bad_input' using errcode = '22023';
  end if;

  select id into sid from public.gz_sessions where user_id = uid and game_id = p_game and status = 'active' for update;
  if sid is not null and not coalesce(p_restart, false) then
    return public.gz_session_json(sid);
  end if;

  select array_agg(n::smallint order by n) into plan
  from generate_series(1, 5) n
  where public.gz_stage_playable(p_game, p_unit, n);
  if plan is null or not (p_unit = any (g.units))
     or not exists (select 1 from public.gz_units where unit = p_unit and is_active) then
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

-- The round to play now: the one waiting for answers (after a refresh), else a
-- new one. A stage that has nothing to ask (the teacher removed its questions
-- during the adventure) is skipped without a key.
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

  loop
    if s.status <> 'active' or s.stage > 5 then
      return jsonb_build_object('session', public.gz_session_json(s.id), 'round', null);
    end if;

    select round into pending_round from public.gz_answers
    where session_id = s.id and answered_at is null order by id limit 1;
    if pending_round is not null then
      return jsonb_build_object('session', public.gz_session_json(s.id), 'round', public.gz_round_json(s.id, pending_round));
    end if;

    pick := public.gz_pick(s.id);
    exit when pick is not null;

    -- Nothing to ask in this stage: move on (the game ends after the last one).
    update public.gz_sessions set stage = public.gz_next_stage(stage_plan, stage), updated_at = now()
    where id = s.id returning * into s;
    if s.stage > 5 then
      perform public.gz_complete_game(s.id);
      select * into s from public.gz_sessions where id = s.id;
    end if;
  end loop;

  update public.gz_sessions set round = round + 1, updated_at = now() where id = s.id returning round into pending_round;
  insert into public.gz_answers (session_id, question_id, stage, round)
  select s.id, q, s.stage, pending_round from unnest(pick) q;
  return jsonb_build_object('session', public.gz_session_json(s.id), 'round', public.gz_round_json(s.id, pending_round));
end;
$$;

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
      xp_stage := public.gz_award(uid, s.id, 'stage', s.game_id || ':' || s.unit || ':' || s.difficulty || ':' || s.stage,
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
    'badge_info', coalesce((select jsonb_agg(public.gz_badge_json(badge) order by earned_at) from public.gz_badges where session_id = s.id), '[]'::jsonb),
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

create or replace function public.gz_overview(p_game text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  active_id uuid;
  g public.gz_games;
begin
  if uid is null then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select * into g from public.gz_games where id = p_game and (is_published or public.is_admin());
  select id into active_id from public.gz_sessions where user_id = uid and game_id = p_game and status = 'active';
  return jsonb_build_object(
    'xp_total', coalesce((select sum(amount)::int from public.gz_xp_events where user_id = uid), 0),
    'badges', coalesce((
      select jsonb_agg(jsonb_build_object('badge', b.badge, 'earned_at', b.earned_at) || public.gz_badge_json(b.badge) order by b.earned_at)
      from public.gz_badges b where b.user_id = uid), '[]'::jsonb),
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

revoke execute on function public.gz_start(text, int, text, boolean), public.gz_next_round(uuid),
  public.gz_answer(uuid, text, jsonb), public.gz_results(uuid), public.gz_overview(text) from public, anon;
grant execute on function public.gz_start(text, int, text, boolean), public.gz_next_round(uuid),
  public.gz_answer(uuid, text, jsonb), public.gz_results(uuid), public.gz_overview(text) to authenticated;

-- ---------------------------------------------------------------------------
-- 11. Admin: question validation, save, import, delete, duplicate
-- ---------------------------------------------------------------------------
create or replace function public.gz_require_admin()
returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if not coalesce(public.is_admin(), false) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
end;
$$;

-- Clean text: trimmed, single spaces.
create or replace function public.gz_clean(p text)
returns text language sql immutable set search_path = '' as $$
  select nullif(regexp_replace(btrim(coalesce(p, '')), '\s+', ' ', 'g'), '');
$$;

-- A list of clean, non-empty strings from a JSON array (or a single string).
create or replace function public.gz_list(p jsonb)
returns text[] language sql immutable set search_path = '' as $$
  select coalesce(array_agg(c order by n), '{}')
  from (
    select public.gz_clean(v) as c, n
    from jsonb_array_elements_text(case jsonb_typeof(p) when 'array' then p when 'string' then jsonb_build_array(p) else '[]'::jsonb end)
         with ordinality t(v, n)
  ) x where c is not null;
$$;

-- Letters shown in a guess-the-word mask: the first letter and every third one.
create or replace function public.gz_auto_mask(p_word text)
returns text language sql immutable set search_path = '' as $$
  select string_agg(case
      when ch !~ '[[:alpha:]]' then ch
      when i = 1 or (i - 1) % 3 = 0 then ch
      else '_' end, '' order by i)
  from regexp_split_to_table(p_word, '') with ordinality t(ch, i);
$$;

-- Checks a question as typed by the teacher (form or CSV row) and turns it into
-- what the game stores. Returns {errors[], warnings[], row{...}, key[]}.
-- Errors block saving; warnings (possible duplicates) do not.
create or replace function public.gz_admin_build(p jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  errs text[] := '{}';
  warns text[] := '{}';
  qid text := public.gz_clean(p ->> 'id');
  qtype text := public.gz_clean(p ->> 'qtype');
  unit int;
  difficulty text := coalesce(public.gz_clean(p ->> 'difficulty'), 'medium');
  area text := coalesce(public.gz_clean(p ->> 'area'), 'vocabulary');
  status text := coalesce(public.gz_clean(p ->> 'status'), 'draft');
  prompt text := public.gz_clean(p ->> 'prompt');
  explanation text := coalesce(public.gz_clean(p ->> 'explanation'), '');
  given_skill text := public.gz_clean(p ->> 'skill');
  options text[] := public.gz_list(p -> 'options');
  answers text[] := public.gz_list(p -> 'answers');
  tokens text[] := public.gz_list(p -> 'tokens');
  pair text := public.gz_clean(p ->> 'pair');
  relation text := public.gz_clean(p ->> 'relation');
  clue text := public.gz_clean(p ->> 'clue');
  mask text := lower(public.gz_clean(p ->> 'mask'));
  root text := public.gz_clean(p ->> 'root');
  correct int;
  kind text;
  skill text;
  payload jsonb := '{}'::jsonb;
  key jsonb;
  word text;
  a text;
  i int;
  has_blank boolean;
  dup text;
begin
  perform public.gz_require_admin();
  -- Common fields
  if qid is not null and qid !~ '^[a-z0-9-]{3,60}$' then
    errs := array_append(errs, 'The question ID may only use small letters, numbers and dashes (3 to 60 characters).');
  end if;
  if qtype is null or qtype not in ('multiple_choice', 'true_false', 'matching', 'fill_blank', 'guess_word',
                                    'sentence_order', 'word_formation', 'odd_one_out', 'synonym_antonym', 'context_vocab') then
    errs := array_append(errs, 'Choose a question type.');
    return jsonb_build_object('errors', to_jsonb(errs), 'warnings', '[]'::jsonb);
  end if;
  begin
    unit := (p ->> 'unit')::int;
  exception when others then
    unit := null;
  end;
  if unit is null or unit not between 1 and 10 then
    errs := array_append(errs, 'Choose a unit (1 to 10).');
  end if;
  if difficulty not in ('easy', 'medium', 'hard') then
    errs := array_append(errs, 'The difficulty must be easy, medium or hard.');
  end if;
  if not exists (select 1 from public.gz_areas where id = area) then
    errs := array_append(errs, format('Unknown skill area "%s".', area));
  end if;
  if status not in ('draft', 'published', 'archived') then
    errs := array_append(errs, 'The status must be draft, published or archived.');
  end if;
  if status = 'published' and explanation = '' then
    errs := array_append(errs, 'Add an explanation before publishing: students see it after they answer.');
  end if;
  if char_length(explanation) > 1000 then
    errs := array_append(errs, 'The explanation is too long (1000 characters at most).');
  end if;
  if char_length(coalesce(prompt, '')) > 1000 then
    errs := array_append(errs, 'The question text is too long (1000 characters at most).');
  end if;
  if exists (select 1 from unnest(options || answers || tokens || array[pair, clue, root]) v where char_length(v) > 300) then
    errs := array_append(errs, 'An option or answer is too long (300 characters at most).');
  end if;
  has_blank := coalesce(prompt, '') ~ '_{3,}';
  begin
    correct := (p ->> 'correct')::int;
  exception when others then
    correct := null;
  end;

  -- By type
  if qtype in ('multiple_choice', 'odd_one_out', 'context_vocab')
     or (qtype in ('fill_blank', 'word_formation') and cardinality(options) > 0) then
    kind := 'choice';
    if prompt is null then
      errs := array_append(errs, 'Write the question.');
    end if;
    if cardinality(options) < (case when qtype = 'odd_one_out' then 3 else 2 end) then
      errs := array_append(errs, case when qtype = 'odd_one_out' then 'Odd one out needs at least 3 words.' else 'Add at least 2 options.' end);
    elsif cardinality(options) > 6 then
      errs := array_append(errs, 'Use 6 options at most.');
    end if;
    if (select count(distinct public.normalize_answer(o)) from unnest(options) o) < cardinality(options) then
      errs := array_append(errs, 'Two options are the same: each option must be different, or the answer is ambiguous.');
    end if;
    if correct is null or correct not between 0 and cardinality(options) - 1 then
      errs := array_append(errs, 'Mark which option is correct.');
    end if;
    if qtype in ('context_vocab', 'fill_blank', 'word_formation') and not has_blank then
      errs := array_append(errs, 'Put a blank (___) in the sentence where the answer goes.');
    end if;
    if qtype = 'word_formation' and root is null and coalesce(prompt, '') !~ '\(\s*[[:alpha:]''-]+\s*\)' then
      errs := array_append(errs, 'Give the root word students must transform (for example: decide → decision), or write it in brackets after the blank.');
    end if;
    payload := jsonb_build_object('options', (
      select coalesce(jsonb_agg(jsonb_build_object('id', chr(96 + n::int), 'text', o) order by n), '[]'::jsonb)
      from unnest(options) with ordinality t(o, n)));
    if root is not null then
      payload := payload || jsonb_build_object('root', root);
    end if;
    key := jsonb_build_array(chr(97 + coalesce(correct, 0)));
    skill := case
      when given_skill in ('context', 'expression', 'collocation', 'challenge', 'word_formation', 'odd_one_out',
                           'multiple_choice', 'fill_blank') then given_skill
      when qtype = 'odd_one_out' then 'odd_one_out'
      when qtype = 'context_vocab' then 'context'
      when qtype = 'word_formation' then 'word_formation'
      when qtype = 'fill_blank' then 'fill_blank'
      else 'multiple_choice' end;

  elsif qtype = 'true_false' then
    kind := 'choice';
    if prompt is null then
      errs := array_append(errs, 'Write the statement students judge as true or false.');
    end if;
    if p ->> 'truth' is null or lower(p ->> 'truth') not in ('true', 'false', 't', 'f', 'yes', 'no', '1', '0') then
      errs := array_append(errs, 'Say whether the statement is true or false.');
    end if;
    payload := '{"options":[{"id":"t","text":"True"},{"id":"f","text":"False"}]}'::jsonb;
    key := jsonb_build_array(case when lower(coalesce(p ->> 'truth', '')) in ('true', 't', 'yes', '1') then 't' else 'f' end);
    skill := case when given_skill = 'challenge' then 'challenge' else 'true_false' end;

  elsif qtype in ('fill_blank', 'word_formation') then
    kind := 'text';
    if prompt is null or not has_blank then
      errs := array_append(errs, 'Write the sentence with a blank (___) where the answer goes.');
    end if;
    if cardinality(answers) = 0 then
      errs := array_append(errs, 'Give the correct answer (and any other accepted spelling).');
    end if;
    if (select count(distinct public.normalize_answer(x)) from unnest(answers) x) < cardinality(answers) then
      errs := array_append(errs, 'The same accepted answer is listed twice.');
    end if;
    if qtype = 'word_formation' and root is null and coalesce(prompt, '') !~ '\(\s*[[:alpha:]''-]+\s*\)' then
      errs := array_append(errs, 'Give the root word students must transform (for example: decide → decision), or write it in brackets after the blank.');
    end if;
    if root is not null then
      payload := jsonb_build_object('root', root);
    end if;
    key := to_jsonb(answers);
    skill := case when given_skill = 'challenge' then 'challenge'
                  when qtype = 'word_formation' then 'word_formation' else 'fill_blank' end;

  elsif qtype in ('matching', 'synonym_antonym') then
    kind := 'match';
    relation := coalesce(relation, case when given_skill in ('definition', 'synonym', 'antonym') then given_skill end,
                         case when qtype = 'matching' then 'definition' end);
    if prompt is null then
      errs := array_append(errs, 'Write the word to match.');
    elsif char_length(prompt) > 60 then
      errs := array_append(errs, 'The word to match is too long (60 characters at most).');
    end if;
    if pair is null then
      errs := array_append(errs, 'Write its partner (the definition, synonym or antonym).');
    elsif public.normalize_answer(pair) = public.normalize_answer(prompt) then
      errs := array_append(errs, 'The partner cannot be the word itself.');
    end if;
    if qtype = 'synonym_antonym' and relation not in ('synonym', 'antonym') then
      errs := array_append(errs, 'Say whether the partner is a synonym or an antonym.');
    elsif relation not in ('definition', 'synonym', 'antonym') then
      errs := array_append(errs, 'The relation must be definition, synonym or antonym.');
    end if;
    -- On a board, two words with the same partner would make the board ambiguous.
    if pair is not null and unit is not null then
      select q.id into dup from public.gz_questions q join public.gz_question_keys k on k.question_id = q.id
      where q.kind = 'match' and q.unit = unit and q.skill = relation and q.status <> 'archived'
        and q.id is distinct from qid and public.normalize_answer(k.answer ->> 0) = public.normalize_answer(pair)
      limit 1;
      if dup is not null then
        errs := array_append(errs, format('Ambiguous: question %s in unit %s already has the partner "%s". Use a different one.', dup, unit, pair));
      end if;
    end if;
    key := jsonb_build_array(pair);
    skill := relation;

  elsif qtype = 'guess_word' then
    kind := 'letters';
    word := lower(coalesce(answers[1], ''));
    if clue is null then
      errs := array_append(errs, 'Write the clue (definition or riddle) students read.');
    end if;
    if word = '' then
      errs := array_append(errs, 'Give the word to guess.');
    elsif word !~ '^[a-z][a-z '' -]{0,38}[a-z]$' then
      errs := array_append(errs, 'The word to guess may only use letters (and spaces, dashes or apostrophes), 2 to 40 characters.');
    else
      mask := coalesce(mask, public.gz_auto_mask(word));
      if char_length(mask) <> char_length(word) then
        errs := array_append(errs, format('The letter pattern "%s" must have as many characters as "%s".', mask, word));
      elsif position('_' in mask) = 0 then
        errs := array_append(errs, 'The letter pattern must hide at least one letter with _.');
      else
        for i in 1 .. char_length(word) loop
          if substr(mask, i, 1) <> '_' and substr(mask, i, 1) <> substr(word, i, 1) then
            errs := array_append(errs, format('The letter pattern "%s" does not match the word "%s".', mask, word));
            exit;
          end if;
        end loop;
      end if;
    end if;
    skill := case when given_skill in ('missing_letters', 'definition_guess', 'riddle', 'challenge') then given_skill else 'definition_guess' end;
    prompt := coalesce(prompt, case skill when 'missing_letters' then 'Complete the missing letters.'
                                          when 'riddle' then 'Solve the riddle.' else 'Guess the word from its definition.' end);
    payload := jsonb_build_object('clue', clue, 'mask', mask);
    key := (select to_jsonb(array_agg(lower(x))) from unnest(answers) x);

  elsif qtype = 'sentence_order' then
    kind := 'order';
    prompt := coalesce(prompt, 'Put the words in the right order.');
    if cardinality(tokens) < 3 then
      errs := array_append(errs, 'Give the sentence in at least 3 parts, in the correct order.');
    elsif cardinality(tokens) > 12 then
      errs := array_append(errs, 'Use 12 parts at most.');
    elsif (select count(distinct lower(t)) from unnest(tokens) t) = 1 then
      errs := array_append(errs, 'The parts must not all be the same.');
    end if;
    -- Other accepted orders must use exactly the same parts.
    foreach a in array answers loop
      if (select array_agg(lower(w) order by lower(w)) from regexp_split_to_table(public.normalize_answer(a), ' ') w)
         is distinct from
         (select array_agg(lower(w) order by lower(w)) from unnest(tokens) t, regexp_split_to_table(public.normalize_answer(t), ' ') w) then
        errs := array_append(errs, format('Other accepted order "%s" does not use exactly the same words.', a));
      end if;
    end loop;
    payload := jsonb_build_object('tokens', to_jsonb(tokens));
    key := to_jsonb(array[array_to_string(tokens, ' ')] || answers);
    skill := case when given_skill = 'challenge' then 'challenge' else 'sentence_order' end;
  end if;

  -- Possible duplicate: same type, unit and text as another question.
  if prompt is not null and unit is not null then
    select q.id into dup from public.gz_questions q
    where q.qtype = qtype and q.unit = unit and q.id is distinct from qid and q.status <> 'archived'
      and public.normalize_answer(q.prompt) = public.normalize_answer(prompt)
      and coalesce(public.normalize_answer(q.payload ->> 'clue'), '') = coalesce(public.normalize_answer(clue), '')
      and (q.kind <> 'match' or q.skill = skill)
    limit 1;
    if dup is not null then
      warns := array_append(warns, format('Possible duplicate of question %s (same type, unit and text).', dup));
    end if;
  end if;

  return jsonb_build_object(
    'errors', to_jsonb(errs),
    'warnings', to_jsonb(warns),
    'duplicate_of', dup,
    'row', jsonb_build_object('id', qid, 'unit', unit, 'qtype', qtype, 'kind', kind, 'skill', skill, 'area', area,
                              'difficulty', difficulty, 'status', status, 'prompt', prompt, 'payload', payload,
                              'explanation', explanation, 'is_sample', coalesce((p ->> 'is_sample')::boolean, false)),
    'key', key
  );
end;
$$;

-- Saves one question (new or existing) and, when given, its places in games:
-- p.placements = [{"game": "lost-treasure", "stage": 3}, ...].
create or replace function public.gz_admin_save_question(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  b jsonb;
  r jsonb;
  qid text;
  pl jsonb;
  st public.gz_stages;
  is_new boolean;
begin
  perform public.gz_require_admin();
  b := public.gz_admin_build(p);
  if jsonb_array_length(b -> 'errors') > 0 then
    raise exception 'invalid: %', (select string_agg(e, ' | ') from jsonb_array_elements_text(b -> 'errors') e) using errcode = '22023';
  end if;
  r := b -> 'row';
  qid := coalesce(r ->> 'id', 'u' || (r ->> 'unit') || '-' || replace(r ->> 'qtype', '_', '-') || '-' || substr(md5(gen_random_uuid()::text), 1, 6));
  is_new := not exists (select 1 from public.gz_questions where id = qid);

  -- A question students have answered keeps its type (its history must still make sense).
  if not is_new and exists (select 1 from public.gz_questions where id = qid and kind <> r ->> 'kind')
     and exists (select 1 from public.gz_answers where question_id = qid) then
    raise exception 'invalid: Students have already answered this question, so its type cannot change. Duplicate it and change the copy instead.' using errcode = '22023';
  end if;

  insert into public.gz_questions (id, unit, skill, kind, qtype, area, difficulty, prompt, payload, explanation, is_sample, status, created_by)
  values (qid, (r ->> 'unit')::smallint, r ->> 'skill', r ->> 'kind', r ->> 'qtype', r ->> 'area', r ->> 'difficulty',
          r ->> 'prompt', r -> 'payload', r ->> 'explanation', (r ->> 'is_sample')::boolean, r ->> 'status', (select auth.uid()))
  on conflict (id) do update set
    unit = excluded.unit, skill = excluded.skill, kind = excluded.kind, qtype = excluded.qtype, area = excluded.area,
    difficulty = excluded.difficulty, prompt = excluded.prompt, payload = excluded.payload,
    explanation = excluded.explanation, status = excluded.status,
    is_sample = case when p ? 'is_sample' then excluded.is_sample else public.gz_questions.is_sample end;
  insert into public.gz_question_keys (question_id, answer) values (qid, b -> 'key')
  on conflict (question_id) do update set answer = excluded.answer
  where public.gz_question_keys.answer is distinct from excluded.answer;

  if jsonb_typeof(p -> 'placements') = 'array' then
    for pl in select * from jsonb_array_elements(p -> 'placements') loop
      select * into st from public.gz_stages where game_id = pl ->> 'game' and stage = (pl ->> 'stage')::int;
      if not found then
        raise exception 'invalid: Game "%" has no stage %.', pl ->> 'game', pl ->> 'stage' using errcode = '22023';
      end if;
      if (st.mode = 'board') <> (r ->> 'kind' = 'match') then
        raise exception 'invalid: % (stage %) %', st.title, st.stage,
          case when st.mode = 'board' then 'plays matching boards: only matching or synonym/antonym questions can go there.'
               else 'plays one question at a time: matching questions can only go in a matching stage.' end
          using errcode = '22023';
      end if;
    end loop;
    delete from public.gz_game_questions gq
    where gq.question_id = qid
      and not exists (select 1 from jsonb_array_elements(p -> 'placements') x
                      where x ->> 'game' = gq.game_id and (x ->> 'stage')::int = gq.stage);
    insert into public.gz_game_questions (game_id, stage, question_id, position)
    select x ->> 'game', (x ->> 'stage')::int, qid,
           coalesce((select max(position) + 1 from public.gz_game_questions where game_id = x ->> 'game' and stage = (x ->> 'stage')::int), 1)
    from jsonb_array_elements(p -> 'placements') x
    on conflict do nothing;
  end if;

  return jsonb_build_object('id', qid, 'created', is_new, 'warnings', b -> 'warnings');
end;
$$;

-- The question as the editor shows it: the reverse of gz_admin_build.
create or replace function public.gz_admin_form(p_id text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  q public.gz_questions;
  k jsonb;
  f jsonb;
  opts jsonb;
begin
  perform public.gz_require_admin();
  select * into q from public.gz_questions where id = p_id;
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  select answer into k from public.gz_question_keys where question_id = p_id;
  k := coalesce(k, '[]'::jsonb);
  f := jsonb_build_object('id', q.id, 'qtype', q.qtype, 'unit', q.unit, 'difficulty', q.difficulty, 'area', q.area,
                          'status', q.status, 'prompt', q.prompt, 'explanation', q.explanation, 'skill', q.skill,
                          'is_sample', q.is_sample, 'root', q.payload ->> 'root');
  if q.kind = 'choice' and q.qtype = 'true_false' then
    f := f || jsonb_build_object('truth', k ->> 0 = 't');
  elsif q.kind = 'choice' then
    opts := coalesce(q.payload -> 'options', '[]'::jsonb);
    f := f || jsonb_build_object(
      'options', (select coalesce(jsonb_agg(o ->> 'text' order by n), '[]'::jsonb) from jsonb_array_elements(opts) with ordinality t(o, n)),
      'correct', (select n - 1 from jsonb_array_elements(opts) with ordinality t(o, n) where o ->> 'id' = k ->> 0));
  elsif q.kind = 'text' then
    f := f || jsonb_build_object('answers', k);
  elsif q.kind = 'match' then
    f := f || jsonb_build_object('pair', k ->> 0, 'relation', q.skill);
  elsif q.kind = 'letters' then
    f := f || jsonb_build_object('clue', q.payload ->> 'clue', 'mask', q.payload ->> 'mask', 'answers', k);
  elsif q.kind = 'order' then
    f := f || jsonb_build_object('tokens', q.payload -> 'tokens',
                                 'answers', (select coalesce(jsonb_agg(x order by n), '[]'::jsonb)
                                             from jsonb_array_elements(k) with ordinality t(x, n) where n > 1));
  end if;
  return f || jsonb_build_object(
    'placements', (select coalesce(jsonb_agg(jsonb_build_object('game', game_id, 'stage', stage) order by game_id, stage), '[]'::jsonb)
                   from public.gz_game_questions where question_id = p_id),
    'answered', (select count(*) from public.gz_answers where question_id = p_id),
    'updated_at', q.updated_at);
end;
$$;

-- Figures for the Game Admin overview (real data only).
create or replace function public.gz_admin_stats(p_game text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.gz_require_admin();
  return jsonb_build_object(
    'questions', (select jsonb_build_object('total', count(*),
                    'published', count(*) filter (where status = 'published'),
                    'draft', count(*) filter (where status = 'draft'),
                    'archived', count(*) filter (where status = 'archived'),
                    'no_explanation', count(*) filter (where status <> 'archived' and explanation = ''))
                  from public.gz_questions),
    'by_unit', (select coalesce(jsonb_agg(jsonb_build_object('unit', u.unit, 'title', u.title, 'is_active', u.is_active,
                    'published', (select count(*) from public.gz_questions q where q.unit = u.unit and q.status = 'published'),
                    'draft', (select count(*) from public.gz_questions q where q.unit = u.unit and q.status = 'draft'))
                  order by u.unit), '[]'::jsonb) from public.gz_units u),
    'by_type', (select coalesce(jsonb_agg(x order by x ->> 'qtype'), '[]'::jsonb) from (
                  select jsonb_build_object('qtype', qtype, 'total', count(*), 'published', count(*) filter (where status = 'published')) x
                  from public.gz_questions group by qtype) t),
    'games', (select jsonb_build_object('total', count(*), 'live', count(*) filter (where is_published and is_active)) from public.gz_games),
    'players', (select count(distinct user_id) from public.gz_sessions),
    'sessions', (select jsonb_build_object('total', count(*), 'finished', count(*) filter (where status = 'finished'),
                    'started_7d', count(*) filter (where started_at > now() - interval '7 days'),
                    'finished_7d', count(*) filter (where finished_at > now() - interval '7 days'))
                 from public.gz_sessions),
    'xp_total', (select coalesce(sum(amount), 0) from public.gz_xp_events),
    'answers', (select jsonb_build_object('total', count(*), 'correct', count(*) filter (where is_correct))
                from public.gz_answers where answered_at is not null),
    'readiness', (select coalesce(jsonb_agg(jsonb_build_object('unit', u.unit, 'stage', st.stage, 'title', st.title, 'need', st.need,
                    'is_active', st.is_active, 'mode', st.mode,
                    'published', (select count(*) from public.gz_game_questions gq join public.gz_questions q on q.id = gq.question_id
                                  where gq.game_id = st.game_id and gq.stage = st.stage and q.unit = u.unit and q.status = 'published'))
                  order by u.unit, st.stage), '[]'::jsonb)
                  from public.gz_units u cross join public.gz_stages st where st.game_id = p_game),
    'recent', (select coalesce(jsonb_agg(x order by (x ->> 'at') desc), '[]'::jsonb) from (
                 select jsonb_build_object('at', l.created_at, 'action', l.action, 'entity', l.entity, 'entity_id', l.entity_id,
                                           'summary', l.summary, 'by', coalesce(nullif(pr.full_name, ''), pr.email, 'system')) x
                 from public.gz_admin_log l left join public.profiles pr on pr.id = l.admin_id
                 order by l.created_at desc limit 8) t)
  );
end;
$$;

-- Checks many rows at once (CSV preview). Nothing is saved.
-- Returns [{row, errors[], warnings[], duplicate_of}] in the same order.
create or replace function public.gz_admin_check_questions(p jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb := '[]'::jsonb;
  item jsonb;
  b jsonb;
  n int := 0;
  seen jsonb := '{}'::jsonb;
  sig text;
  warns jsonb;
  errs jsonb;
begin
  perform public.gz_require_admin();
  if jsonb_typeof(p) <> 'array' or jsonb_array_length(p) > 1000 then
    raise exception 'invalid: Send at most 1000 rows at a time.' using errcode = '22023';
  end if;
  for item in select * from jsonb_array_elements(p) loop
    n := n + 1;
    b := public.gz_admin_build(item);
    errs := b -> 'errors';
    warns := coalesce(b -> 'warnings', '[]'::jsonb);
    -- Same ID twice, or same question twice, inside the file.
    if item ->> 'id' is not null and seen ? ('id:' || (item ->> 'id')) then
      errs := errs || to_jsonb(format('The ID %s is used again on row %s.', item ->> 'id', seen ->> ('id:' || (item ->> 'id'))));
    end if;
    sig := concat_ws('|', item ->> 'qtype', item ->> 'unit', public.normalize_answer(item ->> 'prompt'), public.normalize_answer(item ->> 'clue'),
                     public.normalize_answer(item ->> 'pair'));
    if seen ? ('q:' || sig) then
      warns := warns || to_jsonb(format('Same question as row %s of this file.', seen ->> ('q:' || sig)));
    end if;
    if item ->> 'id' is not null then
      seen := seen || jsonb_build_object('id:' || (item ->> 'id'), n);
      if exists (select 1 from public.gz_questions where id = item ->> 'id') then
        warns := warns || to_jsonb(format('Updates existing question %s.', item ->> 'id'));
      end if;
    end if;
    seen := seen || jsonb_build_object('q:' || sig, n);
    out := out || jsonb_build_array(jsonb_build_object('row', n, 'errors', errs, 'warnings', warns,
                                                        'duplicate', (b ->> 'duplicate_of') is not null or warns::text like '%Same question as row%'));
  end loop;
  return out;
end;
$$;

-- Imports checked rows. Rows with errors are never saved; duplicates are skipped
-- unless p_keep_duplicates. Every row is reported: saved, updated or skipped (why).
create or replace function public.gz_admin_import_questions(p jsonb, p_keep_duplicates boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  checks jsonb;
  c jsonb;
  item jsonb;
  res jsonb;
  n int := 0;
  created int := 0;
  updated int := 0;
  skipped jsonb := '[]'::jsonb;
begin
  perform public.gz_require_admin();
  checks := public.gz_admin_check_questions(p);
  for item in select * from jsonb_array_elements(p) loop
    n := n + 1;
    c := checks -> (n - 1);
    if jsonb_array_length(c -> 'errors') > 0 then
      skipped := skipped || jsonb_build_array(jsonb_build_object('row', n, 'reason', c -> 'errors'));
    elsif (c ->> 'duplicate')::boolean and not p_keep_duplicates and item ->> 'id' is null then
      skipped := skipped || jsonb_build_array(jsonb_build_object('row', n, 'reason', jsonb_build_array('Skipped as a duplicate.')));
    else
      begin
        res := public.gz_admin_save_question(item);
        if (res ->> 'created')::boolean then created := created + 1; else updated := updated + 1; end if;
      exception when others then
        skipped := skipped || jsonb_build_array(jsonb_build_object('row', n, 'reason', jsonb_build_array(regexp_replace(sqlerrm, '^invalid: ', ''))));
      end;
    end if;
  end loop;
  insert into public.gz_admin_log (admin_id, action, entity, entity_id, summary, details)
  values ((select auth.uid()), 'import', 'questions', 'csv',
          format('%s rows: %s added, %s updated, %s skipped', n, created, updated, jsonb_array_length(skipped)),
          jsonb_build_object('skipped', skipped));
  return jsonb_build_object('rows', n, 'created', created, 'updated', updated, 'skipped', skipped);
end;
$$;

-- Publishes, unpublishes (draft) or archives several questions. Publishing is
-- refused, per question, without an explanation or an answer.
create or replace function public.gz_admin_set_status(p_ids text[], p_status text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  refused jsonb;
  changed int;
begin
  perform public.gz_require_admin();
  if p_status not in ('draft', 'published', 'archived') then
    raise exception 'invalid: Unknown status.' using errcode = '22023';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'reason',
           case when q.explanation = '' then 'no explanation yet' else 'no correct answer saved' end)), '[]'::jsonb)
    into refused
  from public.gz_questions q
  where q.id = any (p_ids) and p_status = 'published'
    and (q.explanation = '' or not exists (select 1 from public.gz_question_keys k where k.question_id = q.id));
  update public.gz_questions q set status = p_status
  where q.id = any (p_ids) and q.status <> p_status
    and not exists (select 1 from jsonb_array_elements(refused) r where r ->> 'id' = q.id);
  get diagnostics changed = row_count;
  return jsonb_build_object('changed', changed, 'refused', refused);
end;
$$;

create or replace function public.gz_admin_delete_question(p_id text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.gz_require_admin();
  if exists (select 1 from public.gz_answers where question_id = p_id) then
    raise exception 'in_use: Students have already answered this question. Archive it instead: it leaves the games and its history stays.' using errcode = 'P0001';
  end if;
  delete from public.gz_questions where id = p_id;
end;
$$;

create or replace function public.gz_admin_duplicate_question(p_id text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  q public.gz_questions;
  nid text;
begin
  perform public.gz_require_admin();
  select * into q from public.gz_questions where id = p_id;
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  nid := left(regexp_replace(q.id, '-copy-[a-z0-9]{4}$', ''), 49) || '-copy-' || substr(md5(gen_random_uuid()::text), 1, 4);
  insert into public.gz_questions (id, unit, skill, kind, qtype, area, difficulty, prompt, payload, explanation, is_sample, status, created_by)
  values (nid, q.unit, q.skill, q.kind, q.qtype, q.area, q.difficulty, q.prompt, q.payload, q.explanation, false, 'draft', (select auth.uid()));
  insert into public.gz_question_keys (question_id, answer) select nid, answer from public.gz_question_keys where question_id = p_id;
  insert into public.gz_game_questions (game_id, stage, question_id, position)
  select game_id, stage, nid, position from public.gz_game_questions where question_id = p_id;
  return nid;
end;
$$;

-- Sets the questions of a stage, in order (replaces the list).
-- Sets the questions of one stage for one unit, in order. Other units' questions
-- in the stage are not touched.
create or replace function public.gz_admin_set_stage_questions(p_game text, p_stage int, p_unit int, p_ids text[])
returns void language plpgsql security definer set search_path = '' as $$
declare
  st public.gz_stages;
  bad text;
begin
  perform public.gz_require_admin();
  select * into st from public.gz_stages where game_id = p_game and stage = p_stage;
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  select q.id into bad from public.gz_questions q
  where q.id = any (p_ids) and ((st.mode = 'board') <> (q.kind = 'match')) limit 1;
  if bad is not null then
    raise exception 'invalid: Question % cannot go in this stage: %', bad,
      case when st.mode = 'board' then 'it plays matching boards only.' else 'matching questions need a matching stage.' end
      using errcode = '22023';
  end if;
  if exists (select 1 from unnest(p_ids) x where not exists (select 1 from public.gz_questions where id = x)) then
    raise exception 'invalid: Some questions no longer exist. Reload the page.' using errcode = '22023';
  end if;
  select q.id into bad from public.gz_questions q where q.id = any (p_ids) and q.unit <> p_unit limit 1;
  if bad is not null then
    raise exception 'invalid: Question % belongs to another unit.', bad using errcode = '22023';
  end if;
  delete from public.gz_game_questions gq where gq.game_id = p_game and gq.stage = p_stage and not (gq.question_id = any (p_ids))
    and exists (select 1 from public.gz_questions q where q.id = gq.question_id and q.unit = p_unit);
  insert into public.gz_game_questions (game_id, stage, question_id, position)
  select p_game, p_stage, x, n from unnest(p_ids) with ordinality t(x, n)
  on conflict (game_id, stage, question_id) do update set position = excluded.position;
end;
$$;

create or replace function public.gz_admin_duplicate_game(p_source text, p_id text, p_title text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  g public.gz_games;
begin
  perform public.gz_require_admin();
  select * into g from public.gz_games where id = p_source;
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  if p_id !~ '^[a-z0-9-]{2,40}$' then
    raise exception 'invalid: The address may only use small letters, numbers and dashes (2 to 40 characters).' using errcode = '22023';
  end if;
  if exists (select 1 from public.gz_games where id = p_id) then
    raise exception 'invalid: Another game already uses the address "%".', p_id using errcode = '22023';
  end if;
  insert into public.gz_games (id, title, description, instructions, thumbnail_path, category, difficulty, units, position, is_published, is_active)
  values (p_id, coalesce(public.gz_clean(p_title), g.title || ' (copy)'), g.description, g.instructions, g.thumbnail_path, g.category,
          g.difficulty, g.units, g.position + 1, false, g.is_active);
  update public.gz_stages d set title = s.title, label = s.label, tagline = s.tagline, description = s.description,
    how_to = s.how_to, hint_ar = s.hint_ar, mode = s.mode, need = s.need, time_factor = s.time_factor,
    level_shift = s.level_shift, order_mode = s.order_mode, is_active = s.is_active
  from public.gz_stages s where s.game_id = p_source and d.game_id = p_id and d.stage = s.stage;
  update public.gz_reward_rules d set value = s.value
  from public.gz_reward_rules s where s.game_id = p_source and d.game_id = p_id and d.rule = s.rule;
  insert into public.gz_game_questions (game_id, stage, question_id, position)
  select p_id, stage, question_id, position from public.gz_game_questions where game_id = p_source;
end;
$$;

create or replace function public.gz_admin_delete_game(p_id text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.gz_require_admin();
  if exists (select 1 from public.gz_sessions where game_id = p_id) then
    raise exception 'in_use: Students have played this game. Deactivate or unpublish it instead: their progress and XP must stay.' using errcode = 'P0001';
  end if;
  delete from public.gz_games where id = p_id;
end;
$$;

create or replace function public.gz_admin_delete_badge(p_id text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.gz_require_admin();
  if exists (select 1 from public.gz_badges where badge = p_id) then
    raise exception 'in_use: Students have already earned this badge. Switch it off instead: earned badges stay.' using errcode = 'P0001';
  end if;
  delete from public.gz_badge_defs where id = p_id;
end;
$$;

revoke execute on function public.gz_require_admin(), public.gz_admin_build(jsonb), public.gz_admin_save_question(jsonb),
  public.gz_admin_check_questions(jsonb), public.gz_admin_import_questions(jsonb, boolean),
  public.gz_admin_delete_question(text), public.gz_admin_duplicate_question(text), public.gz_admin_set_status(text[], text), public.gz_admin_form(text), public.gz_admin_stats(text),
  public.gz_admin_set_stage_questions(text, int, int, text[]), public.gz_admin_duplicate_game(text, text, text),
  public.gz_admin_delete_game(text), public.gz_admin_delete_badge(text) from public, anon;
grant execute on function public.gz_admin_build(jsonb), public.gz_admin_save_question(jsonb),
  public.gz_admin_check_questions(jsonb), public.gz_admin_import_questions(jsonb, boolean),
  public.gz_admin_delete_question(text), public.gz_admin_duplicate_question(text), public.gz_admin_set_status(text[], text), public.gz_admin_form(text), public.gz_admin_stats(text),
  public.gz_admin_set_stage_questions(text, int, int, text[]), public.gz_admin_duplicate_game(text, text, text),
  public.gz_admin_delete_game(text), public.gz_admin_delete_badge(text) to authenticated; -- each checks is_admin()
revoke execute on function public.gz_clean(text), public.gz_list(jsonb), public.gz_auto_mask(text),
  public.gz_next_stage(smallint[], int), public.gz_rule_default(text) from public, anon;
