-- Optional Supabase schema for INCURSION — DOOMSDAY production deployments
-- Run this in Supabase SQL Editor if using Supabase instead of the built-in Node/Express API.

create table if not exists public.incursion_config (
  id text primary key default 'primary',
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.incursion_registrations (
  id uuid primary key default gen_random_uuid(),
  confirmation_code text not null unique,
  created_at timestamptz not null default now(),
  registration_type text not null check (registration_type in ('individual', 'team')),
  team_name text not null,
  track_id text not null,
  lead_name text not null,
  lead_email text not null,
  lead_phone text,
  institution text,
  experience_level text not null default 'Intermediate',
  city_or_timezone text,
  github_or_portfolio text,
  project_concept text,
  looking_for_teammates boolean not null default false,
  members jsonb not null default '[]'::jsonb,
  status text not null default 'Confirmed' check (status in ('Confirmed', 'Pending Review', 'Waitlisted'))
);

create table if not exists public.incursion_contacts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null
);

alter table public.incursion_config enable row level security;
alter table public.incursion_registrations enable row level security;
alter table public.incursion_contacts enable row level security;

create policy "Public read config" on public.incursion_config for select using (true);
create policy "Public insert registration" on public.incursion_registrations for insert with check (true);
create policy "Public insert contact" on public.incursion_contacts for insert with check (true);
