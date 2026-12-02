-- Cash on delivery: the order also asks for the student's full name and
-- bac stream/track (الشعبة والمسلك), next to phone, city and address.

alter table public.payments
  add column if not exists full_name text not null default '' check (char_length(full_name) <= 120),
  add column if not exists bac_track text not null default '' check (char_length(bac_track) <= 120);

-- Same checkout function with two more delivery fields (the old 8-argument
-- version is replaced so calls stay unambiguous).
drop function if exists public.request_enrollment(uuid, text, text, text, text, text, text, text);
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
  if pay_method not in ('bank', 'cashplus', 'cod')
     or not pay_method = any (coalesce((select methods from public.payment_settings limit 1), array['bank', 'cashplus', 'cod'])) then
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

-- Anonymizing a student also clears these two new details.
create or replace function public.anonymize_student(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  alias text := 'anonymized-' || target::text || '@deleted.invalid';
begin
  if not public.is_admin() then
    raise exception 'Only admins can anonymize accounts' using errcode = '42501';
  end if;
  if target = (select auth.uid()) or exists (select 1 from public.profiles where id = target and role = 'admin') then
    raise exception 'Admin accounts cannot be anonymized here' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles where id = target) then
    raise exception 'Account not found' using errcode = 'P0002';
  end if;

  -- Sign-in: new address, no Google link, no sessions, blocked for good.
  update auth.users
    set email = alias, phone = null, raw_user_meta_data = '{}'::jsonb, banned_until = 'infinity'
    where id = target;
  delete from auth.identities where user_id = target;
  delete from auth.sessions where user_id = target;

  -- Personal details on the site; progress and payment amounts stay for statistics.
  update public.profiles set full_name = '', email = alias, is_active = false where id = target;
  update public.payments set phone = '', city = '', address = '', reference = '', full_name = '', bac_track = '' where user_id = target;
  delete from public.certificates where user_id = target;
  if to_regclass('public.student_notes') is not null then
    execute 'delete from public.student_notes where student_id = $1' using target;
    execute 'delete from public.student_tags where student_id = $1' using target;
  end if;
end;
$$;


revoke execute on function public.anonymize_student(uuid) from public, anon;
grant execute on function public.anonymize_student(uuid) to authenticated;
