-- YourFriendlyTurio optional cloud sync schema (Supabase Postgres)
-- Run this in your Supabase SQL Editor when you are ready to enable multi-device cloud sync.

create table if not exists public.turio_folders (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null default '#2F7D6D',
  emoji text not null default '📚',
  created_at timestamptz not null default now()
);

create table if not exists public.turio_documents (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('lesson_plan', 'presentation', 'demo_script')),
  title text not null,
  description text not null default '',
  folder_id text not null default 'folder_default',
  tags jsonb not null default '[]'::jsonb,
  favorite boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'ready', 'archived')),
  source text not null default 'manual',
  content jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_turio_documents_user_updated
  on public.turio_documents (user_id, updated_at desc);

alter table public.turio_folders enable row level security;
alter table public.turio_documents enable row level security;

create policy "Users manage own folders"
  on public.turio_folders
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own documents"
  on public.turio_documents
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Optional evaluation survey table (ISO/IEC 25010 aligned)
create table if not exists public.turio_evaluations (
  id text primary key,
  created_at timestamptz not null default now(),
  student_level text not null,
  primary_device text not null,
  ratings jsonb not null,
  favorite_feature text not null default '',
  comments text not null default ''
);
