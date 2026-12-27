# Backend Architecture: Direct PostgreSQL (Behind Next.js API Routes)

**Status:** Schema & documentation finalized (`D-009`) — database driver (`pg`) and live CRUD wiring are intentionally deferred until frontend validation is complete.  
**Replaces:** Supabase (`@supabase/supabase-js`, `supabase/schema.sql`, and browser-side Supabase keys).

---

## 1. Why Direct PostgreSQL?

- **Single backend surface:** All database access lives inside server-side Next.js App Router API routes (`src/app/api/**`), keeping credentials and queries strictly off the client.
- **No vendor lock-in:** Standard PostgreSQL 15+ schema ([`db/schema.sql`](../../db/schema.sql)) runs identically on local Postgres, Docker, Railway, Neon, Render, or a self-hosted VPS.
- **Shared API for web and future mobile apps:** When Android and iOS clients are added later, they call the exact same REST JSON endpoints instead of a separate BaaS SDK.
- **Privacy & RA 10173 alignment:** Zero client-held database keys; raw uploaded photos remain in memory only during `POST /api/ingest` and are never written to PostgreSQL.

---

## 2. Environment Variables (`.env.example`)

```env
# Optional: Google Gemini API key for real AI generation on the server.
# If omitted, YourFriendlyTurio uses its built-in server template generator.
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash

# Optional (planned backend phase): Standard PostgreSQL connection string & session secret.
# Never prefix these with NEXT_PUBLIC_.
DATABASE_URL=
SESSION_SECRET=
```

*(Note: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` have been removed. No database secret is ever exposed to the browser.)*

---

## 3. Data Tables (`db/schema.sql`)

| Table | Purpose | Notes |
| --- | --- | --- |
| `turio_users` | User accounts & salted password hashes | `role` check (`student`, `educator`, `admin`) |
| `turio_settings` | Default language, template & streak preferences | 1:1 with `turio_users` |
| `turio_folders` | Subject/term folders for library organization | Scoped by `user_id` |
| `turio_documents` | Lesson plans, slide decks, and demo scripts | Structured `content` JSONB + `version` |
| `turio_source_briefs` | Reviewed extracts from uploaded photos | Raw images are **never** persisted |
| `turio_cartoon_videos` | Cartoon storyboard plans & scene scripts | Linked optionally to documents / source briefs |
| `turio_evaluations` | Anonymous ISO/IEC 25010 pilot survey responses | No PII or `user_id` stored |

---

## 4. Planned API Route Map (Backend Phase)

| Method & Route | Purpose |
| --- | --- |
| `GET /api/health` | **Live:** reports `geminiConfigured` and `databaseConfigured` (`Boolean(process.env.DATABASE_URL)`). |
| `POST /api/ingest` | **Live:** in-memory photo extraction → `SourceBrief` JSON (zero raw file retention). |
| `POST /api/generate` | **Live:** generates lesson plans, slide decks, demo scripts, and cartoon video plans. |
| `POST /api/auth/register` / `login` / `logout` | *Planned:* password hashing (`scrypt` / `argon2`) + signed `HttpOnly` session cookies using `SESSION_SECRET`. |
| `GET / POST /api/documents` | *Planned:* list/create user documents scoped to session `user_id`. |
| `GET / PATCH / DELETE /api/documents/[id]` | *Planned:* read/update/delete only documents owned by session `user_id`. |
| `GET / POST / DELETE /api/folders` | *Planned:* manage user folders. |
| `GET / POST /api/videos` | *Planned:* persist/list `turio_cartoon_videos`. |
| `POST /api/evaluations` | *Planned:* persist anonymous pilot feedback responses. |

---

## 5. Security Rules for the Backend Phase

1. **Server-only DB access:** Never import `pg` or read `DATABASE_URL` in Client Components.
2. **Parameterized SQL only:** Always bind values (`$1`, `$2`, ...) — never concatenate user input into SQL strings.
3. **Explicit ownership checks:** Every user-data query must include `WHERE user_id = $1` derived from the verified server session cookie, never from request body fields.
4. **HttpOnly, Secure, SameSite cookies:** Store session tokens in `HttpOnly` cookies (never `localStorage`).
5. **Phase 2 MP4 Storage:** When downloadable MP4 rendering via Remotion is added, store generated clips in S3-compatible private object storage (e.g., Cloudflare R2 / MinIO) and issue short-lived signed URLs rather than putting binary blobs inside PostgreSQL.

---

## 6. Local Setup (When Ready to Wire Backend)

```bash
createdb your_friendly_turio
psql "$DATABASE_URL" -f db/schema.sql
```

*(Today, the frontend stays clean and testable using browser workspace storage until you approve installing `pg` and wiring the CRUD routes.)*
