-- Level UP 2BAC · Talk Town: the English teacher of "A new word in class" is now
-- Teacher.Soufiane (the site's teacher; his picture is public/game-zone/people/teacher-soufiane.webp).
--
-- Changes the name and the introduction of this one conversation only; its lines,
-- answers and XP records are not touched.
--
-- Rollback:
--   update public.gz_dialogues set character = 'Mr Alami, the English teacher',
--     intro = 'It is the English lesson. Mr Alami is explaining a text about the environment.'
--   where id = 'tt-clarification-1';

update public.gz_dialogues
set character = 'Teacher.Soufiane, your English teacher',
    intro = 'It is the English lesson. Teacher.Soufiane is explaining a text about the environment.'
where id = 'tt-clarification-1';
