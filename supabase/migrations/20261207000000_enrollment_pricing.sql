-- Level UP 2BAC: course prices, coupons, enrollments, and payment by transfer.
--
-- A course with at least one active pricing option is a paid course: students
-- open its activities once enrolled (free units stay open to every student).
-- A course without pricing options stays open to every active student.
--
-- Payment: the student sends a bank or CashPlus transfer and uploads the
-- receipt, or orders the course books package and pays cash on delivery. An
-- admin approves the payment (for cash on delivery, once the cash is
-- collected), which enrolls the student. Prices and
-- coupons are always computed in the database, never trusted from the browser.
-- Safe to run more than once.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table if not exists public.pricing_options (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 500),
  -- Amounts in the currency's smallest unit (centimes for MAD).
  price_cents integer not null check (price_cents between 0 and 100000000),
  compare_at_cents integer check (compare_at_cents is null or compare_at_cents between 0 and 100000000),
  currency text not null default 'MAD' check (currency in ('MAD', 'EUR', 'USD')),
  -- Access length in days; null = until the end of the course.
  access_days integer check (access_days is null or access_days between 1 and 3650),
  is_active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists pricing_options_subject_idx on public.pricing_options (subject_id, position);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9_-]{3,30}$'),
  percent_off integer not null check (percent_off between 1 and 100),
  -- null = every paid course.
  subject_id uuid references public.subjects (id) on delete cascade,
  max_uses integer check (max_uses is null or max_uses > 0),
  used_count integer not null default 0,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.enrollments (
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  source text not null default 'manual' check (source in ('payment', 'manual')),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (user_id, subject_id)
);
create index if not exists enrollments_subject_idx on public.enrollments (subject_id);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  pricing_option_id uuid references public.pricing_options (id) on delete set null,
  option_title text not null default '',
  coupon_code text,
  amount_cents integer not null,
  currency text not null,
  access_days integer,
  method text not null,
  reference text not null default '' check (char_length(reference) <= 200),
  -- Path in the private "receipts" bucket: <user id>/<file>.
  receipt_path text check (receipt_path is null or char_length(receipt_path) <= 300),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text not null default '' check (char_length(admin_note) <= 500),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
-- Cash on delivery: where to bring the books package.
alter table public.payments add column if not exists phone text not null default '' check (char_length(phone) <= 40);
alter table public.payments add column if not exists city text not null default '' check (char_length(city) <= 80);
alter table public.payments add column if not exists address text not null default '' check (char_length(address) <= 500);
alter table public.payments drop constraint if exists payments_method_check;
alter table public.payments add constraint payments_method_check check (method in ('bank', 'cashplus', 'cod'));
create index if not exists payments_status_idx on public.payments (status, created_at desc);
create index if not exists payments_user_idx on public.payments (user_id, subject_id);

-- Site-wide payment instructions (bank account, CashPlus name), edited by admins.
create table if not exists public.payment_settings (
  id boolean primary key default true check (id),
  bank_details text not null default '' check (char_length(bank_details) <= 2000),
  cashplus_details text not null default '' check (char_length(cashplus_details) <= 2000),
  cod_details text not null default '' check (char_length(cod_details) <= 2000),
  updated_at timestamptz not null default now()
);
alter table public.payment_settings add column if not exists cod_details text not null default '' check (char_length(cod_details) <= 2000);
-- Which ways to pay students are offered.
alter table public.payment_settings add column if not exists methods text[] not null default array['bank', 'cashplus', 'cod'];
insert into public.payment_settings (id) values (true) on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.pricing_options enable row level security;
alter table public.coupons enable row level security;
alter table public.enrollments enable row level security;
alter table public.payments enable row level security;
alter table public.payment_settings enable row level security;

drop policy if exists "Read active pricing of visible courses" on public.pricing_options;
create policy "Read active pricing of visible courses" on public.pricing_options for select to authenticated
  using ((select public.is_admin()) or (is_active and exists (select 1 from public.subjects s where s.id = subject_id)));
drop policy if exists "Admins manage pricing" on public.pricing_options;
create policy "Admins manage pricing" on public.pricing_options for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Coupons are never listed to students (codes would leak); check_coupon() validates one code.
drop policy if exists "Admins manage coupons" on public.coupons;
create policy "Admins manage coupons" on public.coupons for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Read own enrollments" on public.enrollments;
create policy "Read own enrollments" on public.enrollments for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "Admins manage enrollments" on public.enrollments;
create policy "Admins manage enrollments" on public.enrollments for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Read own payments" on public.payments;
create policy "Read own payments" on public.payments for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "Read payment settings" on public.payment_settings;
create policy "Read payment settings" on public.payment_settings for select to authenticated using (true);
drop policy if exists "Admins edit payment settings" on public.payment_settings;
create policy "Admins edit payment settings" on public.payment_settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

revoke all on public.pricing_options, public.coupons, public.enrollments, public.payments, public.payment_settings from anon;
grant select, insert, update, delete on public.pricing_options, public.coupons, public.enrollments to authenticated;
grant select on public.payments to authenticated;
grant select, update on public.payment_settings to authenticated;

-- ---------------------------------------------------------------------------
-- Receipts: private bucket. Students upload into their own folder; admins read.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Students upload own receipts" on storage.objects;
create policy "Students upload own receipts" on storage.objects for insert to authenticated
  with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "Read own receipts" on storage.objects;
create policy "Read own receipts" on storage.objects for select to authenticated
  using (bucket_id = 'receipts' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin())));
drop policy if exists "Admins delete receipts" on storage.objects;
create policy "Admins delete receipts" on storage.objects for delete to authenticated
  using (bucket_id = 'receipts' and (select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Access rules
-- ---------------------------------------------------------------------------
create or replace function public.is_paid_course(target_subject uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.pricing_options o where o.subject_id = target_subject and o.is_active);
$$;

create or replace function public.is_enrolled(target_subject uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.enrollments e
    where e.subject_id = target_subject and e.user_id = (select auth.uid())
      and (e.expires_at is null or e.expires_at > now())
  );
$$;

-- Course open for the signed-in user (see 10-course-settings.sql), now also:
-- a paid course needs an enrollment.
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
        (s.access in ('public', 'private') and (not public.is_paid_course(s.id) or public.is_enrolled(s.id)))
        or (s.access = 'closed' and (
          public.is_enrolled(s.id)
          or (not public.is_paid_course(s.id) and exists (
            select 1
            from public.lesson_progress p
            join public.lessons l on l.id = p.lesson_id
            join public.units u on u.id = l.unit_id
            where u.subject_id = s.id and p.user_id = (select auth.uid())
          ))
        ))
      )
    )
  );
$$;

-- Free units of a paid course open to every active student (not in coming-soon courses).
create or replace function public.can_open_unit(target_unit uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.units u join public.subjects s on s.id = u.subject_id
    where u.id = target_unit and (
      public.can_open_course(s.id)
      or (u.is_free and u.is_published and s.is_published and s.access in ('public', 'private', 'closed') and public.can_view_content())
    )
  );
$$;

revoke execute on function public.is_paid_course(uuid) from public, anon;
revoke execute on function public.is_enrolled(uuid) from public, anon;
revoke execute on function public.can_open_unit(uuid) from public, anon;
grant execute on function public.is_paid_course(uuid) to authenticated;
grant execute on function public.is_enrolled(uuid) to authenticated;
grant execute on function public.can_open_unit(uuid) to authenticated;

drop policy if exists "Read published lessons" on public.lessons;
create policy "Read published lessons" on public.lessons for select to authenticated
  using (
    (select public.is_admin())
    or (is_published and exists (select 1 from public.units u where u.id = unit_id and public.can_open_unit(u.id)))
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
        and public.can_open_unit(u.id)
    )
  );
$$;

-- ---------------------------------------------------------------------------
-- Checkout
-- ---------------------------------------------------------------------------

-- Percent off for a code on a course, or null when the code can't be used.
create or replace function public.check_coupon(target_subject uuid, coupon text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select c.percent_off from public.coupons c
  where c.code = upper(trim(coupon)) and c.is_active
    and (c.subject_id is null or c.subject_id = target_subject)
    and (c.expires_at is null or c.expires_at > now())
    and (c.max_uses is null or c.used_count < c.max_uses)
    and (select auth.uid()) is not null;
$$;

-- The student asks to be enrolled after paying by transfer. Returns the payment id.
drop function if exists public.request_enrollment(uuid, text, text, text, text);
create or replace function public.request_enrollment(
  option_id uuid, coupon text, pay_method text, pay_reference text, receipt text,
  delivery_phone text default '', delivery_city text default '', delivery_address text default ''
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.pricing_options;
  pct integer;
  amount integer;
  new_id uuid;
  me uuid := (select auth.uid());
begin
  if me is null or not public.can_view_content() then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  select * into o from public.pricing_options where id = option_id and is_active;
  if not found or not exists (
    select 1 from public.subjects s where s.id = o.subject_id and s.is_published and s.access in ('public', 'private')
  ) then
    raise exception 'This option is not available' using errcode = 'P0002';
  end if;
  if pay_method not in ('bank', 'cashplus', 'cod')
     or not pay_method = any (coalesce((select methods from public.payment_settings limit 1), array['bank', 'cashplus', 'cod'])) then
    raise exception 'Unknown payment method' using errcode = '22023';
  end if;
  if pay_method = 'cod' and (char_length(trim(coalesce(delivery_phone, ''))) < 6 or trim(coalesce(delivery_city, '')) = '' or trim(coalesce(delivery_address, '')) = '') then
    raise exception 'Delivery details are required' using errcode = '22023';
  end if;
  if receipt is not null and (receipt not like me::text || '/%' or receipt ~ '\.\.') then
    raise exception 'Bad receipt path' using errcode = '22023';
  end if;
  if public.is_enrolled(o.subject_id) then
    raise exception 'Already enrolled' using errcode = '23505';
  end if;
  if exists (select 1 from public.payments p where p.user_id = me and p.subject_id = o.subject_id and p.status = 'pending') then
    raise exception 'A payment is already waiting for approval' using errcode = '23505';
  end if;
  pct := case when coalesce(trim(coupon), '') = '' then null else public.check_coupon(o.subject_id, coupon) end;
  if coalesce(trim(coupon), '') <> '' and pct is null then
    raise exception 'Invalid coupon' using errcode = '22023';
  end if;
  amount := round(o.price_cents * (100 - coalesce(pct, 0)) / 100.0);
  insert into public.payments (user_id, subject_id, pricing_option_id, option_title, coupon_code, amount_cents, currency, access_days,
                               method, reference, receipt_path, phone, city, address)
  values (me, o.subject_id, o.id, o.title, case when pct is null then null else upper(trim(coupon)) end, amount, o.currency, o.access_days,
          pay_method, left(coalesce(trim(pay_reference), ''), 200), case when pay_method = 'cod' then null else receipt end,
          case when pay_method = 'cod' then left(trim(delivery_phone), 40) else '' end,
          case when pay_method = 'cod' then left(trim(delivery_city), 80) else '' end,
          case when pay_method = 'cod' then left(trim(delivery_address), 500) else '' end)
  returning id into new_id;
  return new_id;
end;
$$;

-- Admin: approve (enrolls the student) or reject a payment.
create or replace function public.decide_payment(payment_id uuid, approve boolean, note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.payments;
begin
  if not public.is_admin() then
    raise exception 'Only admins can decide payments' using errcode = '42501';
  end if;
  select * into p from public.payments where id = payment_id for update;
  if not found or p.status <> 'pending' then
    raise exception 'Payment already decided' using errcode = 'P0002';
  end if;
  update public.payments
    set status = case when approve then 'approved' else 'rejected' end, admin_note = left(coalesce(note, ''), 500), decided_at = now()
    where id = payment_id;
  if approve then
    insert into public.enrollments (user_id, subject_id, source, expires_at)
    values (p.user_id, p.subject_id, 'payment', case when p.access_days is null then null else now() + make_interval(days => p.access_days) end)
    on conflict (user_id, subject_id) do update set source = 'payment', expires_at = excluded.expires_at;
    if p.coupon_code is not null then
      update public.coupons set used_count = used_count + 1 where code = p.coupon_code;
    end if;
  end if;
end;
$$;

revoke execute on function public.check_coupon(uuid, text) from public, anon;
revoke execute on function public.request_enrollment(uuid, text, text, text, text, text, text, text) from public, anon;
revoke execute on function public.decide_payment(uuid, boolean, text) from public, anon;
grant execute on function public.check_coupon(uuid, text) to authenticated;
grant execute on function public.request_enrollment(uuid, text, text, text, text, text, text, text) to authenticated;
grant execute on function public.decide_payment(uuid, boolean, text) to authenticated;
