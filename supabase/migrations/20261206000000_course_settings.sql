-- Level UP 2BAC: course settings.
--   * access: draft / public / private / coming soon / enrollment closed
--   * course card image (shown on the students' course list)
--   * course player options
--   * navigation rules: free, sequential, or with prerequisite activities
-- Safe to run more than once.

alter table public.subjects add column if not exists access text not null default 'draft';
alter table public.subjects add column if not exists card_image text;
alter table public.subjects add column if not exists player jsonb not null default '{}'::jsonb;
alter table public.subjects add column if not exists navigation text not null default 'free';
alter table public.lessons add column if not exists is_prerequisite boolean not null default false;

alter table public.subjects drop constraint if exists subjects_access_check;
alter table public.subjects add constraint subjects_access_check
  check (access in ('draft', 'public', 'private', 'coming_soon', 'closed'));
alter table public.subjects drop constraint if exists subjects_navigation_check;
alter table public.subjects add constraint subjects_navigation_check
  check (navigation in ('free', 'sequential', 'prerequisites'));
alter table public.subjects drop constraint if exists subjects_player_check;
alter table public.subjects add constraint subjects_player_check check (jsonb_typeof(player) = 'object');
alter table public.subjects drop constraint if exists subjects_card_image_check;
alter table public.subjects add constraint subjects_card_image_check
  check (card_image is null or (card_image like id::text || '/%' and card_image !~ '\.\.' and char_length(card_image) <= 300));

-- Existing courses keep what they had: published = public, otherwise draft.
update public.subjects set access = case when is_published then 'public' else 'draft' end
  where access = 'draft' and is_published;

-- is_published stays as "not a draft", so older code and policies keep working.
-- Changing either column updates the other.
create or replace function public.sync_subject_access()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.access = 'draft' and new.is_published then
      new.access := 'public';
    end if;
  elsif new.access is distinct from old.access then
    null;
  elsif new.is_published is distinct from old.is_published then
    new.access := case when new.is_published then 'public' else 'draft' end;
  end if;
  new.is_published := new.access <> 'draft';
  return new;
end;
$$;

drop trigger if exists subjects_sync_access on public.subjects;
create trigger subjects_sync_access before insert or update on public.subjects
  for each row execute function public.sync_subject_access();

-- ---------------------------------------------------------------------------
-- Who may open a course's activities.
--   public, private: every active student (private courses are only hidden
--     from the course list);
--   coming soon: nobody yet (the course page shows, the activities don't);
--   enrollment closed: only students who had already started the course.
-- ---------------------------------------------------------------------------
create or replace function public.can_open_course(target_subject uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or (
    public.can_view_content() and exists (
      select 1 from public.subjects s
      where s.id = target_subject and s.is_published and (
        s.access in ('public', 'private')
        or (s.access = 'closed' and exists (
          select 1
          from public.lesson_progress p
          join public.lessons l on l.id = p.lesson_id
          join public.units u on u.id = l.unit_id
          where u.subject_id = s.id and p.user_id = (select auth.uid())
        ))
      )
    )
  );
$$;

revoke execute on function public.can_open_course(uuid) from public, anon;
grant execute on function public.can_open_course(uuid) to authenticated;

drop policy if exists "Read published lessons" on public.lessons;
create policy "Read published lessons" on public.lessons for select to authenticated
  using (
    (select public.is_admin())
    or (is_published and exists (
      select 1 from public.units u where u.id = unit_id and public.can_open_course(u.subject_id)
    ))
  );

create or replace function public.can_see_lesson(target_lesson uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or (
    public.can_view_content() and exists (
      select 1
      from public.lessons l
      join public.units u on u.id = l.unit_id
      join public.subjects s on s.id = u.subject_id
      where l.id = target_lesson and l.is_published and u.is_published and s.is_published
        and public.can_open_course(s.id)
    )
  );
$$;
