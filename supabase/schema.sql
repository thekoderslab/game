create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  username text unique not null check (username in ('hamza', 'rabia')),
  name text not null check (name in ('Hamza', 'Rabia')),
  password_set boolean not null default false
);

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  created_by uuid references public.profiles(id) on delete cascade not null,
  assigned_to uuid references public.profiles(id),
  title text not null,
  description text,
  image_url text,
  timer_seconds int not null check (timer_seconds between 10 and 86400),
  status text not null default 'active' check (status in ('active', 'archived')),
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.cards enable row level security;

create policy "Partners can read profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Partners can update own profile"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "Partners can read all cards"
  on public.cards for select
  to authenticated
  using (true);

create policy "Creators can insert own cards"
  on public.cards for insert
  to authenticated
  with check (created_by = auth.uid());

create policy "Creators can manage own cards"
  on public.cards for update
  to authenticated
  using (created_by = auth.uid())
  with check (created_by = auth.uid());

create policy "Assigned partner can complete active cards"
  on public.cards for update
  to authenticated
  using (status = 'active' and (assigned_to = auth.uid() or assigned_to is null))
  with check (status = 'archived');

create policy "Creators can delete own cards"
  on public.cards for delete
  to authenticated
  using (created_by = auth.uid());

insert into storage.buckets (id, name, public)
values ('card-images', 'card-images', true)
on conflict (id) do update set public = true;

create policy "Partners can upload card images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'card-images');

create policy "Anyone can view card images"
  on storage.objects for select
  to public
  using (bucket_id = 'card-images');

create policy "Partners can delete their own card images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'card-images' and owner = auth.uid());

-- Seed Supabase Auth users first, then replace these ids/emails.
-- insert into public.profiles (id, email, username, name, password_set) values
--   ('00000000-0000-0000-0000-000000000001', 'hamza@example.com', 'hamza', 'Hamza', false),
--   ('00000000-0000-0000-0000-000000000002', 'rabia@example.com', 'rabia', 'Rabia', false);
