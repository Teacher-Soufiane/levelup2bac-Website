-- Checkout: one choice per bank (CIH Bank, Attijariwafa bank), each with its
-- own account details, next to cash on delivery. CashPlus stays an optional
-- choice (off by default); "Bank transfer" stays valid for older payments.
-- Run after setup file 17.

alter table public.payment_settings
  add column if not exists cih_details text not null default '' check (char_length(cih_details) <= 2000),
  add column if not exists attijari_details text not null default '' check (char_length(attijari_details) <= 2000);

grant select (cih_details, attijari_details), update (cih_details, attijari_details) on public.payment_settings to authenticated;

-- The account already written under "Bank transfer" is the Attijariwafa one:
-- move it to the Attijariwafa box, then offer the three new choices.
update public.payment_settings
  set attijari_details = bank_details
  where attijari_details = '' and bank_details ilike '%attijari%';
update public.payment_settings set methods = array['cih', 'attijari', 'cod'];
alter table public.payment_settings alter column methods set default array['cih', 'attijari', 'cod'];

alter table public.payments drop constraint if exists payments_method_check;
alter table public.payments add constraint payments_method_check check (method in ('cih', 'attijari', 'bank', 'cashplus', 'cod'));

-- Checkout accepts the two banks.
create or replace function public.request_enrollment(
  option_id uuid, coupon text, pay_method text, pay_reference text, receipt text,
  delivery_phone text default '', delivery_city text default '', delivery_address text default '',
  delivery_name text default '', bac_track text default ''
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
  if pay_method not in ('cih', 'attijari', 'bank', 'cashplus', 'cod')
     or not pay_method = any (coalesce((select methods from public.payment_settings limit 1), array['cih', 'attijari', 'cod'])) then
    raise exception 'Unknown payment method' using errcode = '22023';
  end if;
  if pay_method = 'cod' and (char_length(trim(coalesce(delivery_phone, ''))) < 6 or trim(coalesce(delivery_city, '')) = '' or trim(coalesce(delivery_address, '')) = ''
                             or trim(coalesce(delivery_name, '')) = '' or trim(coalesce(bac_track, '')) = '') then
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
                               method, reference, receipt_path, phone, city, address, full_name, bac_track)
  values (me, o.subject_id, o.id, o.title, case when pct is null then null else upper(trim(coupon)) end, amount, o.currency, o.access_days,
          pay_method, left(coalesce(trim(pay_reference), ''), 200), case when pay_method = 'cod' then null else receipt end,
          case when pay_method = 'cod' then left(trim(delivery_phone), 40) else '' end,
          case when pay_method = 'cod' then left(trim(delivery_city), 80) else '' end,
          case when pay_method = 'cod' then left(trim(delivery_address), 500) else '' end,
          case when pay_method = 'cod' then left(trim(delivery_name), 120) else '' end,
          case when pay_method = 'cod' then left(trim(bac_track), 120) else '' end)
  returning id into new_id;
  return new_id;
end;
$$;


revoke execute on function public.request_enrollment(uuid, text, text, text, text, text, text, text, text, text) from public, anon;
grant execute on function public.request_enrollment(uuid, text, text, text, text, text, text, text, text, text) to authenticated;

-- "Add user" panel: a payment made outside the site can name the bank too.
create or replace function public.admin_record_payment(
  target uuid,
  target_subject uuid,
  amount integer,
  pay_method text,
  note text default ''
) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can record payments' using errcode = '42501';
  end if;
  if amount is null or amount < 0 or amount > 100000000 then
    raise exception 'Invalid amount' using errcode = '22023';
  end if;
  if pay_method not in ('cih', 'attijari', 'bank', 'cashplus', 'cod') then
    raise exception 'Invalid method' using errcode = '22023';
  end if;
  insert into public.payments (user_id, subject_id, amount_cents, currency, method, status, admin_note, decided_at)
  values (target, target_subject, amount, 'MAD', pay_method, 'approved', left(coalesce(note, ''), 500), now());
end;
$$;
