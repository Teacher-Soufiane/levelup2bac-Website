-- Level UP 2BAC · LEVEL-UP GAME ADMIN, part 2.
-- Run after 20261225000000_game_admin.sql. Safe to run again (create or replace).
--
-- * Admins can play a game before it is published or switched on (preview).
-- * A duplicated game starts without a picture (each game keeps its own file).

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
  values (p_id, coalesce(public.gz_clean(p_title), g.title || ' (copy)'), g.description, g.instructions, null, g.category,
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
