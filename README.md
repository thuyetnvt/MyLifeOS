# MyLifeOS

MyLifeOS is an AI-powered personal dashboard for tasks, finance, habits, notes, documents, analytics, and public portfolio presentation.

## Features

- Supabase Auth login/register/logout
- Smart dashboard with Supabase-backed stats
- Quick add for tasks, expenses, habits, and notes
- Finance tracker with transactions, budgets, category usage, and warnings
- Habit tracker with check-ins, streaks, weekly completion, and heatmap
- AI Notes MVP with notes, pasted document text, summarization, and Q&A
- AI Assistant endpoint and chat page with OpenAI/local fallback
- Analytics page with productivity, finance health, habit consistency, and Life Score
- Editable profile/projects and public route `/u/[username]`
- Supabase schema, RLS policies, and typed database client

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase
- OpenAI API
- Lucide React

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your keys.

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
OPENAI_API_KEY=
```

`OPENAI_API_KEY` is optional for local development. AI routes fall back to local summaries when it is missing.

## Database

Run `supabase/schema.sql` in the Supabase SQL Editor after creating your Supabase project and enabling Auth.

## Deploy

1. Push this repo to GitHub.
2. Import the repo in Vercel.
3. Add the environment variables above in Vercel Project Settings.
4. Run `supabase/schema.sql` in Supabase.
5. Deploy.

## Roadmap

The main task checklist is in `MYLIFEOS_TASKS.md`.