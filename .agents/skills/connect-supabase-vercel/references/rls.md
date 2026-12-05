# RLS templates

## Migration: profiles + projects
```sql
-- profiles: one row per auth user
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text check (char_length(full_name) <= 120),
  avatar_path text,
  role text not null default 'member' check (role in ('member','editor','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "profiles: read own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles: update own" on public.profiles
  for update to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);
-- users may not change their own role: restrict updatable columns
revoke update on public.profiles from authenticated;
grant update (full_name, avatar_path, updated_at) on public.profiles to authenticated;

-- auto-create profile on signup
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- owned resource
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  created_at timestamptz not null default now()
);
create index on public.projects (owner_id);
alter table public.projects enable row level security;

create policy "projects: select own" on public.projects for select to authenticated using ((select auth.uid()) = owner_id);
create policy "projects: insert own" on public.projects for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "projects: update own" on public.projects for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "projects: delete own" on public.projects for delete to authenticated using ((select auth.uid()) = owner_id);
```
Rules: wrap `auth.uid()` in `(select ...)` for performance; index policy columns; `security definer` functions set `search_path = ''`; never grant `anon` write; views use `security_invoker = true`.

## Private storage bucket
```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('uploads', 'uploads', false, 5242880, array['image/png','image/jpeg','image/webp','application/pdf']);

create policy "uploads: own folder read" on storage.objects for select to authenticated
  using (bucket_id = 'uploads' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "uploads: own folder write" on storage.objects for insert to authenticated
  with check (bucket_id = 'uploads' and (storage.foldername(name))[1] = (select auth.uid())::text);
```

## pgTAP test — supabase/tests/projects_rls.test.sql
```sql
begin;
select plan(3);
-- two users
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111','a@test.dev'),
  ('22222222-2222-2222-2222-222222222222','b@test.dev');
insert into public.projects (owner_id, title) values ('11111111-1111-1111-1111-111111111111','A project');

set local role authenticated;
set local request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222"}';
select is((select count(*) from public.projects)::int, 0, 'B cannot see A''s projects');
select throws_ok($$ insert into public.projects (owner_id, title) values ('11111111-1111-1111-1111-111111111111','x') $$,
  '42501', null, 'B cannot insert as A');

set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111"}';
select is((select count(*) from public.projects)::int, 1, 'A sees own project');
select * from finish();
rollback;
```
Check in CI: every table in `public` has RLS enabled:
```sql
select tablename from pg_tables where schemaname = 'public' and rowsecurity = false; -- must return 0 rows
```
