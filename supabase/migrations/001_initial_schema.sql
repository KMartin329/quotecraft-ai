-- QuoteCraft Commercial Quoting Platform — Initial Schema
-- Run in your dedicated Supabase project SQL Editor or via `supabase db push`.

create table if not exists public.qc_quotes (
  id text primary key,
  studio_id text not null default 'default',
  public_token text not null unique,
  status text not null default 'draft'
    check (status in ('draft', 'sent', 'viewed', 'changes_requested', 'approved', 'invoiced')),
  quote_number text not null,
  project_title text not null,
  client_name text not null,
  currency text not null default 'USD',
  grand_total numeric(14,2) not null default 0,
  profit_margin_percent numeric(6,2) not null default 0,
  view_count integer not null default 0,
  last_viewed_at timestamptz,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists qc_quotes_studio_idx on public.qc_quotes (studio_id, updated_at desc);
create index if not exists qc_quotes_token_idx on public.qc_quotes (public_token);

create table if not exists public.qc_rate_card_items (
  id text primary key,
  studio_id text not null default 'default',
  name text not null,
  description text not null default '',
  category text not null default 'General',
  unit text not null default 'project',
  unit_price numeric(14,2) not null default 0,
  unit_cost numeric(14,2) not null default 0,
  default_optional boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists qc_rate_card_studio_idx on public.qc_rate_card_items (studio_id);

create table if not exists public.qc_brand_profiles (
  studio_id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

-- Enable RLS (API routes use SUPABASE_SERVICE_ROLE_KEY server-side and strip sensitive fields before client delivery)
alter table public.qc_quotes enable row level security;
alter table public.qc_rate_card_items enable row level security;
alter table public.qc_brand_profiles enable row level security;
