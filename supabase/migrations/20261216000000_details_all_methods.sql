-- Setup 20: the student's details (full name, phone, bac track, city,
-- neighbourhood and address) are asked for every payment method, not only
-- cash on delivery, so a bank transfer receipt comes with who sent it.
-- Safe to run more than once.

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
  if (char_length(trim(coalesce(delivery_phone, ''))) < 6 or trim(coalesce(delivery_city, '')) = '' or trim(coalesce(delivery_address, '')) = ''
      or trim(coalesce(delivery_name, '')) = '' or trim(coalesce(bac_track, '')) = '') then
    raise exception 'Student details are required' using errcode = '22023';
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
          left(trim(delivery_phone), 40),
          left(trim(delivery_city), 80),
          left(trim(delivery_address), 500),
          left(trim(delivery_name), 120),
          left(trim(bac_track), 120))
  returning id into new_id;
  return new_id;
end;
$$;


revoke execute on function public.request_enrollment(uuid, text, text, text, text, text, text, text, text, text) from public, anon;
grant execute on function public.request_enrollment(uuid, text, text, text, text, text, text, text, text, text) to authenticated;
