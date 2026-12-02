-- Student profile tools for admins: private tags and notes on a student, and
-- editing a student's name. Students never see tags or notes.

drop policy if exists "Admins update profiles" on public.profiles;
create policy "Admins update profiles" on public.profiles for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create table if not exists public.student_tags (
  student_id uuid not null references public.profiles (id) on delete cascade,
  tag text not null check (char_length(tag) between 1 and 40),
  created_at timestamptz not null default now(),
  primary key (student_id, tag)
);
create index if not exists student_tags_tag_idx on public.student_tags (tag);

create table if not exists public.student_notes (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists student_notes_student_idx on public.student_notes (student_id, created_at desc);

alter table public.student_tags enable row level security;
alter table public.student_notes enable row level security;

drop policy if exists "Admins manage student tags" on public.student_tags;
create policy "Admins manage student tags" on public.student_tags for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins manage student notes" on public.student_notes;
create policy "Admins manage student notes" on public.student_notes for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

revoke all on public.student_tags, public.student_notes from anon;
grant select, insert, delete on public.student_tags, public.student_notes to authenticated;
