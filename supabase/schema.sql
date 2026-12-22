-- =============================================================================
-- AgriPredict AI — Supabase Database Schema
-- Run this SQL in your Supabase Project → SQL Editor
-- =============================================================================

-- Enable UUID extension if not already enabled
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. PROFILES TABLE (extends auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text not null default '',
  phone text default '',
  farm_name text default '',
  location text default '',
  farm_size numeric(10, 2) default 5,
  farm_size_unit text default 'hectares' check (farm_size_unit in ('hectares', 'acres')),
  primary_soil_type text default 'Loamy',
  primary_crops text[] default array['Rice', 'Wheat'],
  preferred_units text default 'metric' check (preferred_units in ('metric', 'imperial')),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Automatically create a profile row when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, farm_name, location)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'farm_name', ''),
    coalesce(new.raw_user_meta_data ->> 'location', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 2. PREDICTIONS TABLE (yield, crop rec, fertilizer rec, weather snapshots)
-- -----------------------------------------------------------------------------
create table if not exists public.predictions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  type text not null check (type in ('yield', 'crop_recommendation', 'fertilizer', 'weather')),
  title text not null,
  summary text not null,
  crop_name text,
  primary_metric text,
  inputs jsonb not null default '{}'::jsonb,
  result jsonb not null default '{}'::jsonb,
  source_mode text not null default 'demo' check (source_mode in ('demo', 'live_ml', 'live_weather')),
  created_at timestamptz default now() not null
);

create index if not exists predictions_user_created_idx
  on public.predictions (user_id, created_at desc);

create index if not exists predictions_user_type_idx
  on public.predictions (user_id, type);

alter table public.predictions enable row level security;

create policy "Users can view their own predictions"
  on public.predictions for select
  using (auth.uid() = user_id);

create policy "Users can create their own predictions"
  on public.predictions for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own predictions"
  on public.predictions for delete
  using (auth.uid() = user_id);
