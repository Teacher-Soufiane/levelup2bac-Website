-- Course page: students who haven't enrolled yet see every unit's activities
-- (title, type, topic, card picture, length) with a lock, so they know what
-- the course holds. Nothing inside an activity (text, videos, files,
-- questions) is returned: opening one still needs an enrollment.

create or replace function public.course_lesson_previews(target_subject uuid)
returns table (id uuid, unit_id uuid, title text, kind text, topic text, thumbnail_path text, video_duration_seconds integer, "position" integer)
language sql
stable
security definer
set search_path = ''
as $$
  select l.id, l.unit_id, l.title, l.kind, l.topic, l.thumbnail_path, l.video_duration_seconds, l.position
  from public.lessons l
  join public.units u on u.id = l.unit_id
  join public.subjects s on s.id = u.subject_id
  where s.id = target_subject
    and s.is_published and s.access in ('public', 'private')
    and u.is_published and l.is_published
    and public.can_view_content();
$$;

revoke execute on function public.course_lesson_previews(uuid) from public, anon;
grant execute on function public.course_lesson_previews(uuid) to authenticated;
