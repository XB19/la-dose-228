-- La Dose 228 — schema Supabase (etat cible)
-- A executer dans Supabase Dashboard > SQL Editor sur un projet NEUF.
-- Pour un projet existant, utiliser migration-01-securite.sql a la place.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Profils : un par compte Supabase Auth.
-- L'identite et le mot de passe vivent dans auth.users (gere par Supabase) ;
-- cette table ne porte que le nom affiche et le role.
-- Aucun code PIN n'est stocke : un PIN lisible cote navigateur serait
-- dechiffrable par n'importe quel visiteur.
-- ---------------------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  role text not null default 'serveuse' check (role in ('serveuse', 'patron')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Role du compte connecte. SECURITY DEFINER pour pouvoir etre appele depuis
-- les policies sans provoquer de recursion sur profiles.
create or replace function public.role_actuel()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from profiles where id = auth.uid() and active
$$;

revoke all on function public.role_actuel() from public;
grant execute on function public.role_actuel() to authenticated;

-- ---------------------------------------------------------------------------
-- Factures, partagees en temps reel entre tous les appareils
-- ---------------------------------------------------------------------------
create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  table_number text not null,
  waitress text not null,
  waitress_id uuid references profiles (id),
  items jsonb not null default '[]'::jsonb,
  total integer not null default 0 check (total >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid')),
  payment_method text check (payment_method in ('Espèces', 'Tmoney', 'Flooz')),
  transaction_id text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists invoices_status_idx on invoices (status);
create index if not exists invoices_created_at_idx on invoices (created_at desc);
create index if not exists invoices_waitress_id_idx on invoices (waitress_id);

-- ---------------------------------------------------------------------------
-- Demandes de devis traiteur envoyees depuis le site vitrine.
-- Ecriture ouverte au public (formulaire anonyme), lecture reservee au patron.
-- ---------------------------------------------------------------------------
create table if not exists quote_requests (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  guests integer check (guests is null or guests between 1 and 10000),
  event_date date,
  phone text not null,
  dishes text,
  status text not null default 'nouveau' check (status in ('nouveau', 'traite')),
  created_at timestamptz not null default now()
);

create index if not exists quote_requests_created_at_idx
  on quote_requests (created_at desc);

-- ---------------------------------------------------------------------------
-- Temps reel
-- ---------------------------------------------------------------------------
do $$
begin
  alter publication supabase_realtime add table invoices;
exception
  when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------------------
-- Securite au niveau des lignes
--
-- Principe : la cle publique du navigateur ne donne AUCUN acces aux factures.
-- Il faut un compte authentifie. Aucune policy DELETE n'est definie, donc
-- personne ne peut supprimer une facture, meme le patron.
-- ---------------------------------------------------------------------------
alter table profiles enable row level security;
alter table invoices enable row level security;
alter table quote_requests enable row level security;

-- Profils : chacun lit le sien ; le patron lit tout le monde.
drop policy if exists "lire son propre profil" on profiles;
create policy "lire son propre profil" on profiles
  for select to authenticated
  using (id = auth.uid());

drop policy if exists "le patron lit tous les profils" on profiles;
create policy "le patron lit tous les profils" on profiles
  for select to authenticated
  using (public.role_actuel() = 'patron');

-- Factures : reservees aux comptes authentifies et actifs.
-- Toutes les serveuses voient toutes les tables : au service, n'importe
-- laquelle peut etre amenee a encaisser la table d'une autre.
drop policy if exists "lire les factures" on invoices;
create policy "lire les factures" on invoices
  for select to authenticated
  using (public.role_actuel() in ('serveuse', 'patron'));

drop policy if exists "creer une facture" on invoices;
create policy "creer une facture" on invoices
  for insert to authenticated
  with check (public.role_actuel() in ('serveuse', 'patron'));

drop policy if exists "modifier une facture" on invoices;
create policy "modifier une facture" on invoices
  for update to authenticated
  using (public.role_actuel() in ('serveuse', 'patron'))
  with check (public.role_actuel() in ('serveuse', 'patron'));

-- Devis : le formulaire public peut deposer une demande, mais personne
-- d'anonyme ne peut la relire. Seul le patron consulte.
drop policy if exists "deposer une demande de devis" on quote_requests;
create policy "deposer une demande de devis" on quote_requests
  for insert to anon, authenticated
  with check (true);

drop policy if exists "le patron lit les devis" on quote_requests;
create policy "le patron lit les devis" on quote_requests
  for select to authenticated
  using (public.role_actuel() = 'patron');

drop policy if exists "le patron traite les devis" on quote_requests;
create policy "le patron traite les devis" on quote_requests
  for update to authenticated
  using (public.role_actuel() = 'patron')
  with check (public.role_actuel() = 'patron');

-- ---------------------------------------------------------------------------
-- Creation des comptes
--
-- Les comptes se creent dans Authentication > Users > Add user (avec
-- « Auto Confirm User » coche), puis on insere le profil correspondant :
--
--   insert into profiles (id, name, role) values
--     ('<uuid affiche dans la liste des users>', 'Patron', 'patron');
--   insert into profiles (id, name, role) values
--     ('<uuid>', 'Ama', 'serveuse');
-- ---------------------------------------------------------------------------
