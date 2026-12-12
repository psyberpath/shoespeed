-- Shoe Speed Hangout — schema + storage setup
-- Run this in the Supabase SQL editor (or via `supabase db push`).

-- ---------------------------------------------------------------------------
-- attendees: every guest that checks in on the homepage "1. Check In" tab
-- ---------------------------------------------------------------------------
create table if not exists public.attendees (
  id              uuid primary key default gen_random_uuid(),
  full_name       text not null,
  whatsapp_number text not null,
  call_number     text not null,
  email           text not null,
  created_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- shoe_orders: one feed for both log types
--   order_type = 'BOUGHT_OFF_SHELF'  (admin "+ Log Off-Shelf Purchase")
--   order_type = 'MODIFICATION'       (public "2. Request Shoe Modification" tab)
-- ---------------------------------------------------------------------------
create table if not exists public.shoe_orders (
  id                 uuid primary key default gen_random_uuid(),
  customer_identifier text not null,
  order_type         text not null check (order_type in ('BOUGHT_OFF_SHELF', 'MODIFICATION')),
  photo_url         text,
  notes              text not null default '',
  created_at         timestamptz not null default now()
);

-- Helpful indexes for the admin dashboard queries
create index if not exists attendees_created_at_idx on public.attendees (created_at desc);
create index if not exists shoe_orders_created_at_idx on public.shoe_orders (created_at desc);
create index if not exists shoe_orders_order_type_idx on public.shoe_orders (order_type);

-- ---------------------------------------------------------------------------
-- Storage: public bucket for shoe photos.
-- All writes happen through the service-role key inside server actions, so no
-- anon policies are needed; the bucket is public for reads so photo URLs work
-- in the <img> tags of the admin dashboard.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('shoe-photos', 'shoe-photos', true)
on conflict (id) do nothing;

-- Row Level Security: enabled with no anon policies keeps the tables closed to
-- the anon key. The service-role key used by server actions bypasses RLS.
alter table public.attendees   enable row level security;
alter table public.shoe_orders enable row level security;
