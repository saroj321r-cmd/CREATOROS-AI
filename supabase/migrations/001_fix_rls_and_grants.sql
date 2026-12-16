-- Migration: Fix `permission denied for table ideas` (and other user tables)
-- Preserves RLS and per-user isolation using the existing `user_id` column.
-- Run this in Supabase Dashboard -> SQL Editor.

-- 1. Ensure schema & table-level privileges for authenticated users
grant usage on schema public to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.ideas to authenticated;
grant select, insert, update, delete on public.generated_contents to authenticated;
grant select, insert, update, delete on public.scheduled_posts to authenticated;

-- 2. Ensure RLS remains enabled on all tables
alter table public.profiles enable row level security;
alter table public.ideas enable row level security;
alter table public.generated_contents enable row level security;
alter table public.scheduled_posts enable row level security;

-- 3. Recreate clean per-user RLS policies on `public.ideas` (using `user_id`)
drop policy if exists "Users can select own ideas" on public.ideas;
drop policy if exists "Users can insert own ideas" on public.ideas;
drop policy if exists "Users can update own ideas" on public.ideas;
drop policy if exists "Users can delete own ideas" on public.ideas;

create policy "Users can select own ideas"
  on public.ideas for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own ideas"
  on public.ideas for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own ideas"
  on public.ideas for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own ideas"
  on public.ideas for delete
  to authenticated
  using (auth.uid() = user_id);
