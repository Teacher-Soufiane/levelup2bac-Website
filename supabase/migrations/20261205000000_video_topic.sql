-- Level UP 2BAC: "video" joins the topic icons (a screen with a play button).
alter table public.lessons drop constraint if exists lessons_topic_check;
alter table public.lessons add constraint lessons_topic_check check (
  topic is null or topic in ('vocabulary', 'functions', 'listening', 'reading', 'grammar', 'writing', 'speaking', 'verbs', 'test', 'video', 'general')
);
notify pgrst, 'reload schema';
