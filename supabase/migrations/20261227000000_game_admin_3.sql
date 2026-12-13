-- Level UP 2BAC · LEVEL-UP GAME ADMIN, part 3: question media and bulk creation.
-- Run after 20261225000100_game_admin_2.sql. Safe to run again.
--
-- * Questions get optional media: a picture, a sound and an example sentence
--   (gz_questions.media). Pictures and sounds live in the public "game-media"
--   bucket; only admins upload. The example is shown after the student answers.
-- * gz_admin_save / gz_admin_check wrap the existing save and check, adding media.
-- * gz_admin_bulk_create saves a batch all-or-nothing, once per batch id.
-- No student result, XP or progress is changed.

alter table public.gz_questions add column if not exists media jsonb not null default '{}'::jsonb;
alter table public.gz_questions drop constraint if exists gz_questions_media_check;
alter table public.gz_questions add constraint gz_questions_media_check check (
  jsonb_typeof(media) = 'object'
  and media - 'image' - 'audio' - 'example' = '{}'::jsonb
  and coalesce(char_length(media ->> 'example'), 0) <= 300
);

-- Pictures and sounds of questions (public to read: students see them in the game).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('game-media', 'game-media', true, 10485760,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/webm'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "Admins read game media" on storage.objects;
drop policy if exists "Admins upload game media" on storage.objects;
drop policy if exists "Admins update game media" on storage.objects;
drop policy if exists "Admins delete game media" on storage.objects;
create policy "Admins read game media" on storage.objects for select to authenticated
  using (bucket_id = 'game-media' and (select public.is_admin()));
create policy "Admins upload game media" on storage.objects for insert to authenticated
  with check (bucket_id = 'game-media' and (select public.is_admin()));
create policy "Admins update game media" on storage.objects for update to authenticated
  using (bucket_id = 'game-media' and (select public.is_admin()));
create policy "Admins delete game media" on storage.objects for delete to authenticated
  using (bucket_id = 'game-media' and (select public.is_admin()));

-- What is wrong with the media of a question (empty = fine). Media is optional.
create or replace function public.gz_media_errors(p jsonb)
returns text[] language plpgsql immutable set search_path = '' as $$
declare
  m jsonb := p -> 'media';
  errs text[] := '{}';
begin
  if m is null or jsonb_typeof(m) = 'null' then
    return errs;
  end if;
  if jsonb_typeof(m) <> 'object' or m - 'image' - 'audio' - 'example' <> '{}'::jsonb then
    return array['The media of this question is not valid. Remove it and add it again.'];
  end if;
  if m ? 'image' and jsonb_typeof(m -> 'image') <> 'null'
     and coalesce(m ->> 'image', '') !~ '^q/[a-z0-9-]{8,60}\.(jpg|png|webp|gif)$' then
    errs := array_append(errs, 'The picture could not be used. Upload it again.');
  end if;
  if m ? 'audio' and jsonb_typeof(m -> 'audio') <> 'null'
     and coalesce(m ->> 'audio', '') !~ '^q/[a-z0-9-]{8,60}\.(mp3|m4a|mp4|wav|ogg|webm)$' then
    errs := array_append(errs, 'The sound could not be used. Upload it again.');
  end if;
  if char_length(coalesce(m ->> 'example', '')) > 300 then
    errs := array_append(errs, 'The example sentence is too long (300 characters at most).');
  end if;
  return errs;
end;
$$;

-- The media to store: only filled-in parts are kept.
create or replace function public.gz_media_clean(p jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(k, to_jsonb(v)), '{}'::jsonb)
  from (
    select k, nullif(btrim(regexp_replace(p -> 'media' ->> k, '\s+', ' ', 'g')), '') v
    from unnest(array['image', 'audio', 'example']) k
  ) x where v is not null;
$$;

-- Same as gz_admin_check_questions, plus media problems.
create or replace function public.gz_admin_check(p jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  checks jsonb;
  out jsonb := '[]'::jsonb;
  c jsonb;
  n int := 0;
  extra text[];
begin
  perform public.gz_require_admin();
  checks := public.gz_admin_check_questions(p);
  for c in select * from jsonb_array_elements(checks) loop
    n := n + 1;
    extra := public.gz_media_errors(p -> (n - 1));
    if cardinality(extra) > 0 then
      c := jsonb_set(c, '{errors}', (c -> 'errors') || to_jsonb(extra));
    end if;
    out := out || jsonb_build_array(c);
  end loop;
  return out;
end;
$$;

-- Same as gz_admin_save_question, plus media. Media is changed only when sent.
create or replace function public.gz_admin_save(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  extra text[];
  res jsonb;
begin
  perform public.gz_require_admin();
  extra := public.gz_media_errors(p);
  if cardinality(extra) > 0 then
    raise exception 'invalid: %', array_to_string(extra, ' | ') using errcode = '22023';
  end if;
  res := public.gz_admin_save_question(p);
  if p ? 'media' then
    update public.gz_questions set media = public.gz_media_clean(p)
    where id = res ->> 'id' and media is distinct from public.gz_media_clean(p);
  end if;
  return res;
end;
$$;

-- Saves a batch of new or changed questions in one go: all of them or none.
-- Every row must pass the check; duplicates are refused unless kept on purpose.
-- p_status 'published' publishes the batch; a row sent with status 'draft' stays a
-- draft (the teacher sees and confirms this, e.g. rows still without an explanation).
-- The same batch id is never imported twice (a second click does nothing).
create or replace function public.gz_admin_bulk_create(p jsonb, p_status text, p_batch uuid, p_keep_duplicates boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  items jsonb := '[]'::jsonb;
  item jsonb;
  checks jsonb;
  c jsonb;
  bad text[] := '{}';
  dups text[] := '{}';
  n int := 0;
  res jsonb;
  ids text[] := '{}';
  created int := 0;
  updated int := 0;
  published int := 0;
begin
  perform public.gz_require_admin();
  if p_batch is null then
    raise exception 'invalid: Missing batch id. Reload the page.' using errcode = '22023';
  end if;
  if p_status not in ('draft', 'published') then
    raise exception 'invalid: Choose to save as drafts or to publish.' using errcode = '22023';
  end if;
  if jsonb_typeof(p) <> 'array' or jsonb_array_length(p) = 0 or jsonb_array_length(p) > 500 then
    raise exception 'invalid: Send between 1 and 500 questions at a time.' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('gz_bulk:' || p_batch::text));
  if exists (select 1 from public.gz_admin_log where entity = 'questions' and entity_id = 'bulk:' || p_batch::text) then
    raise exception 'invalid: These questions were already saved. Open the Question Bank to see them.' using errcode = '22023';
  end if;

  for item in select * from jsonb_array_elements(p) loop
    items := items || jsonb_build_array(item || jsonb_build_object('status',
      case when p_status = 'published' and item ->> 'status' is distinct from 'draft' then 'published' else 'draft' end));
  end loop;
  checks := public.gz_admin_check(items);
  for c in select * from jsonb_array_elements(checks) loop
    n := n + 1;
    if jsonb_array_length(c -> 'errors') > 0 then
      bad := array_append(bad, format('Question %s: %s', n, (select string_agg(e, ' ') from jsonb_array_elements_text(c -> 'errors') e)));
    elsif (c ->> 'duplicate')::boolean and not p_keep_duplicates and (items -> (n - 1) ->> 'id') is null then
      dups := array_append(dups, n::text);
    end if;
  end loop;
  if cardinality(bad) > 0 then
    raise exception 'invalid: Nothing was saved. Fix these first: %', array_to_string(bad[1:5], ' / ')
      || case when cardinality(bad) > 5 then format(' (and %s more)', cardinality(bad) - 5) else '' end using errcode = '22023';
  end if;
  if cardinality(dups) > 0 then
    raise exception 'invalid: Nothing was saved. These questions are duplicates: %. Remove them or choose to keep duplicates.',
      array_to_string(dups, ', ') using errcode = '22023';
  end if;

  for item in select * from jsonb_array_elements(items) loop
    res := public.gz_admin_save(item);
    ids := array_append(ids, res ->> 'id');
    if (res ->> 'created')::boolean then created := created + 1; else updated := updated + 1; end if;
    if item ->> 'status' = 'published' then published := published + 1; end if;
  end loop;

  insert into public.gz_admin_log (admin_id, action, entity, entity_id, summary, details)
  values ((select auth.uid()), 'import', 'questions', 'bulk:' || p_batch::text,
          format('Bulk creator: %s added, %s updated; %s published, %s drafts', created, updated, published, created + updated - published),
          jsonb_build_object('ids', to_jsonb(ids)));
  return jsonb_build_object('created', created, 'updated', updated, 'published', published,
                            'drafts', created + updated - published, 'ids', to_jsonb(ids));
end;
$$;

-- After answering: the example sentence of a question the student has just answered.
create or replace function public.gz_after_answer(p_session uuid, p_question text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('example', q.media ->> 'example')
  from public.gz_questions q
  where q.id = p_question
    and exists (select 1 from public.gz_answers a join public.gz_sessions s on s.id = a.session_id
                where a.session_id = p_session and a.question_id = p_question and a.answered_at is not null
                  and s.user_id = (select auth.uid()));
$$;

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
    'media', q.media,
    'answered', (select count(*) from public.gz_answers where question_id = p_id),
    'updated_at', q.updated_at);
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
  insert into public.gz_questions (id, unit, skill, kind, qtype, area, difficulty, prompt, payload, explanation, media, is_sample, status, created_by)
  values (nid, q.unit, q.skill, q.kind, q.qtype, q.area, q.difficulty, q.prompt, q.payload, q.explanation, q.media, false, 'draft', (select auth.uid()));
  insert into public.gz_question_keys (question_id, answer) select nid, answer from public.gz_question_keys where question_id = p_id;
  insert into public.gz_game_questions (game_id, stage, question_id, position)
  select game_id, stage, nid, position from public.gz_game_questions where question_id = p_id;
  return nid;
end;
$$;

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
  checks := public.gz_admin_check(p);
  for item in select * from jsonb_array_elements(p) loop
    n := n + 1;
    c := checks -> (n - 1);
    if jsonb_array_length(c -> 'errors') > 0 then
      skipped := skipped || jsonb_build_array(jsonb_build_object('row', n, 'reason', c -> 'errors'));
    elsif (c ->> 'duplicate')::boolean and not p_keep_duplicates and item ->> 'id' is null then
      skipped := skipped || jsonb_build_array(jsonb_build_object('row', n, 'reason', jsonb_build_array('Skipped as a duplicate.')));
    else
      begin
        res := public.gz_admin_save(item);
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

revoke execute on function public.gz_media_errors(jsonb), public.gz_media_clean(jsonb) from public, anon, authenticated;
revoke execute on function public.gz_admin_check(jsonb), public.gz_admin_save(jsonb), public.gz_admin_bulk_create(jsonb, text, uuid, boolean),
  public.gz_after_answer(uuid, text) from public, anon;
grant execute on function public.gz_admin_check(jsonb), public.gz_admin_save(jsonb), public.gz_admin_bulk_create(jsonb, text, uuid, boolean),
  public.gz_after_answer(uuid, text) to authenticated;
revoke execute on function public.gz_round_json(uuid, int) from public, anon, authenticated;

notify pgrst, 'reload schema';
