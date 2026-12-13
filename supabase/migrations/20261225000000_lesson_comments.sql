-- Level UP 2BAC: questions and comments under each lesson.
--
-- A student who can open a lesson can ask a question under it; the teacher (and
-- other students) can answer. Only the first name of a student is shown to
-- others, never the email or the full name. The teacher can hide or delete any
-- comment, from the lesson itself or from Admin > Comments.
--
-- Nobody reads or writes the table directly: everything goes through the
-- functions below, which check who is asking. Safe to run more than once.

create table if not exists public.lesson_comments (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- Answers point to the question they answer (one level: answers have no answers).
  parent_id uuid references public.lesson_comments (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists lesson_comments_lesson_idx on public.lesson_comments (lesson_id, created_at);
create index if not exists lesson_comments_parent_idx on public.lesson_comments (parent_id);
create index if not exists lesson_comments_user_idx on public.lesson_comments (user_id, created_at);
create index if not exists lesson_comments_recent_idx on public.lesson_comments (created_at desc);

alter table public.lesson_comments enable row level security;
revoke all on public.lesson_comments from anon, authenticated;
-- Admins may read it directly (for checks in the SQL editor / API); writes go through functions.
drop policy if exists "Admins read lesson comments" on public.lesson_comments;
create policy "Admins read lesson comments" on public.lesson_comments
  for select to authenticated using ((select public.is_admin()));
grant select on public.lesson_comments to authenticated;

-- First name only: what other students see.
create or replace function public.comment_display_name(full_name text)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(left(split_part(btrim(coalesce(full_name, '')), ' ', 1), 40), '');
$$;

-- Comments of one lesson, oldest first. Hidden ones are only returned to admins.
create or replace function public.lesson_comments_list(target_lesson uuid)
returns table (
  id uuid,
  parent_id uuid,
  body text,
  created_at timestamptz,
  author_name text,
  is_teacher boolean,
  is_mine boolean,
  is_hidden boolean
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
  if uid is null or not public.can_see_lesson(target_lesson) then
    raise exception 'Lesson not available' using errcode = '42501';
  end if;
  return query
    select c.id, c.parent_id, c.body, c.created_at,
           public.comment_display_name(p.full_name),
           p.role = 'admin',
           c.user_id = uid,
           c.is_hidden or coalesce(parent.is_hidden, false)
    from public.lesson_comments c
    join public.profiles p on p.id = c.user_id
    left join public.lesson_comments parent on parent.id = c.parent_id
    where c.lesson_id = target_lesson
      and (admin or (not c.is_hidden and not coalesce(parent.is_hidden, false)))
    order by c.created_at
    limit 500;
end;
$$;

-- Post a question, or an answer when reply_to is given. Returns the new id.
create or replace function public.post_lesson_comment(target_lesson uuid, message text, reply_to uuid default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  clean text := btrim(coalesce(message, ''));
  top uuid := null;
  new_id uuid;
begin
  if uid is null or not public.can_see_lesson(target_lesson) then
    raise exception 'Lesson not available' using errcode = '42501';
  end if;
  if char_length(clean) < 1 or char_length(clean) > 2000 then
    raise exception 'Comment must be 1 to 2000 characters' using errcode = '22023';
  end if;
  -- Against flooding: at most 10 comments in 10 minutes for a student.
  if not public.is_admin() and (
    select count(*) from public.lesson_comments
    where user_id = uid and created_at > now() - interval '10 minutes'
  ) >= 10 then
    raise exception 'Too many comments, wait a few minutes' using errcode = '54000';
  end if;
  if reply_to is not null then
    -- An answer to an answer goes under the same question.
    select coalesce(c.parent_id, c.id) into top
    from public.lesson_comments c
    where c.id = reply_to and c.lesson_id = target_lesson
      and (public.is_admin() or not c.is_hidden);
    if top is null then
      raise exception 'Comment not found' using errcode = 'P0002';
    end if;
  end if;
  insert into public.lesson_comments (lesson_id, user_id, parent_id, body)
  values (target_lesson, uid, top, clean)
  returning id into new_id;
  return new_id;
end;
$$;

-- Delete: the author deletes their own comment; the teacher deletes any comment.
create or replace function public.delete_lesson_comment(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.lesson_comments
  where id = target and (user_id = (select auth.uid()) or public.is_admin());
end;
$$;

-- Hide / show again (teacher only). A hidden question hides its answers too.
create or replace function public.set_lesson_comment_hidden(target uuid, hidden boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can hide comments' using errcode = '42501';
  end if;
  update public.lesson_comments set is_hidden = coalesce(hidden, false) where id = target;
end;
$$;

-- Admin > Comments: latest comments of the whole site with the student's real
-- name, the lesson, and whether the teacher has answered.
--   show = 'unanswered' (questions with no answer from the teacher), 'hidden' or 'all'
create or replace function public.admin_lesson_comments(show text default 'unanswered', max_rows integer default 100)
returns table (
  id uuid,
  parent_id uuid,
  body text,
  created_at timestamptz,
  is_hidden boolean,
  user_id uuid,
  author_full_name text,
  author_email text,
  is_teacher boolean,
  lesson_id uuid,
  lesson_title text,
  subject_title text,
  answered boolean,
  replies jsonb
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins' using errcode = '42501';
  end if;
  return query
    select c.id, c.parent_id, c.body, c.created_at, c.is_hidden, c.user_id,
           p.full_name, p.email, p.role = 'admin',
           l.id, l.title, s.title,
           exists (
             select 1 from public.lesson_comments r join public.profiles rp on rp.id = r.user_id
             where r.parent_id = c.id and rp.role = 'admin'
           ),
           coalesce((
             select jsonb_agg(jsonb_build_object(
                      'id', r.id, 'body', r.body, 'created_at', r.created_at, 'is_hidden', r.is_hidden,
                      'author_full_name', rp.full_name, 'is_teacher', rp.role = 'admin', 'user_id', r.user_id
                    ) order by r.created_at)
             from public.lesson_comments r join public.profiles rp on rp.id = r.user_id
             where r.parent_id = c.id
           ), '[]'::jsonb)
    from public.lesson_comments c
    join public.profiles p on p.id = c.user_id
    join public.lessons l on l.id = c.lesson_id
    join public.units u on u.id = l.unit_id
    join public.subjects s on s.id = u.subject_id
    where c.parent_id is null
      and case coalesce(show, 'unanswered')
            when 'all' then true
            when 'hidden' then c.is_hidden or exists (select 1 from public.lesson_comments r where r.parent_id = c.id and r.is_hidden)
            else p.role <> 'admin' and not c.is_hidden and not exists (
              select 1 from public.lesson_comments r join public.profiles rp on rp.id = r.user_id
              where r.parent_id = c.id and rp.role = 'admin'
            )
          end
    order by c.created_at desc
    limit least(greatest(coalesce(max_rows, 100), 1), 300);
end;
$$;

-- Number of student questions still waiting for the teacher (admin menu badge).
create or replace function public.admin_unanswered_comments()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select case when not public.is_admin() then 0 else (
    select count(*)::integer
    from public.lesson_comments c
    join public.profiles p on p.id = c.user_id
    where c.parent_id is null and not c.is_hidden and p.role <> 'admin'
      and not exists (
        select 1 from public.lesson_comments r join public.profiles rp on rp.id = r.user_id
        where r.parent_id = c.id and rp.role = 'admin'
      )
  ) end;
$$;

revoke execute on function public.comment_display_name(text) from public, anon;
revoke execute on function public.lesson_comments_list(uuid) from public, anon;
revoke execute on function public.post_lesson_comment(uuid, text, uuid) from public, anon;
revoke execute on function public.delete_lesson_comment(uuid) from public, anon;
revoke execute on function public.set_lesson_comment_hidden(uuid, boolean) from public, anon;
revoke execute on function public.admin_lesson_comments(text, integer) from public, anon;
revoke execute on function public.admin_unanswered_comments() from public, anon;
grant execute on function public.comment_display_name(text) to authenticated;
grant execute on function public.lesson_comments_list(uuid) to authenticated;
grant execute on function public.post_lesson_comment(uuid, text, uuid) to authenticated;
grant execute on function public.delete_lesson_comment(uuid) to authenticated;
grant execute on function public.set_lesson_comment_hidden(uuid, boolean) to authenticated;
grant execute on function public.admin_lesson_comments(text, integer) to authenticated;
grant execute on function public.admin_unanswered_comments() to authenticated;
