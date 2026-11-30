-- Level UP 2BAC: an editable course page. The teacher arranges the page in
-- sections (banner image, title, text, units) and gives each activity a cover
-- image for the card grid.

-- Ordered list of sections, for example
--   [{"id":"a1","type":"banner","image":"<subject>/<file>.jpg"},
--    {"id":"b2","type":"units","display":"grid"}]
-- Null means the default page (title, then the units as a list).
alter table public.subjects add column if not exists page_sections jsonb;
alter table public.subjects drop constraint if exists subjects_page_sections_check;
alter table public.subjects add constraint subjects_page_sections_check check (
  page_sections is null or jsonb_typeof(page_sections) = 'array'
);

-- Cover image of an activity card, as a path in the "course-images" bucket.
alter table public.lessons add column if not exists thumbnail_path text;

-- Public bucket for banners and cover images (these are marketing images, not
-- lesson content, so anyone may view them). Only admins can add or change them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('course-images', 'course-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins read course images" on storage.objects;
drop policy if exists "Admins upload course images" on storage.objects;
drop policy if exists "Admins update course images" on storage.objects;
drop policy if exists "Admins delete course images" on storage.objects;
-- (Viewing goes through the public link; this read rule lets admins list and delete.)
create policy "Admins read course images" on storage.objects for select to authenticated
  using (bucket_id = 'course-images' and (select public.is_admin()));
create policy "Admins upload course images" on storage.objects for insert to authenticated
  with check (bucket_id = 'course-images' and (select public.is_admin()));
create policy "Admins update course images" on storage.objects for update to authenticated
  using (bucket_id = 'course-images' and (select public.is_admin()));
create policy "Admins delete course images" on storage.objects for delete to authenticated
  using (bucket_id = 'course-images' and (select public.is_admin()));

notify pgrst, 'reload schema';
