-- Level UP 2BAC: live classroom inside the site («الفصل المباشر»).
--
-- A live session can now take place in the site's own classroom instead of an
-- outside link (YouTube, Meet, Zoom...): camera, microphone, chat, screen
-- sharing and hand raising (free video service Daily, 10,000 participant
-- minutes a month), plus a whiteboard the teacher draws on and every student
-- sees live (Supabase Realtime, free).
--
-- * live_sessions.classroom: true = the live is in the site's classroom.
-- * live_sessions_list() also returns it.
-- * live_boards: the whiteboard drawing of each live (so a student who comes in
--   late sees what is already on the board).
-- * realtime.messages policies: only students who may join a live receive its
--   whiteboard; only the teacher (admin) sends.
-- Safe to run more than once.

alter table public.live_sessions add column if not exists classroom boolean not null default false;

-- live_sessions_list() gets a new column: the old one has to go first.
drop function if exists public.live_sessions_list();
create function public.live_sessions_list()
returns table (
  id uuid,
  subject_id uuid,
  subject_title text,
  title text,
  description text,
  starts_at timestamptz,
  duration_minutes integer,
  audience text,
  can_join boolean,
  join_url text,
  recording_url text,
  has_recording boolean,
  classroom boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  admin boolean := public.is_admin();
begin
  if uid is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  return query
    with s as (
      select l.*, sub.title as sub_title,
             case when l.recording_url <> '' then l.recording_url
                  when l.join_url ~ '^https://(www\.|m\.)?(youtube\.com|youtu\.be)/' and not l.classroom then l.join_url
                  else '' end as rec,
             admin or l.audience = 'everyone' or public.is_enrolled(l.subject_id) as ok
      from public.live_sessions l
      join public.subjects sub on sub.id = l.subject_id
      where (l.is_published or admin)
        and (sub.is_published or admin)
        and l.starts_at > now() - interval '60 days'
    )
    select s.id, s.subject_id, s.sub_title, s.title, s.description, s.starts_at, s.duration_minutes, s.audience,
           s.ok,
           case when s.ok and not s.classroom then s.join_url else '' end,
           case when s.ok then s.rec else '' end,
           s.rec <> '',
           s.classroom
    from s
    order by s.starts_at
    limit 200;
end;
$$;
revoke execute on function public.live_sessions_list() from public, anon;
grant execute on function public.live_sessions_list() to authenticated;

-- May the signed-in user be in this live's classroom? (teacher always; students
-- when the live is published, open to them, and from 30 minutes before the start
-- until 30 minutes after the end).
create or replace function public.live_classroom_allowed(live uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1 from public.live_sessions l
    join public.subjects s on s.id = l.subject_id and s.is_published
    where l.id = live and l.classroom and l.is_published
      and now() between l.starts_at - interval '30 minutes'
                    and l.starts_at + make_interval(mins => l.duration_minutes + 30)
      and (l.audience = 'everyone' or public.is_enrolled(l.subject_id))
  );
$$;
revoke execute on function public.live_classroom_allowed(uuid) from public, anon;
grant execute on function public.live_classroom_allowed(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Whiteboard
-- ---------------------------------------------------------------------------
create table if not exists public.live_boards (
  live_id uuid primary key references public.live_sessions (id) on delete cascade,
  board jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.live_boards enable row level security;
revoke all on public.live_boards from anon, authenticated;
grant select, insert, update, delete on public.live_boards to authenticated;
drop policy if exists "Classroom reads its board" on public.live_boards;
create policy "Classroom reads its board" on public.live_boards for select to authenticated
  using ((select public.live_classroom_allowed(live_id)));
drop policy if exists "Teacher writes the board" on public.live_boards;
create policy "Teacher writes the board" on public.live_boards for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Realtime channel "classroom:<live id>" (private): students listen, the teacher draws.
create or replace function public.live_classroom_topic_allowed(topic text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if topic !~ '^classroom:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;
  return public.live_classroom_allowed(substr(topic, 11)::uuid);
end;
$$;
revoke execute on function public.live_classroom_topic_allowed(text) from public, anon;
grant execute on function public.live_classroom_topic_allowed(text) to authenticated;

drop policy if exists "Classroom listens to its board" on realtime.messages;
create policy "Classroom listens to its board" on realtime.messages for select to authenticated
  using (realtime.topic() like 'classroom:%' and (select public.live_classroom_topic_allowed(realtime.topic())));
drop policy if exists "Teacher draws on the board" on realtime.messages;
create policy "Teacher draws on the board" on realtime.messages for insert to authenticated
  with check (realtime.topic() like 'classroom:%' and (select public.is_admin()));

notify pgrst, 'reload schema';
