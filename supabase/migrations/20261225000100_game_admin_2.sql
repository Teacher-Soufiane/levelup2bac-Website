-- Level UP 2BAC · LEVEL-UP GAME ADMIN, part 2.
-- Run after 20261225000010_game_admin.sql. Safe to run again (create or replace).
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

-- ---------------------------------------------------------------------------
-- Student Progress and Analytics (read only, admins only, real data only)
-- ---------------------------------------------------------------------------

-- Students who played, with their totals. p_game null = every game.
create or replace function public.gz_admin_students(p_game text, p_q text, p_limit int default 25, p_offset int default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  q text := nullif(lower(trim(coalesce(p_q, ''))), '');
  res jsonb;
begin
  perform public.gz_require_admin();
  with s as (
    select * from public.gz_sessions where p_game is null or game_id = p_game
  ), per as (
    select s.user_id,
           count(*) as adventures,
           count(*) filter (where s.status = 'finished') as finished,
           count(*) filter (where s.status = 'active') as active,
           sum(s.correct) as correct, sum(s.wrong) as wrong,
           max(greatest(s.updated_at, coalesce(s.finished_at, s.started_at))) as last_played,
           array_agg(distinct s.unit order by s.unit) as units
    from s group by s.user_id
  ), rows as (
    select p.*, pr.full_name, pr.email,
           (select coalesce(sum(x.amount), 0) from public.gz_xp_events x join public.gz_sessions ss on ss.id = x.session_id
            where x.user_id = p.user_id and (p_game is null or ss.game_id = p_game)) as xp,
           (select count(*) from public.gz_badges b where b.user_id = p.user_id and (p_game is null or b.game_id = p_game)) as badges
    from per p join public.profiles pr on pr.id = p.user_id
    where q is null or lower(coalesce(pr.full_name, '')) like '%' || q || '%' or lower(coalesce(pr.email, '')) like '%' || q || '%'
  )
  select jsonb_build_object(
    'total', (select count(*) from rows),
    'rows', coalesce((select jsonb_agg(jsonb_build_object(
        'id', r.user_id, 'name', r.full_name, 'email', r.email, 'adventures', r.adventures, 'finished', r.finished,
        'active', r.active, 'correct', r.correct, 'wrong', r.wrong, 'xp', r.xp, 'badges', r.badges,
        'last_played', r.last_played, 'units', to_jsonb(r.units)) order by r.last_played desc)
      from (select * from rows order by last_played desc
            limit greatest(1, least(coalesce(p_limit, 25), 100)) offset greatest(0, coalesce(p_offset, 0))) r), '[]'::jsonb))
  into res;
  return res;
end;
$$;

-- One student's Game Zone record.
create or replace function public.gz_admin_student(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  pr public.profiles;
begin
  perform public.gz_require_admin();
  select * into pr from public.profiles where id = p_user;
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  return jsonb_build_object(
    'id', pr.id, 'name', pr.full_name, 'email', pr.email,
    'xp', (select coalesce(sum(amount), 0) from public.gz_xp_events where user_id = p_user),
    'sessions', coalesce((select jsonb_agg(jsonb_build_object(
        'id', s.id, 'game', s.game_id, 'game_title', g.title, 'unit', s.unit, 'difficulty', s.difficulty, 'status', s.status,
        'stage', s.stage, 'stage_plan', to_jsonb(s.stage_plan), 'keys', s.keys, 'score', s.score, 'xp', s.xp,
        'correct', s.correct, 'wrong', s.wrong, 'best_combo', s.best_combo,
        'started_at', s.started_at, 'finished_at', s.finished_at) order by s.started_at desc)
      from (select * from public.gz_sessions where user_id = p_user order by started_at desc limit 100) s
      join public.gz_games g on g.id = s.game_id), '[]'::jsonb),
    'by_unit', coalesce((select jsonb_agg(jsonb_build_object('unit', unit, 'adventures', n, 'finished', f, 'correct', c, 'wrong', w, 'best', b) order by unit)
      from (select unit, count(*) n, count(*) filter (where status = 'finished') f, sum(correct) c, sum(wrong) w, max(score) b
            from public.gz_sessions where user_id = p_user group by unit) x), '[]'::jsonb),
    'badges', coalesce((select jsonb_agg(public.gz_badge_json(b.badge) || jsonb_build_object('earned_at', b.earned_at) order by b.earned_at)
      from public.gz_badges b where b.user_id = p_user), '[]'::jsonb),
    'missed', coalesce((select jsonb_agg(x order by (x ->> 'wrong')::int desc) from (
        select jsonb_build_object('id', q.id, 'qtype', q.qtype, 'prompt', q.prompt, 'unit', q.unit,
                                  'wrong', count(*) filter (where a.is_correct is false), 'answers', count(*)) x
        from public.gz_answers a join public.gz_sessions s on s.id = a.session_id join public.gz_questions q on q.id = a.question_id
        where s.user_id = p_user and a.answered_at is not null
        group by q.id having count(*) filter (where a.is_correct is false) > 0
        order by count(*) filter (where a.is_correct is false) desc limit 10) t), '[]'::jsonb)
  );
end;
$$;

-- Figures for one game over the last p_days days (adventures started in that time).
create or replace function public.gz_admin_analytics(p_game text, p_days int default 30)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  since timestamptz := date_trunc('day', now()) - make_interval(days => greatest(1, least(coalesce(p_days, 30), 365)) - 1);
  res jsonb;
begin
  perform public.gz_require_admin();
  select jsonb_build_object(
    'since', since,
    'totals', (select jsonb_build_object('adventures', count(*), 'finished', count(*) filter (where status = 'finished'),
                 'abandoned', count(*) filter (where status = 'abandoned'), 'active', count(*) filter (where status = 'active'),
                 'players', count(distinct user_id), 'correct', coalesce(sum(correct), 0), 'wrong', coalesce(sum(wrong), 0),
                 'xp', coalesce(sum(xp), 0)) from (select * from public.gz_sessions where game_id = p_game and started_at >= since) gs),
    'per_day', (select coalesce(jsonb_agg(jsonb_build_object('day', d::date, 'adventures', coalesce(n, 0), 'finished', coalesce(f, 0), 'players', coalesce(p, 0)) order by d), '[]'::jsonb)
                from generate_series(since, date_trunc('day', now()), interval '1 day') d
                left join (select date_trunc('day', started_at) dd, count(*) n, count(*) filter (where status = 'finished') f, count(distinct user_id) p
                           from (select * from public.gz_sessions where game_id = p_game and started_at >= since) gs group by 1) x on x.dd = d),
    'by_unit', (select coalesce(jsonb_agg(jsonb_build_object('unit', unit, 'adventures', n, 'finished', f, 'correct', c, 'wrong', w) order by unit), '[]'::jsonb)
                from (select unit, count(*) n, count(*) filter (where status = 'finished') f, sum(correct) c, sum(wrong) w from (select * from public.gz_sessions where game_id = p_game and started_at >= since) gs group by unit) x),
    'by_difficulty', (select coalesce(jsonb_agg(jsonb_build_object('difficulty', difficulty, 'adventures', n, 'finished', f, 'correct', c, 'wrong', w)
                        order by public.gz_diff_rank(difficulty)), '[]'::jsonb)
                from (select difficulty, count(*) n, count(*) filter (where status = 'finished') f, sum(correct) c, sum(wrong) w from (select * from public.gz_sessions where game_id = p_game and started_at >= since) gs group by difficulty) x),
    -- Where unfinished adventures stopped.
    'stopped_at', (select coalesce(jsonb_agg(jsonb_build_object('stage', stage, 'adventures', n) order by stage), '[]'::jsonb)
                from (select stage, count(*) n from (select * from public.gz_sessions where game_id = p_game and started_at >= since) gs where status <> 'finished' group by stage) x),
    'by_stage', (select coalesce(jsonb_agg(jsonb_build_object('stage', stage, 'answers', n, 'correct', c, 'median_seconds', secs) order by stage), '[]'::jsonb)
                from (select a.stage, count(*) n, count(*) filter (where a.is_correct) c,
                             round((percentile_cont(0.5) within group (order by extract(epoch from a.answered_at - a.served_at)))::numeric, 1) secs
                      from public.gz_answers a join (select * from public.gz_sessions where game_id = p_game and started_at >= since) s on s.id = a.session_id where a.answered_at is not null group by a.stage) x),
    'by_type', (select coalesce(jsonb_agg(jsonb_build_object('qtype', qtype, 'answers', n, 'correct', c) order by n desc), '[]'::jsonb)
                from (select q.qtype, count(*) n, count(*) filter (where a.is_correct) c
                      from public.gz_answers a join (select * from public.gz_sessions where game_id = p_game and started_at >= since) s on s.id = a.session_id join public.gz_questions q on q.id = a.question_id
                      where a.answered_at is not null group by q.qtype) x),
    'hardest', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'qtype', qtype, 'prompt', prompt, 'unit', unit, 'answers', n, 'correct', c) order by c::numeric / n, n desc), '[]'::jsonb)
                from (select q.id, q.qtype, q.prompt, q.unit, count(*) n, count(*) filter (where a.is_correct) c
                      from public.gz_answers a join (select * from public.gz_sessions where game_id = p_game and started_at >= since) s on s.id = a.session_id join public.gz_questions q on q.id = a.question_id
                      where a.answered_at is not null group by q.id having count(*) >= 3
                      order by count(*) filter (where a.is_correct)::numeric / count(*), count(*) desc limit 10) x)
  ) into res;
  return res;
end;
$$;

revoke execute on function public.gz_admin_students(text, text, int, int), public.gz_admin_student(uuid), public.gz_admin_analytics(text, int) from public, anon;
grant execute on function public.gz_admin_students(text, text, int, int), public.gz_admin_student(uuid), public.gz_admin_analytics(text, int) to authenticated;

notify pgrst, 'reload schema';
