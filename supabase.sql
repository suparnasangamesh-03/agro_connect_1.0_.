-- AgriConnect AI — shared marketplace tables for cross-device bid sync.
--
-- HOW TO USE
--   1. Create a free project at supabase.com.
--   2. Open SQL Editor → New query, paste this whole file, press Run.
--   3. Copy Project URL and the "anon public" key from Project Settings → API
--      into js/config.js (SUPABASE_URL and SUPABASE_ANON_KEY).
--
-- NOTE: this is demo-level access — the policies below let anyone holding the
-- public anon key read and write these two tables, exactly like the demo
-- accounts in the site. Do not put personal or real payment data in them.

create table if not exists public.listings (
  id          text primary key,
  crop        text not null default '',
  qty         numeric not null default 0,
  min_price   numeric not null default 0,
  district    text default '',
  photo       text default '',
  farmer_id   text default '',
  farmer_name text default '',
  created     timestamptz not null default now()
);

create table if not exists public.bids (
  id         text primary key,
  listing_id text references public.listings(id) on delete cascade,
  buyer_id   text default '',
  buyer_name text default '',
  amount     numeric not null default 0,
  qty        numeric not null default 0,
  status     text not null default 'pending',
  created    timestamptz not null default now()
);

create index if not exists bids_listing_idx on public.bids (listing_id);

alter table public.listings enable row level security;
alter table public.bids enable row level security;

drop policy if exists "demo read listings" on public.listings;
drop policy if exists "demo insert listings" on public.listings;
drop policy if exists "demo update listings" on public.listings;
drop policy if exists "demo read bids" on public.bids;
drop policy if exists "demo insert bids" on public.bids;
drop policy if exists "demo update bids" on public.bids;

create policy "demo read listings" on public.listings for select using (true);
create policy "demo insert listings" on public.listings for insert with check (true);
create policy "demo update listings" on public.listings for update using (true) with check (true);

create policy "demo read bids" on public.bids for select using (true);
create policy "demo insert bids" on public.bids for insert with check (true);
create policy "demo update bids" on public.bids for update using (true) with check (true);

-- Live updates: lets the farmer's bid list refresh by itself when a buyer on
-- another device places or changes a bid. Safe to run more than once.
do $$
begin
  begin
    alter publication supabase_realtime add table public.listings;
  exception
    when duplicate_object then null;
    when undefined_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.bids;
  exception
    when duplicate_object then null;
    when undefined_object then null;
  end;
end $$;
