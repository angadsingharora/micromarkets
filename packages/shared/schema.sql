-- MicroMarkets minimal Supabase Postgres schema
-- 24-hour binary decisions (markets), one forecast per user per market,
-- and non-monetary forecast credits on profiles.

-- UUID generation (Supabase typically has this available)
create extension if not exists "pgcrypto" with schema public;

-- Users / profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  -- Forecast credits used inside the app (non-monetary points)
  forecast_credits integer not null default 5,
  created_at timestamptz not null default timezone('utc', now())
);

comment on column public.profiles.forecast_credits is
  'Non-monetary forecast credits. Start at 5; +1 per forecast; -5 per new decision.';

-- Decisions / markets
create table if not exists public.markets (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles (id) on delete cascade,
  question text not null,
  created_at timestamptz not null default timezone('utc', now()),

  -- Enforce fixed 24-hour markets at the data-model level:
  -- expires_at is always created_at + 24 hours.
  expires_at timestamptz
    generated always as (created_at + interval '24 hours')
    stored,

  constraint markets_expires_after_created check (expires_at > created_at)
);

comment on column public.markets.expires_at is
  'Each decision expires exactly 24 hours after creation.';

-- Forecasts
create table if not exists public.forecasts (
  id uuid primary key default gen_random_uuid(),
  market_id uuid not null references public.markets (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- Probability from 0 to 100 inclusive
  probability smallint not null check (probability >= 0 and probability <= 100),
  created_at timestamptz not null default timezone('utc', now()),

  -- Prevent duplicate forecasts per user per market.
  constraint unique_forecast_per_user_per_market unique (market_id, user_id)
);

comment on table public.forecasts is
  'A user''s probability forecast (0–100) on a single binary decision. At most one per user per decision.';

-- Minimal indexes
create index if not exists idx_markets_creator_id on public.markets (creator_id);
create index if not exists idx_forecasts_market_id on public.forecasts (market_id);
create index if not exists idx_forecasts_user_id on public.forecasts (user_id);


