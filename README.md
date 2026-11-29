# Level UP 2BAC

Online learning platform for Moroccan second-year baccalaureate (2BAC) students.
Available in French, Arabic (right-to-left) and English.

Built with [Next.js](https://nextjs.org) 16 and [Supabase](https://supabase.com) (accounts, database, security rules).

## What works today (step 1 of 4)

- Student sign-up, sign-in, sign-out, and "forgot password" by email.
- Two roles: **student** (every new account) and **admin**.
- Student dashboard (courses and progress panels fill in at steps 2 and 3).
- Admin page listing every account; students cannot open it.
- Database security rules: a student can only read and edit their own profile, and can never make themselves admin.
- French / Arabic / English, with the language remembered between visits.

Coming next: courses and protected video (step 2), interactive video quizzes and progress tracking (step 3), admin reports and launch (step 4).

## One-time setup

### 1. Create the Supabase project

1. Sign up at [supabase.com](https://supabase.com) and create a project (the free plan is fine to start; pick the region closest to Morocco, e.g. Frankfurt or Paris).
2. Open **SQL Editor**, paste the contents of `supabase/migrations/20261129000000_profiles_and_roles.sql`, and click **Run**.
3. In **Authentication → URL Configuration**, set **Site URL** to your website address (e.g. `https://levelup2bac.com`), and add `https://levelup2bac.com/auth/callback` (and `http://localhost:3000/auth/callback` for local testing) to **Redirect URLs**.
4. In **Project Settings → API**, copy the **Project URL** and the **publishable** (or `anon`) key.

### 2. Configure the website

Copy `.env.example` to `.env.local` and fill in the values from step 1.4:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

On Vercel, add the same three variables under **Project → Settings → Environment Variables** (with your real domain as `NEXT_PUBLIC_SITE_URL`).

### 3. Make yourself admin

Sign up on the website with your own email, then run this in the Supabase SQL Editor:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

Students can never change their own role; only SQL (or the service key) can.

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
