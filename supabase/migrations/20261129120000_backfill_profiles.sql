-- Create the missing profile for any account that signed up before the
-- profiles table existed. Safe to run more than once.
insert into public.profiles (id, email, full_name, locale)
select
  u.id,
  u.email,
  left(coalesce(u.raw_user_meta_data ->> 'full_name', ''), 120),
  case when u.raw_user_meta_data ->> 'locale' in ('fr', 'ar', 'en') then u.raw_user_meta_data ->> 'locale' else 'fr' end
from auth.users u
where u.email is not null
  and not exists (select 1 from public.profiles p where p.id = u.id);
