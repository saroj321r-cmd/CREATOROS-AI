-- CreatorOS AI — Supabase PostgreSQL Schema & Row-Level Security
-- Run this entire script in your Supabase Dashboard -> SQL Editor.

-- 1. Profiles table (mirrors auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Automatically create a profile row on user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Ideas table (Idea Vault)
create table if not exists public.ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text default '',
  platform text not null default 'Instagram',
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.ideas enable row level security;

drop policy if exists "Users can select own ideas" on public.ideas;
create policy "Users can select own ideas"
  on public.ideas for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own ideas" on public.ideas;
create policy "Users can insert own ideas"
  on public.ideas for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own ideas" on public.ideas;
create policy "Users can update own ideas"
  on public.ideas for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own ideas" on public.ideas;
create policy "Users can delete own ideas"
  on public.ideas for delete
  to authenticated
  using (auth.uid() = user_id);

-- 3. Generated Contents table (Scripts, Repurposed Posts, Captions & History)
create table if not exists public.generated_contents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('script', 'repurpose', 'caption')),
  topic text not null,
  platform text not null default 'Instagram',
  tone text default 'Engaging',
  audience text default 'Creators',
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.generated_contents enable row level security;

create policy "Users can select own generated contents"
  on public.generated_contents for select
  using (auth.uid() = user_id);

create policy "Users can insert own generated contents"
  on public.generated_contents for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own generated contents"
  on public.generated_contents for delete
  using (auth.uid() = user_id);

-- 4. Scheduled Posts table (Content Calendar)
create table if not exists public.scheduled_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  platform text not null default 'Instagram',
  format text not null default 'Reel',
  scheduled_for timestamptz not null,
  status text not null default 'Draft' check (status in ('Draft', 'Scheduled', 'Published')),
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.scheduled_posts enable row level security;

create policy "Users can select own scheduled posts"
  on public.scheduled_posts for select
  using (auth.uid() = user_id);

create policy "Users can insert own scheduled posts"
  on public.scheduled_posts for insert
  with check (auth.uid() = user_id);

create policy "Users can update own scheduled posts"
  on public.scheduled_posts for update
  using (auth.uid() = user_id);

create policy "Users can delete own scheduled posts"
  on public.scheduled_posts for delete
  using (auth.uid() = user_id);

-- Helpful indexes for per-user queries
create index if not exists idx_ideas_user_created on public.ideas (user_id, created_at desc);
create index if not exists idx_generated_user_created on public.generated_contents (user_id, created_at desc);
create index if not exists idx_scheduled_user_date on public.scheduled_posts (user_id, scheduled_for asc);

-- Ensure authenticated role has table-level privileges (RLS still enforces per-user isolation)
grant usage on schema public to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.ideas to authenticated;
grant select, insert, update, delete on public.generated_contents to authenticated;
grant select, insert, update, delete on public.scheduled_posts to authenticated;
