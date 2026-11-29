-- Level UP 2BAC step 2: courses (subjects > units > lessons), lesson materials,
-- student activation, and the private storage bucket for downloads.

-- ---------------------------------------------------------------------------
-- Student activation: admins can switch an account off without deleting it.
-- ---------------------------------------------------------------------------
alter table public.profiles add column is_active boolean not null default true;

-- True when the signed-in user may see course content (active student or admin).
create or replace function public.can_view_content()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and (role = 'admin' or is_active)
  );
$$;

-- Admin-only switch. SECURITY DEFINER because students have no update right on
-- is_active (otherwise a deactivated student could switch themselves back on).
create or replace function public.set_account_active(account_id uuid, active boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can change account status' using errcode = '42501';
  end if;
  if account_id = (select auth.uid()) and not active then
    raise exception 'Admins cannot deactivate themselves' using errcode = '42501';
  end if;
  update public.profiles set is_active = active where id = account_id;
end;
$$;

revoke execute on function public.set_account_active(uuid, boolean) from public, anon;
grant execute on function public.set_account_active(uuid, boolean) to authenticated;

-- ---------------------------------------------------------------------------
-- Content tables
-- ---------------------------------------------------------------------------
create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '' check (char_length(description) <= 2000),
  color text not null default 'navy' check (color in ('navy', 'crimson', 'gold', 'teal', 'violet')),
  position integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.units (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '' check (char_length(description) <= 2000),
  position integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index units_subject_position_idx on public.units (subject_id, position);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  summary text not null default '' check (char_length(summary) <= 500),
  -- Lesson text: explanations, exercise instructions. Plain text with line breaks.
  body text not null default '' check (char_length(body) <= 50000),
  -- Bunny Stream video GUID. Playback URLs are signed per student at view time.
  video_id text check (video_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  position integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index lessons_unit_position_idx on public.lessons (unit_id, position);

create table public.lesson_materials (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  file_name text not null check (char_length(file_name) between 1 and 200),
  -- Path inside the private "materials" storage bucket.
  storage_path text not null unique,
  size_bytes bigint not null default 0,
  mime_type text not null default 'application/octet-stream',
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index lesson_materials_lesson_idx on public.lesson_materials (lesson_id, position);

create trigger subjects_touch_updated_at before update on public.subjects
  for each row execute function public.touch_updated_at();
create trigger units_touch_updated_at before update on public.units
  for each row execute function public.touch_updated_at();
create trigger lessons_touch_updated_at before update on public.lessons
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Row level security
-- Students (active ones) see published content whose parents are published too.
-- Admins see and change everything. Anonymous visitors see nothing.
-- Policy subqueries run with the caller's rights, so each level inherits the
-- visibility of its parent.
-- ---------------------------------------------------------------------------
alter table public.subjects enable row level security;
alter table public.units enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_materials enable row level security;

create policy "Read published subjects" on public.subjects for select to authenticated
  using ((select public.is_admin()) or (is_published and (select public.can_view_content())));

create policy "Read published units" on public.units for select to authenticated
  using (
    (select public.is_admin())
    or (is_published and exists (select 1 from public.subjects s where s.id = subject_id))
  );

create policy "Read published lessons" on public.lessons for select to authenticated
  using (
    (select public.is_admin())
    or (is_published and exists (select 1 from public.units u where u.id = unit_id))
  );

create policy "Read materials of visible lessons" on public.lesson_materials for select to authenticated
  using (
    (select public.is_admin())
    or exists (select 1 from public.lessons l where l.id = lesson_id)
  );

create policy "Admins manage subjects" on public.subjects for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage units" on public.units for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage lessons" on public.lessons for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage materials" on public.lesson_materials for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

revoke all on public.subjects, public.units, public.lessons, public.lesson_materials from anon;

-- ---------------------------------------------------------------------------
-- Private storage bucket for lesson materials (PDFs, worksheets, audio...).
-- Files are never public: the site hands out short-lived signed links.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values ('materials', 'materials', false, 52428800)
on conflict (id) do nothing;

create policy "Read materials files of visible lessons" on storage.objects for select to authenticated
  using (
    bucket_id = 'materials'
    and (
      (select public.is_admin())
      or exists (select 1 from public.lesson_materials m where m.storage_path = name)
    )
  );

create policy "Admins upload materials" on storage.objects for insert to authenticated
  with check (bucket_id = 'materials' and (select public.is_admin()));
create policy "Admins update materials" on storage.objects for update to authenticated
  using (bucket_id = 'materials' and (select public.is_admin()));
create policy "Admins delete materials" on storage.objects for delete to authenticated
  using (bucket_id = 'materials' and (select public.is_admin()));
