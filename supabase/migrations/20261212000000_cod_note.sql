-- Cash on delivery: the highlighted note above the delivery form, written by
-- the teacher (empty = the site's default note in the student's language).
alter table public.payment_settings
  add column if not exists cod_note text not null default '' check (char_length(cod_note) <= 1000);

grant select (cod_note), update (cod_note) on public.payment_settings to authenticated;
