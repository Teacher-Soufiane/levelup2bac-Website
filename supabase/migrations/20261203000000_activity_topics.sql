-- Level UP 2BAC: a topic for each activity (vocabulary, grammar…), which gives it
-- its coloured icon in the course outline. Null means "guess from the title".
alter table public.lessons add column if not exists topic text;
alter table public.lessons drop constraint if exists lessons_topic_check;
alter table public.lessons add constraint lessons_topic_check check (
  topic is null or topic in ('vocabulary', 'functions', 'listening', 'reading', 'grammar', 'writing', 'speaking', 'verbs', 'test', 'general')
);
