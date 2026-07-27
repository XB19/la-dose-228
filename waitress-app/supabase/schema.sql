-- La Dose 228 — schema Supabase
-- À exécuter dans Supabase Dashboard > SQL Editor sur un projet neuf.

create extension if not exists "pgcrypto";

-- Comptes des serveuses (remplace le PIN codé en dur côté front)
create table if not exists waitresses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  pin text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Commandes / factures, partagées en temps réel entre tous les appareils
create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  table_number text not null,
  waitress text not null,
  items jsonb not null default '[]'::jsonb,
  total integer not null default 0,
  status text not null default 'pending' check (status in ('pending', 'paid')),
  payment_method text check (payment_method in ('Espèces', 'Tmoney', 'Flooz')),
  transaction_id text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists invoices_status_idx on invoices (status);

-- Active le temps réel pour que toutes les tablettes voient les commandes en direct
alter publication supabase_realtime add table invoices;

-- RLS : app interne sans Supabase Auth (le contrôle d'accès se fait via le PIN
-- applicatif), donc on ouvre l'accès via la clé anonyme. À durcir plus tard si
-- l'app est exposée publiquement.
alter table waitresses enable row level security;
alter table invoices enable row level security;

create policy "waitresses readable by anon" on waitresses
  for select using (true);

create policy "invoices full access for anon" on invoices
  for all using (true) with check (true);

-- Compte de démarrage (reprend le PIN 1234 utilisé jusqu'ici)
insert into waitresses (name, pin) values ('Serveuse 1', '1234')
  on conflict (pin) do nothing;
