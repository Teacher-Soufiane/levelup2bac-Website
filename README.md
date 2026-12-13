# Level UP 2BAC

Online learning platform for Moroccan second-year baccalaureate (2BAC) students.
Available in French, Arabic (right-to-left) and English.

Built with [Next.js](https://nextjs.org) 16 and [Supabase](https://supabase.com) (accounts, database, security rules).

## What works today (steps 1 to 3 of 4)

- Student sign-up, sign-in, sign-out, and "forgot password" by email.
- Two roles: **student** (every new account) and **admin**.
- Student dashboard (courses and progress panels fill in at steps 2 and 3).
- Admin page listing every account; students cannot open it.
- Database security rules: a student can only read and edit their own profile, and can never make themselves admin.
- French / Arabic / English, with the language remembered between visits.

Step 2 adds:

- **Courses**: subjects → units → lessons, created and ordered by the admin, each with a published/draft switch. Students only see published lessons whose unit and subject are published too.
- **Lessons**: title, summary, lesson text (explanations, exercise instructions), a Bunny Stream video, and downloadable files.
- **Downloads**: files live in a private storage bucket; students get a 60-second signed link, and only for lessons they can see.
- **Protected video**: each student gets a Bunny player link signed for 4 hours, with their email shown faintly over the video. This discourages sharing but **cannot prevent screen recording**.
- **Student accounts**: the admin can deactivate or reactivate an account; a deactivated student sees no course content.

Step 3 adds:

- **Video questions**: the admin adds questions at chosen moments of a lesson video (single choice, multiple choice, true/false, short answer). The video pauses at each one, can't be skipped past until it is answered, and then shows whether the answer was right, the expected answer and the teacher's explanation.
- **End-of-lesson quiz**: graded on the server; students see their score and an explanation per question (not the right answers), and can retry. Best score and attempts are kept.
- **Progress**: lessons started and completed, video watch time (sent every 10 seconds, capped by real elapsed time so it can't be inflated), video answers and quiz scores. A lesson completes when 80% of its video is watched, every video question is answered and the quiz (if any) is submitted; text-only lessons have a "mark as complete" button.
- **My progress** page and a progress panel on the dashboard; ticks on the course page.
- **Student reports** for the admin: click a name in the Students list.
- Correct answers are stored in a separate table students can never read.

Activities (course outline):

- Each unit holds an ordered list of **activities** with a type and an icon: interactive video (Bunny, with questions), YouTube, audio (upload or link), PDF (shown in the page), presentation (PowerPoint/ODP, shown with Microsoft's free viewer), downloadable file, practice quiz (unlimited tries), exam (one try, enforced by the database), written lesson, and embed (any https page, shown in a sandboxed frame).
- **Add activity** opens a picker with search and categories; **Upload file** turns each file into an activity of the right type.
- Units can be marked **Free** (shown with a badge).
- Video length is learned from the player the first time someone watches, and shown in the outline.

Coming next: admin reports and launch (step 4).

## One-time setup

### 1. Create the Supabase project

1. Sign up at [supabase.com](https://supabase.com) and create a project (the free plan is fine to start; pick the region closest to Morocco, e.g. Frankfurt or Paris).
2. Open **SQL Editor**, paste the contents of `supabase/migrations/20261129000000_profiles_and_roles.sql`, and click **Run**.
3. In **Authentication → URL Configuration**, set **Site URL** to your website address (e.g. `https://levelup2bac.com`), and add `https://levelup2bac.com/auth/callback` (and `http://localhost:3000/auth/callback` for local testing) to **Redirect URLs**.
4. In **Project Settings → API**, copy the **Project URL** and the **publishable** (or `anon`) key.

Then run the later files in `supabase/migrations/` the same way, in date order.

### 2. Configure the website

Copy `.env.example` to `.env.local` and fill in the values from step 1.4:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

For video, also add (from Bunny, see below):

```
BUNNY_STREAM_LIBRARY_ID=123456
BUNNY_STREAM_TOKEN_KEY=...
BUNNY_STREAM_API_KEY=...   # lets the admin upload video files and use the Video library
BUNNY_STREAM_CDN_HOSTNAME=vz-xxxx.b-cdn.net   # optional: thumbnails in the Video library
BUNNY_STREAM_CDN_TOKEN_KEY=...   # optional: set when "CDN token authentication" is on, so thumbnails stay signed
```

On Vercel, add the same variables under **Project → Settings → Environment Variables** (with your real domain as `NEXT_PUBLIC_SITE_URL`).

### 3. Set up video (Bunny Stream)

1. Create an account at [bunny.net](https://bunny.net), open **Stream**, and add a **Video Library**.
2. In the library's **Security** settings: turn on **Embed view token authentication** and copy the **token authentication key**; add `www.levelup2bac.com` and `levelup2bac.com` to **Allowed domains**; turn off direct play / MP4 fallback.
3. The **Library ID** and the library **API key** are shown in the library's **API** tab.
4. Put the three values in Vercel's environment variables (`BUNNY_STREAM_LIBRARY_ID`, `BUNNY_STREAM_TOKEN_KEY`, `BUNNY_STREAM_API_KEY`) and redeploy. The API key stays on the server: the browser only gets a signed permission to upload one video, valid 24 hours. Optionally add `BUNNY_STREAM_CDN_HOSTNAME` (Bunny > Stream > API > CDN Hostname) so the Video library (Admin > Videos) shows thumbnails.
5. In an activity's editor, click **Upload a video file**. The file goes straight from the browser to Bunny with resumable (TUS) uploads, so multi-GB files work, dropped connections retry by themselves, and choosing the same file again after closing the tab continues where it stopped. You can still paste a Bunny video link/ID, or pick **Wistia** / **Vimeo** to play an existing video from those libraries.

### 4. Make yourself admin

Sign up on the website with your own email, then run this in the Supabase SQL Editor:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

Students can never change their own role; only SQL (or the service key) can.

## Game Zone (LEVEL-UP GAME ZONE)

A games area at `/[locale]/games`, separate from the courses: its own question bank,
sessions, XP and badges (`gz_*` tables). It never changes the course games' XP.

**Game 01: The Lost Treasure** (`/[locale]/games/lost-treasure`): five stages (Word Hunter,
Secret Code, Danger Bridge, Ancient Temple, Final Guardian), a golden key per stage,
Easy / Medium / Hard, resume after a refresh, results with every mistake explained.

- **Setup:** in the Supabase SQL Editor, run `supabase/migrations/20261224000000_game_zone.sql`,
  then `20261224000100_game_zone_unit_01_questions.sql`.
- **Scoring (decided by the database, never by the browser):** +10 per correct answer,
  +5 if answered within 12/10/8 s (easy/medium/hard, server clock), +15 every 3 in a row,
  +20 per stage, +50 for the treasure. Wrong answers cost nothing. XP is recorded once per
  achievement (`gz_xp_events` has a unique key), so replays only earn XP for new questions/goals.
- **Questions:** `content/game-zone/unit-01.json` (Unit 1 sample bank, 120 questions marked
  `is_sample`). To edit or add a unit (`unit-02.json`…), change the JSON, run
  `node scripts/game-zone/build-seed.mjs` (it checks every question and writes the SQL file),
  then run the generated SQL file in Supabase. Units with no questions show "Coming soon".
- **Tests:** `npm i --no-save @electric-sql/pglite && node scripts/game-zone/test-sql.mjs`
  plays full games against the SQL in memory and checks scoring, duplicate rewards and security.

## Running locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
```

## Project layout

| Path | What it is |
| --- | --- |
| `src/app/[locale]/` | Pages, one folder per URL, under `/fr`, `/ar`, `/en` |
| `src/app/[locale]/(auth)/actions.ts` | Sign-up, sign-in, password reset (server side) |
| `src/app/auth/callback/` | Where links in Supabase emails land |
| `src/proxy.ts` | Adds the language to URLs, refreshes sessions, guards private pages |
| `src/i18n/dictionaries/` | All site text in French, Arabic and English |
| `src/lib/auth.ts` | `requireProfile` / `requireAdmin` helpers |
| `supabase/migrations/` | Database tables and security rules |
| `public/brand/` | Logo and teacher portrait |
