# Deployment Guide

## Supabase

1. Create a Supabase project.
2. Open SQL Editor.
3. Paste and run `supabase/schema.sql`.
4. Confirm Auth is enabled for email/password.
5. Copy Project URL and anon key.

## Local env

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
OPENAI_API_KEY=optional_openai_key
```

Restart the dev server after editing env vars.

## Vercel

1. Import GitHub repo.
2. Add the same env vars.
3. Deploy.
4. Test `/login`, `/dashboard`, `/finance`, `/habits`, `/notes`, `/assistant`, `/analytics`, and `/profile`.

## Manual production checks

- Register a new user.
- Create a task from dashboard Quick Add.
- Add an expense and budget.
- Create and check in a habit.
- Create a note and generate a summary.
- Ask the assistant a question.
- Save profile and project.
- Open `/u/<public_slug>`.
## Supabase Auth note

If login shows Email not confirmed, open Supabase Dashboard -> Authentication -> Providers -> Email and either confirm the user from Authentication -> Users or turn off Confirm email for local/demo use. In production, keep email confirmation enabled.
