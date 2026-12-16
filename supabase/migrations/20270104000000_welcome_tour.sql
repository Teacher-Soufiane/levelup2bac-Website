-- Level UP 2BAC: welcome tour («جولة الترحيب»).
--
-- A new student who has not paid yet sees a short 6-step tour on their
-- dashboard: lessons, games, national exams, live sessions, bac tools and the
-- offer. The teacher edits its texts (Arabic / French / English), the coupon
-- code and on/off in Admin > Welcome tour.
--
-- One row only (id = 1). Empty texts fall back to the site's built-in texts,
-- so the tour works even before this file is run; this file only lets the
-- teacher change it.
-- Safe to run more than once.

create table if not exists public.welcome_tour (
  id integer primary key default 1 check (id = 1),
  is_active boolean not null default true,
  -- Changes when the teacher asks to show the tour again to students who saw it.
  version integer not null default 1 check (version between 1 and 100000),
  coupon_code text not null default 'BAC2027' check (char_length(coupon_code) <= 40),
  -- { "ar": { "heading": "...", "steps": { "lessons": { "title": "...", "body": "..." }, ... } }, "fr": ..., "en": ... }
  texts jsonb not null default '{}'::jsonb check (pg_column_size(texts) <= 60000),
  updated_at timestamptz not null default now()
);

insert into public.welcome_tour (id) values (1) on conflict (id) do nothing;

alter table public.welcome_tour enable row level security;
revoke all on public.welcome_tour from anon, authenticated;

-- The texts are shown to every student, so anyone may read them.
drop policy if exists "Anyone reads the welcome tour" on public.welcome_tour;
create policy "Anyone reads the welcome tour" on public.welcome_tour for select to anon, authenticated using (true);
grant select on public.welcome_tour to anon, authenticated;

-- Only admins change it.
drop policy if exists "Admins edit the welcome tour" on public.welcome_tour;
create policy "Admins edit the welcome tour" on public.welcome_tour for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant update on public.welcome_tour to authenticated;

notify pgrst, 'reload schema';
