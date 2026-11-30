-- Certificates of completion.
-- A course can award a certificate; a student who completed every published
-- activity claims it once, and anyone with its code can check it is genuine.

alter table public.subjects
  add column if not exists certificate_enabled boolean not null default false,
  add column if not exists certificate_title text not null default '' check (char_length(certificate_title) <= 120),
  add column if not exists certificate_signer text not null default '' check (char_length(certificate_signer) <= 120);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  full_name text not null,
  course_title text not null,
  issued_at timestamptz not null default now(),
  unique (user_id, subject_id)
);
create index if not exists certificates_subject_idx on public.certificates (subject_id, issued_at desc);

alter table public.certificates enable row level security;
drop policy if exists "Read own certificates" on public.certificates;
create policy "Read own certificates" on public.certificates for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "Admins revoke certificates" on public.certificates;
create policy "Admins revoke certificates" on public.certificates for delete to authenticated
  using ((select public.is_admin()));
revoke all on public.certificates from anon;
grant select, delete on public.certificates to authenticated;
revoke insert, update on public.certificates from authenticated;

-- Published activities of the course, and how many of them the student completed.
create or replace function public.course_completion(target_subject uuid)
returns table (total integer, done integer)
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer,
         count(p.completed_at)::integer
  from public.lessons l
  join public.units u on u.id = l.unit_id
  left join public.lesson_progress p on p.lesson_id = l.id and p.user_id = auth.uid()
  where u.subject_id = target_subject and u.is_published and l.is_published;
$$;
revoke execute on function public.course_completion(uuid) from public, anon;
grant execute on function public.course_completion(uuid) to authenticated;

-- Gives the signed-in student the certificate of a course they finished.
-- Returns the certificate code, or null when not allowed yet.
create or replace function public.claim_certificate(target_subject uuid)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  existing text;
  c record;
  s record;
  new_code text;
begin
  if me is null then return null; end if;
  select code into existing from public.certificates where user_id = me and subject_id = target_subject;
  if existing is not null then return existing; end if;
  select id, title, certificate_enabled into s from public.subjects where id = target_subject;
  if s.id is null or not s.certificate_enabled or not public.can_open_course(target_subject) then return null; end if;
  select * into c from public.course_completion(target_subject);
  if c.total = 0 or c.done < c.total then return null; end if;
  loop
    new_code := upper(substr(md5(gen_random_uuid()::text), 1, 4) || '-' || substr(md5(gen_random_uuid()::text), 1, 4) || '-' || substr(md5(gen_random_uuid()::text), 1, 4));
    exit when not exists (select 1 from public.certificates where code = new_code);
  end loop;
  insert into public.certificates (code, user_id, subject_id, full_name, course_title)
  select new_code, me, s.id, coalesce(nullif(trim(p.full_name), ''), p.email, ''), s.title
  from public.profiles p where p.id = me;
  return new_code;
end;
$$;
revoke execute on function public.claim_certificate(uuid) from public, anon;
grant execute on function public.claim_certificate(uuid) to authenticated;

-- Public check: what a certificate code stands for. Shows nothing else about the student.
create or replace function public.verify_certificate(cert_code text)
returns table (code text, full_name text, course_title text, issued_at timestamptz, certificate_title text, certificate_signer text)
language sql
stable
security definer
set search_path = ''
as $$
  select c.code, c.full_name, c.course_title, c.issued_at, coalesce(s.certificate_title, ''), coalesce(s.certificate_signer, '')
  from public.certificates c
  left join public.subjects s on s.id = c.subject_id
  where c.code = upper(trim(cert_code));
$$;
revoke execute on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;

notify pgrst, 'reload schema';
