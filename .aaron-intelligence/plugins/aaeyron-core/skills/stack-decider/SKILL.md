---
name: stack-decider
description: Chooses the safest, simplest tech stack for a new web app, mobile app, API or AI-powered product, or for a major addition to an existing one. Use when aaeyron-start routes here, or when the user asks "what should I use", or which framework, database, hosting or architecture. Records the choice in DECISIONS.md.
---

# stack-decider

Pick tools that are proven, popular and already familiar. A stack the builder already
knows beats a better stack they would have to learn, unless a requirement says otherwise.

## Order of choice

1. Whatever the existing project already uses.
2. The defaults table below.
3. Something else, only with a written reason in `DECISIONS.md`.

## Defaults

| Need | Default | Change only if |
|---|---|---|
| Web app (front and back end) | Next.js (App Router) + TypeScript | there is a lot of Python business logic, or Django's admin panel really helps → Django |
| Database and login | Supabase: Postgres, Auth, Row Level Security, Storage | data must stay on your own servers or in a certain region → self-hosted Postgres |
| Hosting | Vercel for Next.js; Supabase for data | long-running jobs or GPUs → a container host for that one service |
| Mobile | Flutter | the team only knows React → Expo (React Native) |
| Mobile + web from one team | Next.js web + Flutter mobile, sharing the same Supabase backend | — |
| API only | Next.js route handlers if there is a web app; otherwise FastAPI | — |
| AI search (vector search) | pgvector inside the same Postgres | millions of vectors and measured slow searches |
| LLM | a hosted LLM API, called only from the server | a legal or offline need → a model you run yourself |
| Custom ML model | one small Python service (FastAPI) that the app calls | — |
| Scheduled and background jobs | Supabase cron / Vercel cron / a jobs table | measured volume needs a queue |
| Payments | a hosted checkout page (Stripe, or PayMongo in the Philippines) | — |
| Styling | Tailwind + one component library | there is already a design system |
| Testing | Vitest or Jest, Playwright for full end-to-end tests; pytest; flutter_test | — |

## How the app is put together

- **One app first.** One app to deploy, plus hosted services. Split it only when a
  measured problem forces it.
- **One database.** Use more tables or schemas, not more databases.
- **Secrets stay on the server.** API keys and LLM calls never run in the browser or
  mobile app.
- **Row Level Security on** for every Supabase table that holds user data.
- **Database migrations in the repo** from day one.

## Open source helpers

- `api-and-interface-design` (addyosmani): shape the endpoints, types and module
  boundaries once the stack is chosen.

This skill adds: the simplest stack that fits, with the reason written in `DECISIONS.md`.

## Output

Write one `DECISIONS.md` entry for each real choice (not for defaults nobody questioned):
what was chosen, the simpler option turned down, why, the proof, and when to look at it
again. Then show the user a short stack table and continue to `ai-ladder` or `scope-guard`.

## Warning signs to push back on

- Choosing a stack to learn it while on a deadline. Say so plainly, and offer to rewrite
  one small part with it later.
- Two frameworks doing the same job (Express plus Next.js API routes, REST plus GraphQL).
- A separate backend service that only passes requests to the database.
