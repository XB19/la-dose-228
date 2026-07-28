-- La Dose 228 — migration 01 : securisation de la base
--
-- A executer UNE FOIS dans Supabase Dashboard > SQL Editor.
-- Les factures existantes sont conservees.
--
-- Ce que cette migration corrige :
--   * la table waitresses exposait les codes PIN en clair a tout visiteur ;
--   * n'importe qui pouvait lire, modifier et SUPPRIMER les factures avec la
--     seule cle publique presente dans le navigateur.
--
-- Apres migration, l'acces aux factures exige un compte Supabase Auth.

begin;

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- 1. Profils rattaches aux comptes Supabase Auth
-- ---------------------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  role text not null default 'serveuse' check (role in ('serveuse', 'patron')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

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
-- 2. Table des devis traiteur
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
-- 3. Factures : colonne de rattachement au profil + index
-- ---------------------------------------------------------------------------
alter table invoices
  add column if not exists waitress_id uuid references profiles (id);

create index if not exists invoices_created_at_idx on invoices (created_at desc);
create index if not exists invoices_waitress_id_idx on invoices (waitress_id);

-- ---------------------------------------------------------------------------
-- 4. Fermeture des acces anonymes
-- ---------------------------------------------------------------------------
alter table profiles enable row level security;
alter table invoices enable row level security;
alter table quote_requests enable row level security;

-- L'ancienne policy ouvrait tout a la cle publique : on la retire.
drop policy if exists "invoices full access for anon" on invoices;
drop policy if exists "waitresses readable by anon" on waitresses;

drop policy if exists "lire son propre profil" on profiles;
create policy "lire son propre profil" on profiles
  for select to authenticated
  using (id = auth.uid());

drop policy if exists "le patron lit tous les profils" on profiles;
create policy "le patron lit tous les profils" on profiles
  for select to authenticated
  using (public.role_actuel() = 'patron');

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

-- Aucune policy DELETE : une facture encaissee ne peut plus disparaitre.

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
-- 5. Suppression de la table des PIN en clair
-- ---------------------------------------------------------------------------
drop table if exists waitresses;

commit;

-- ---------------------------------------------------------------------------
-- ETAPE SUIVANTE, A FAIRE A LA MAIN DANS LE DASHBOARD
--
-- 1. Authentication > Users > Add user
--    - cocher « Auto Confirm User »
--    - creer un compte par personne (patron + chaque serveuse)
--
-- 2. Copier l'UUID de chaque utilisateur cree, puis executer ici :
--
--      insert into profiles (id, name, role) values
--        ('UUID-DU-PATRON',   'Patron', 'patron'),
--        ('UUID-SERVEUSE-1',  'Ama',    'serveuse');
--
-- 3. Verifier que tout est ferme : cette requete doit renvoyer 0 ligne
--    lorsqu'elle est lancee avec la cle publique depuis l'exterieur.
--
--      select count(*) from invoices;
-- ---------------------------------------------------------------------------
