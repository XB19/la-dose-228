-- La Dose 228 — migration 02 : devis traiteur
--
-- A executer UNE FOIS dans Supabase Dashboard > SQL Editor,
-- apres migration-01-securite.sql.

begin;

-- ---------------------------------------------------------------------------
-- Devis rediges par le service ou la gerante.
--
-- Les lignes sont stockees en jsonb : un devis est un document fige, on ne
-- requete pas ses lignes individuellement, et les prix ne doivent pas bouger
-- si la carte change plus tard.
-- ---------------------------------------------------------------------------
create table if not exists quotes (
  id uuid primary key default gen_random_uuid(),
  -- numero lisible, du type DV-2026-0007
  reference text not null unique,
  client_name text not null,
  client_phone text not null,
  event_type text,
  event_date date,
  guests integer check (guests is null or guests between 1 and 10000),
  items jsonb not null default '[]'::jsonb,
  total integer not null default 0 check (total >= 0),
  notes text,
  status text not null default 'brouillon'
    check (status in ('brouillon', 'envoye', 'accepte', 'refuse')),
  -- validite commerciale du devis
  valid_until date,
  created_by uuid references profiles (id),
  created_by_name text,
  -- demande du site a l'origine du devis, quand il y en a une
  request_id uuid references quote_requests (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists quotes_created_at_idx on quotes (created_at desc);
create index if not exists quotes_status_idx on quotes (status);

-- ---------------------------------------------------------------------------
-- Numerotation : DV-<annee>-<compteur remis a zero chaque annee>
-- ---------------------------------------------------------------------------
create sequence if not exists quotes_numero_seq;

create or replace function public.prochaine_reference_devis()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  annee text := to_char(now(), 'YYYY');
  dernier int;
begin
  select coalesce(
           max((regexp_replace(reference, '^DV-\d{4}-', ''))::int), 0)
    into dernier
    from quotes
   where reference like 'DV-' || annee || '-%';

  return 'DV-' || annee || '-' || lpad((dernier + 1)::text, 4, '0');
end $$;

revoke all on function public.prochaine_reference_devis() from public;
grant execute on function public.prochaine_reference_devis() to authenticated;

-- horodatage de modification
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists quotes_touch on quotes;
create trigger quotes_touch before update on quotes
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Acces : reserve aux comptes authentifies. Rien de public : un devis porte
-- le nom et le telephone d'un client.
-- Aucune policy DELETE : un devis envoye ne disparait pas, il passe en refuse.
-- ---------------------------------------------------------------------------
alter table quotes enable row level security;

drop policy if exists "lire les devis" on quotes;
create policy "lire les devis" on quotes
  for select to authenticated
  using (public.role_actuel() in ('serveuse', 'patron'));

drop policy if exists "creer un devis" on quotes;
create policy "creer un devis" on quotes
  for insert to authenticated
  with check (public.role_actuel() in ('serveuse', 'patron'));

drop policy if exists "modifier un devis" on quotes;
create policy "modifier un devis" on quotes
  for update to authenticated
  using (public.role_actuel() in ('serveuse', 'patron'))
  with check (public.role_actuel() in ('serveuse', 'patron'));

-- Les demandes venues du site deviennent lisibles par le service, qui doit
-- pouvoir les transformer en devis ; jusqu'ici seule la gerante les voyait.
drop policy if exists "lire les demandes de devis" on quote_requests;
create policy "lire les demandes de devis" on quote_requests
  for select to authenticated
  using (public.role_actuel() in ('serveuse', 'patron'));

drop policy if exists "traiter les demandes de devis" on quote_requests;
create policy "traiter les demandes de devis" on quote_requests
  for update to authenticated
  using (public.role_actuel() in ('serveuse', 'patron'))
  with check (public.role_actuel() in ('serveuse', 'patron'));

commit;
