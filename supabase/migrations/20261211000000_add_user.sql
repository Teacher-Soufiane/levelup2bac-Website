-- "Add user" panel (Admin > Students): an admin can record a payment that was
-- made outside the site, and mark a course as completed for a student.
-- Both are admin-only and run with the function owner's rights because
-- payments and lesson_progress have no admin write policies.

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
  if pay_method not in ('bank', 'cashplus', 'cod') then
    raise exception 'Invalid method' using errcode = '22023';
  end if;
  insert into public.payments (user_id, subject_id, amount_cents, currency, method, status, admin_note, decided_at)
  values (target, target_subject, amount, 'MAD', pay_method, 'approved', left(coalesce(note, ''), 500), now());
end;
$$;

create or replace function public.admin_complete_course(target uuid, target_subject uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can mark courses completed' using errcode = '42501';
  end if;
  insert into public.lesson_progress (user_id, lesson_id, completed_at)
  select target, l.id, now()
  from public.lessons l
  join public.units u on u.id = l.unit_id
  where u.subject_id = target_subject and u.is_published and l.is_published
  on conflict (user_id, lesson_id) do update set completed_at = coalesce(public.lesson_progress.completed_at, now());
end;
$$;

revoke all on function public.admin_record_payment(uuid, uuid, integer, text, text) from public, anon;
revoke all on function public.admin_complete_course(uuid, uuid) from public, anon;
grant execute on function public.admin_record_payment(uuid, uuid, integer, text, text) to authenticated;
grant execute on function public.admin_complete_course(uuid, uuid) to authenticated;
