-- ═══════════════════════════════════════════════════════
-- FAIRWAY FOR GOOD — Complete Database Schema
-- Run this in Supabase SQL Editor or via supabase db push
-- ═══════════════════════════════════════════════════════

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── PROFILES ────────────────────────────────────────────────────────────────
-- Extends Supabase auth.users
create table public.profiles (
  id            uuid references auth.users(id) on delete cascade primary key,
  full_name     text not null,
  email         text not null,
  role          text not null default 'user' check (role in ('user', 'admin')),
  avatar_url    text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ─── SUBSCRIPTIONS ───────────────────────────────────────────────────────────
create table public.subscriptions (
  id                    uuid primary key default uuid_generate_v4(),
  user_id               uuid references public.profiles(id) on delete cascade not null,
  stripe_customer_id    text unique,
  stripe_subscription_id text unique,
  plan                  text not null check (plan in ('monthly', 'yearly')),
  status                text not null default 'active' check (status in ('active', 'cancelled', 'lapsed', 'past_due')),
  charity_id            uuid,  -- FK added after charities table
  charity_percentage    int not null default 10 check (charity_percentage >= 10 and charity_percentage <= 50),
  current_period_start  timestamptz,
  current_period_end    timestamptz,
  cancel_at_period_end  boolean not null default false,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- ─── CHARITIES ───────────────────────────────────────────────────────────────
create table public.charities (
  id            uuid primary key default uuid_generate_v4(),
  name          text not null,
  cause         text not null,
  description   text,
  color         text not null default '#7fff6e',
  logo_url      text,
  is_featured   boolean not null default false,
  is_active     boolean not null default true,
  total_raised  numeric(10,2) not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Add FK from subscriptions to charities
alter table public.subscriptions
  add constraint subscriptions_charity_id_fkey
  foreign key (charity_id) references public.charities(id) on delete set null;

-- ─── CHARITY EVENTS ──────────────────────────────────────────────────────────
create table public.charity_events (
  id            uuid primary key default uuid_generate_v4(),
  charity_id    uuid references public.charities(id) on delete cascade not null,
  title         text not null,
  event_date    date not null,
  description   text,
  created_at    timestamptz not null default now()
);

-- ─── SCORES ──────────────────────────────────────────────────────────────────
create table public.scores (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references public.profiles(id) on delete cascade not null,
  score       int not null check (score >= 1 and score <= 45),
  played_date date not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, played_date)
);

-- ─── DRAWS ───────────────────────────────────────────────────────────────────
create table public.draws (
  id                uuid primary key default uuid_generate_v4(),
  month_label       text not null unique,              -- e.g. "April 2026"
  draw_date         date not null,
  drawn_numbers     int[] not null default '{}',       -- 5 numbers
  mode              text not null default 'random' check (mode in ('random', 'weighted_most', 'weighted_least')),
  status            text not null default 'pending' check (status in ('pending', 'simulated', 'published')),
  prize_pool        numeric(10,2) not null default 0,
  jackpot_amount    numeric(10,2) not null default 0,
  jackpot_rollover  boolean not null default false,
  five_match_pool   numeric(10,2) not null default 0,
  four_match_pool   numeric(10,2) not null default 0,
  three_match_pool  numeric(10,2) not null default 0,
  published_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- ─── DRAW ENTRIES (snapshot of user scores at draw time) ─────────────────────
create table public.draw_entries (
  id            uuid primary key default uuid_generate_v4(),
  draw_id       uuid references public.draws(id) on delete cascade not null,
  user_id       uuid references public.profiles(id) on delete cascade not null,
  score_values  int[] not null,
  match_count   int not null default 0,
  created_at    timestamptz not null default now(),
  unique (draw_id, user_id)
);

-- ─── WINNERS ─────────────────────────────────────────────────────────────────
create table public.winners (
  id              uuid primary key default uuid_generate_v4(),
  draw_id         uuid references public.draws(id) on delete cascade not null,
  user_id         uuid references public.profiles(id) on delete cascade not null,
  match_type      text not null check (match_type in ('3_match', '4_match', '5_match')),
  prize_amount    numeric(10,2) not null,
  status          text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'paid')),
  proof_url       text,
  proof_submitted_at timestamptz,
  admin_notes     text,
  paid_at         timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ─── DONATIONS (one-time, independent of subscription) ───────────────────────
create table public.donations (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid references public.profiles(id) on delete set null,
  charity_id    uuid references public.charities(id) on delete set null not null,
  amount        numeric(10,2) not null check (amount > 0),
  stripe_payment_intent_id text unique,
  status        text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  created_at    timestamptz not null default now()
);

-- ─── CHARITY CONTRIBUTIONS (monthly log) ─────────────────────────────────────
create table public.charity_contributions (
  id              uuid primary key default uuid_generate_v4(),
  subscription_id uuid references public.subscriptions(id) on delete set null,
  user_id         uuid references public.profiles(id) on delete set null,
  charity_id      uuid references public.charities(id) on delete set null not null,
  amount          numeric(10,2) not null,
  period_month    text not null,   -- e.g. "2026-04"
  created_at      timestamptz not null default now()
);

-- ═══════════════════════════════════════════════════════
-- SEED DATA — Partner Charities
-- ═══════════════════════════════════════════════════════

insert into public.charities (name, cause, description, color, is_featured, total_raised) values
  ('Macmillan Cancer Support', 'Cancer Care', 'Supporting people living with cancer across the UK.', '#00B5AD', true, 12400),
  ('Mind UK', 'Mental Health', 'Better mental health for all. No one has to face it alone.', '#8B5CF6', true, 9870),
  ('Age UK', 'Elderly Care', 'Helping older people love later life.', '#F59E0B', false, 7210),
  ('British Heart Foundation', 'Heart Disease', 'Funding research into heart and circulatory diseases.', '#EF4444', true, 15600),
  ('Shelter', 'Homelessness', 'Fighting for home. Fighting against homelessness.', '#3B82F6', false, 5300),
  ('WWF UK', 'Environment', 'Together possible. Protecting our world''s wildlife.', '#22C55E', false, 8100);

-- ═══════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ═══════════════════════════════════════════════════════

alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.charities enable row level security;
alter table public.charity_events enable row level security;
alter table public.scores enable row level security;
alter table public.draws enable row level security;
alter table public.draw_entries enable row level security;
alter table public.winners enable row level security;
alter table public.donations enable row level security;
alter table public.charity_contributions enable row level security;

-- ── profiles ──
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "Admins can view all profiles"
  on public.profiles for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );
create policy "Admins can update all profiles"
  on public.profiles for update using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ── subscriptions ──
create policy "Users can view own subscription"
  on public.subscriptions for select using (auth.uid() = user_id);
create policy "Admins can view all subscriptions"
  on public.subscriptions for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );
create policy "Service role can manage subscriptions"
  on public.subscriptions for all using (true);

-- ── charities ──
create policy "Anyone can view active charities"
  on public.charities for select using (is_active = true);
create policy "Admins can manage charities"
  on public.charities for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ── charity events ──
create policy "Anyone can view charity events"
  on public.charity_events for select using (true);
create policy "Admins can manage charity events"
  on public.charity_events for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ── scores ──
create policy "Users can manage own scores"
  on public.scores for all using (auth.uid() = user_id);
create policy "Admins can manage all scores"
  on public.scores for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ── draws ──
create policy "Anyone can view published draws"
  on public.draws for select using (status = 'published');
create policy "Admins can manage draws"
  on public.draws for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ── draw_entries ──
create policy "Users can view own draw entries"
  on public.draw_entries for select using (auth.uid() = user_id);
create policy "Admins can view all draw entries"
  on public.draw_entries for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ── winners ──
create policy "Users can view own winnings"
  on public.winners for select using (auth.uid() = user_id);
create policy "Users can upload proof"
  on public.winners for update using (auth.uid() = user_id);
create policy "Admins can manage winners"
  on public.winners for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ── donations ──
create policy "Users can view own donations"
  on public.donations for select using (auth.uid() = user_id);
create policy "Admins can view all donations"
  on public.donations for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ── charity_contributions ──
create policy "Users can view own contributions"
  on public.charity_contributions for select using (auth.uid() = user_id);
create policy "Admins can view all contributions"
  on public.charity_contributions for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ═══════════════════════════════════════════════════════
-- FUNCTIONS & TRIGGERS
-- ═══════════════════════════════════════════════════════

-- Auto-create profile when user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'New User'),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'user')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Auto-update updated_at timestamps
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at before update on public.profiles
  for each row execute procedure public.set_updated_at();
create trigger set_updated_at before update on public.subscriptions
  for each row execute procedure public.set_updated_at();
create trigger set_updated_at before update on public.scores
  for each row execute procedure public.set_updated_at();
create trigger set_updated_at before update on public.draws
  for each row execute procedure public.set_updated_at();
create trigger set_updated_at before update on public.winners
  for each row execute procedure public.set_updated_at();
create trigger set_updated_at before update on public.charities
  for each row execute procedure public.set_updated_at();

-- Enforce max 5 scores per user (rolling)
create or replace function public.enforce_score_limit()
returns trigger language plpgsql as $$
declare
  oldest_id uuid;
  score_count int;
begin
  select count(*) into score_count from public.scores where user_id = new.user_id;
  if score_count >= 5 then
    select id into oldest_id
    from public.scores
    where user_id = new.user_id
    order by played_date asc
    limit 1;
    delete from public.scores where id = oldest_id;
  end if;
  return new;
end;
$$;

create trigger enforce_score_limit
  before insert on public.scores
  for each row execute procedure public.enforce_score_limit();

-- Update charity total_raised when contribution is made
create or replace function public.update_charity_total()
returns trigger language plpgsql as $$
begin
  update public.charities
  set total_raised = total_raised + new.amount
  where id = new.charity_id;
  return new;
end;
$$;

create trigger update_charity_total
  after insert on public.charity_contributions
  for each row execute procedure public.update_charity_total();

-- ═══════════════════════════════════════════════════════
-- INDEXES for performance
-- ═══════════════════════════════════════════════════════

create index idx_scores_user_id on public.scores(user_id);
create index idx_scores_played_date on public.scores(played_date);
create index idx_subscriptions_user_id on public.subscriptions(user_id);
create index idx_subscriptions_stripe_id on public.subscriptions(stripe_subscription_id);
create index idx_winners_draw_id on public.winners(draw_id);
create index idx_winners_user_id on public.winners(user_id);
create index idx_draw_entries_draw_id on public.draw_entries(draw_id);
create index idx_contributions_charity_id on public.charity_contributions(charity_id);
