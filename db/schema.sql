-- YourFriendlyTurio — Direct PostgreSQL Schema (PostgreSQL 15+)
-- Plain SQL schema for standard managed or self-hosted PostgreSQL.
-- No Supabase-specific extensions, auth.users references, or RLS wrappers.
-- Authorization and ownership checks are enforced in Next.js server API routes.

create extension if not exists pgcrypto;

-- Shared updated_at trigger helper
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- 1. Users (accounts & password hashes managed by backend API)
create table if not exists turio_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  display_name text not null default 'Future Educator',
  school_or_program text not null default 'BSED / BEED',
  password_hash text not null,
  role text not null default 'student' check (role in ('student', 'educator', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_turio_users_updated_at
  before update on turio_users
  for each row execute function set_updated_at();

-- 2. Per-user workspace preferences
create table if not exists turio_settings (
  user_id uuid primary key references turio_users(id) on delete cascade,
  default_language text not null default 'English'
    check (default_language in ('English', 'Filipino', 'Bilingual')),
  preferred_template text not null default '4as'
    check (preferred_template in ('4as', 'dlp', 'dll', '5es', 'ubd', 'obe', 'modular')),
  streak_days integer not null default 0,
  last_active_date date not null default current_date,
  updated_at timestamptz not null default now()
);

create trigger trg_turio_settings_updated_at
  before update on turio_settings
  for each row execute function set_updated_at();

-- 3. Folders for organizing teaching materials
create table if not exists turio_folders (
  id text primary key,
  user_id uuid not null references turio_users(id) on delete cascade,
  name text not null,
  color text not null default '#1E4D3B',
  emoji text not null default 'Folder',
  created_at timestamptz not null default now()
);

create index if not exists idx_turio_folders_user
  on turio_folders (user_id, created_at asc);

-- 4. Workspace documents (lesson plans, slide decks, demo scripts)
create table if not exists turio_documents (
  id text primary key,
  user_id uuid not null references turio_users(id) on delete cascade,
  folder_id text references turio_folders(id) on delete set null,
  type text not null check (type in ('lesson_plan', 'presentation', 'demo_script')),
  title text not null,
  description text not null default '',
  tags jsonb not null default '[]'::jsonb,
  favorite boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'ready', 'archived')),
  source text not null default 'manual' check (source in ('gemini', 'template', 'manual')),
  content jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_turio_documents_user_updated
  on turio_documents (user_id, updated_at desc);

create index if not exists idx_turio_documents_user_type
  on turio_documents (user_id, type);

create trigger trg_turio_documents_updated_at
  before update on turio_documents
  for each row execute function set_updated_at();

-- 5. Extracted source briefs (raw uploaded photos are never stored in DB)
create table if not exists turio_source_briefs (
  id text primary key,
  user_id uuid not null references turio_users(id) on delete cascade,
  file_names jsonb not null default '[]'::jsonb,
  detected_title text not null,
  detected_subject text not null default '',
  suggested_grade_level text not null default '',
  language text not null default 'English'
    check (language in ('English', 'Filipino', 'Bilingual')),
  summary text not null default '',
  key_concepts jsonb not null default '[]'::jsonb,
  selectable_examples jsonb not null default '[]'::jsonb,
  warnings jsonb not null default '[]'::jsonb,
  source text not null default 'template' check (source in ('gemini', 'template')),
  created_at timestamptz not null default now()
);

create index if not exists idx_turio_source_briefs_user_created
  on turio_source_briefs (user_id, created_at desc);

-- 6. Cartoon video storyboards & scenes
create table if not exists turio_cartoon_videos (
  id text primary key,
  user_id uuid not null references turio_users(id) on delete cascade,
  linked_document_id text references turio_documents(id) on delete set null,
  source_brief_id text references turio_source_briefs(id) on delete set null,
  video_kind text not null check (video_kind in ('overall_demo', 'example_clip')),
  audience text not null check (audience in ('Elementary', 'High School')),
  aspect_ratio text not null default '16:9' check (aspect_ratio in ('9:16', '16:9')),
  title text not null,
  topic text not null,
  scenes jsonb not null default '[]'::jsonb,
  total_seconds integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_turio_cartoon_videos_user_created
  on turio_cartoon_videos (user_id, created_at desc);

-- 7. Pilot evaluation survey responses (ISO/IEC 25010 aligned, anonymous)
create table if not exists turio_evaluations (
  id text primary key,
  student_level text not null,
  primary_device text not null,
  ratings jsonb not null,
  favorite_feature text not null default '',
  comments text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_turio_evaluations_created
  on turio_evaluations (created_at desc);
