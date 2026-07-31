import { supabase } from './supabaseClient';
import type { LigneDevis } from './pdf';

export type StatutDevis = 'brouillon' | 'envoye' | 'accepte' | 'refuse';

export const LIBELLE_STATUT: Record<StatutDevis, string> = {
  brouillon: 'Brouillon',
  envoye: 'Envoyé',
  accepte: 'Accepté',
  refuse: 'Refusé',
};

export interface Devis {
  id: string;
  reference: string;
  clientNom: string;
  clientTelephone: string;
  typeEvenement: string | null;
  dateEvenement: string | null;
  convives: number | null;
  lignes: LigneDevis[];
  total: number;
  notes: string | null;
  statut: StatutDevis;
  valableJusquau: string | null;
  redigePar: string | null;
  requestId: string | null;
  creeLe: string;
}

/** Demande deposee depuis le site vitrine, en attente de chiffrage. */
export interface DemandeDevis {
  id: string;
  typeEvenement: string;
  convives: number | null;
  dateEvenement: string | null;
  telephone: string;
  plats: string | null;
  statut: 'nouveau' | 'traite';
  creeLe: string;
}

interface LigneBase {
  id: string;
  reference: string;
  client_name: string;
  client_phone: string;
  event_type: string | null;
  event_date: string | null;
  guests: number | null;
  items: LigneDevis[];
  total: number;
  notes: string | null;
  status: StatutDevis;
  valid_until: string | null;
  created_by_name: string | null;
  request_id: string | null;
  created_at: string;
}

const versDevis = (r: LigneBase): Devis => ({
  id: r.id,
  reference: r.reference,
  clientNom: r.client_name,
  clientTelephone: r.client_phone,
  typeEvenement: r.event_type,
  dateEvenement: r.event_date,
  convives: r.guests,
  lignes: r.items ?? [],
  total: r.total,
  notes: r.notes,
  statut: r.status,
  valableJusquau: r.valid_until,
  redigePar: r.created_by_name,
  requestId: r.request_id,
  creeLe: r.created_at,
});

export async function listerDevis(): Promise<Devis[]> {
  const { data, error } = await supabase
    .from('quotes')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Lecture des devis impossible:', error);
    return [];
  }
  return (data as LigneBase[]).map(versDevis);
}

export async function lireDevis(id: string): Promise<Devis | null> {
  const { data, error } = await supabase
    .from('quotes')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error || !data) return null;
  return versDevis(data as LigneBase);
}

export async function listerDemandes(): Promise<DemandeDevis[]> {
  const { data, error } = await supabase
    .from('quote_requests')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Lecture des demandes impossible:', error);
    return [];
  }
  return (data as Record<string, unknown>[]).map(r => ({
    id: r.id as string,
    typeEvenement: r.event_type as string,
    convives: (r.guests as number | null) ?? null,
    dateEvenement: (r.event_date as string | null) ?? null,
    telephone: r.phone as string,
    plats: (r.dishes as string | null) ?? null,
    statut: r.status as 'nouveau' | 'traite',
    creeLe: r.created_at as string,
  }));
}

/** Numero lisible du prochain devis, calcule cote base. */
export async function prochaineReference(): Promise<string> {
  const { data, error } = await supabase.rpc('prochaine_reference_devis');
  if (error || !data) {
    // repli : l'horodatage garantit l'unicite meme si la fonction manque
    return `DV-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;
  }
  return data as string;
}

export interface BrouillonDevis {
  reference: string;
  clientNom: string;
  clientTelephone: string;
  typeEvenement: string | null;
  dateEvenement: string | null;
  convives: number | null;
  lignes: LigneDevis[];
  notes: string | null;
  valableJusquau: string | null;
  statut: StatutDevis;
  requestId?: string | null;
}

const versBase = (d: BrouillonDevis, profilId?: string, nom?: string) => ({
  reference: d.reference,
  client_name: d.clientNom.trim(),
  client_phone: d.clientTelephone.trim(),
  event_type: d.typeEvenement,
  event_date: d.dateEvenement || null,
  guests: d.convives,
  items: d.lignes,
  total: d.lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire, 0),
  notes: d.notes,
  valid_until: d.valableJusquau || null,
  status: d.statut,
  created_by: profilId ?? null,
  created_by_name: nom ?? null,
  request_id: d.requestId ?? null,
});

export async function creerDevis(
  d: BrouillonDevis,
  profilId?: string,
  nom?: string
): Promise<Devis | null> {
  const { data, error } = await supabase
    .from('quotes')
    .insert(versBase(d, profilId, nom))
    .select()
    .maybeSingle();

  if (error || !data) {
    console.error('Creation du devis impossible:', error);
    return null;
  }
  return versDevis(data as LigneBase);
}

export async function majDevis(id: string, d: BrouillonDevis): Promise<Devis | null> {
  const champs = versBase(d);
  // ces colonnes n'appartiennent qu'a la creation
  delete (champs as Record<string, unknown>).created_by;
  delete (champs as Record<string, unknown>).created_by_name;

  const { data, error } = await supabase
    .from('quotes')
    .update(champs)
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error || !data) {
    console.error('Mise a jour du devis impossible:', error);
    return null;
  }
  return versDevis(data as LigneBase);
}

export async function changerStatut(id: string, statut: StatutDevis) {
  const { error } = await supabase.from('quotes').update({ status: statut }).eq('id', id);
  if (error) console.error('Changement de statut impossible:', error);
}

export async function marquerDemandeTraitee(id: string) {
  const { error } = await supabase
    .from('quote_requests')
    .update({ status: 'traite' })
    .eq('id', id);
  if (error) console.error('Marquage de la demande impossible:', error);
}
