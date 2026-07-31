import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Share2, Loader2 } from 'lucide-react';
import { useStore } from '../store';
import { genererDevisPdf, partagerPdf } from '../lib/pdf';
import type { LigneDevis } from '../lib/pdf';
import {
  creerDevis,
  majDevis,
  lireDevis,
  listerDemandes,
  prochaineReference,
  marquerDemandeTraitee,
  changerStatut,
  LIBELLE_STATUT,
  type StatutDevis,
} from '../lib/devis';

const TYPES = ['Anniversaire', 'Baptême', 'Mariage', 'Entreprise', 'Autre'];

const fcfa = (n: number) => `${n.toLocaleString('fr-FR')} F`;

/** Dans un mois : validite commerciale par defaut. */
function dansUnMois(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
}

export default function DevisEditeur() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [params] = useSearchParams();
  const { profil } = useStore();

  const enEdition = Boolean(id);

  const [reference, setReference] = useState('');
  const [clientNom, setClientNom] = useState('');
  const [clientTelephone, setClientTelephone] = useState('');
  const [typeEvenement, setTypeEvenement] = useState(TYPES[0]);
  const [dateEvenement, setDateEvenement] = useState('');
  const [convives, setConvives] = useState('');
  const [lignes, setLignes] = useState<LigneDevis[]>([
    { designation: '', quantite: 1, prixUnitaire: 0 },
  ]);
  const [notes, setNotes] = useState('');
  const [valableJusquau, setValableJusquau] = useState(dansUnMois());
  const [statut, setStatut] = useState<StatutDevis>('brouillon');
  const [requestId, setRequestId] = useState<string | null>(null);

  const [chargement, setChargement] = useState(true);
  const [enregistrement, setEnregistrement] = useState(false);
  const [generation, setGeneration] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [devisId, setDevisId] = useState<string | null>(id ?? null);

  useEffect(() => {
    let actif = true;

    (async () => {
      if (id) {
        const d = await lireDevis(id);
        if (actif && d) {
          setReference(d.reference);
          setClientNom(d.clientNom);
          setClientTelephone(d.clientTelephone);
          setTypeEvenement(d.typeEvenement || TYPES[0]);
          setDateEvenement(d.dateEvenement || '');
          setConvives(d.convives ? String(d.convives) : '');
          setLignes(d.lignes.length ? d.lignes : [{ designation: '', quantite: 1, prixUnitaire: 0 }]);
          setNotes(d.notes || '');
          setValableJusquau(d.valableJusquau || '');
          setStatut(d.statut);
          setRequestId(d.requestId);
        }
      } else {
        const ref = await prochaineReference();
        if (actif) setReference(ref);

        // pre-remplissage depuis une demande du site
        const demandeId = params.get('demande');
        if (demandeId) {
          const demandes = await listerDemandes();
          const dm = demandes.find(x => x.id === demandeId);
          if (actif && dm) {
            setClientTelephone(dm.telephone);
            setTypeEvenement(dm.typeEvenement);
            setDateEvenement(dm.dateEvenement || '');
            setConvives(dm.convives ? String(dm.convives) : '');
            setRequestId(dm.id);
            if (dm.plats) {
              setLignes([{ designation: dm.plats, quantite: dm.convives || 1, prixUnitaire: 0 }]);
            }
          }
        }
      }
      if (actif) setChargement(false);
    })();

    return () => {
      actif = false;
    };
  }, [id, params]);

  const total = lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire, 0);

  const majLigne = (i: number, champ: keyof LigneDevis, valeur: string) => {
    setLignes(prev =>
      prev.map((l, k) =>
        k === i
          ? {
              ...l,
              [champ]:
                champ === 'designation' ? valeur : Math.max(0, Number(valeur) || 0),
            }
          : l
      )
    );
    setInfo(null);
  };

  const brouillon = () => ({
    reference,
    clientNom,
    clientTelephone,
    typeEvenement,
    dateEvenement: dateEvenement || null,
    convives: convives ? Number(convives) : null,
    lignes: lignes.filter(l => l.designation.trim()),
    notes: notes.trim() || null,
    valableJusquau: valableJusquau || null,
    statut,
    requestId,
  });

  const valider = (): string | null => {
    if (!clientNom.trim()) return 'Indiquez le nom du client.';
    if (!clientTelephone.trim()) return 'Indiquez le téléphone du client.';
    if (!lignes.some(l => l.designation.trim())) return 'Ajoutez au moins une prestation.';
    return null;
  };

  const enregistrer = async (): Promise<string | null> => {
    const probleme = valider();
    if (probleme) {
      setErreur(probleme);
      return null;
    }
    setErreur(null);
    setEnregistrement(true);

    let resultat;
    if (devisId) {
      resultat = await majDevis(devisId, brouillon());
    } else {
      resultat = await creerDevis(brouillon(), profil?.id, profil?.name);
      if (resultat && requestId) await marquerDemandeTraitee(requestId);
    }

    setEnregistrement(false);

    if (!resultat) {
      setErreur("Enregistrement impossible. Vérifiez votre connexion.");
      return null;
    }
    setDevisId(resultat.id);
    setInfo('Devis enregistré.');
    return resultat.id;
  };

  const envoyer = async () => {
    const idEnregistre = await enregistrer();
    if (!idEnregistre) return;

    setGeneration(true);
    setErreur(null);
    try {
      const blob = await genererDevisPdf({
        reference,
        clientNom,
        clientTelephone,
        typeEvenement,
        dateEvenement: dateEvenement || null,
        convives: convives ? Number(convives) : null,
        lignes: lignes.filter(l => l.designation.trim()),
        total,
        notes: notes.trim() || null,
        valableJusquau: valableJusquau || null,
        redigePar: profil?.name ?? null,
      });

      const resultat = await partagerPdf(
        blob,
        `${reference}.pdf`,
        `Devis ${reference} — La Dose 228\nBonjour ${clientNom}, voici votre devis.`
      );

      if (statut === 'brouillon') {
        await changerStatut(idEnregistre, 'envoye');
        setStatut('envoye');
      }

      setInfo(
        resultat === 'partage'
          ? 'Devis partagé.'
          : 'PDF téléchargé — joignez-le à votre message WhatsApp.'
      );
    } catch (e) {
      console.error('Generation du PDF impossible:', e);
      setErreur('Génération du PDF impossible.');
    } finally {
      setGeneration(false);
    }
  };

  if (chargement) {
    return (
      <div className="flex-center" style={{ minHeight: '60vh', color: 'var(--color-texte-muted)' }}>
        Chargement…
      </div>
    );
  }

  const champ = { marginBottom: '16px' } as const;
  const etiquette = {
    display: 'block',
    marginBottom: '6px',
    fontWeight: 600,
    fontSize: '13px',
    color: 'var(--color-texte-muted)',
  } as const;

  return (
    <div style={{ paddingBottom: '130px' }} className="animate-fade">
      <header
        style={{
          padding: '20px 24px',
          background: 'var(--bg-card)',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          borderBottom: '1px solid var(--color-creme-fonce)',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        <button onClick={() => navigate('/service/devis')} style={{ padding: '8px', marginLeft: '-8px' }} aria-label="Retour">
          <ArrowLeft size={24} />
        </button>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: '19px' }}>{enEdition ? 'Devis' : 'Nouveau devis'}</h1>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--color-texte-muted)' }}>
            {reference} · {LIBELLE_STATUT[statut]}
          </div>
        </div>
      </header>

      <div style={{ padding: '24px' }}>
        <h2 style={{ fontSize: '16px', marginBottom: '14px' }}>Client</h2>
        <div style={champ}>
          <label style={etiquette} htmlFor="nom">Nom du client *</label>
          <input id="nom" type="text" value={clientNom} placeholder="Ex : Mme Adjo" onChange={e => { setClientNom(e.target.value); setErreur(null); }} />
        </div>
        <div style={champ}>
          <label style={etiquette} htmlFor="tel">Téléphone *</label>
          <input id="tel" type="tel" inputMode="tel" value={clientTelephone} placeholder="+228 .." onChange={e => { setClientTelephone(e.target.value); setErreur(null); }} />
        </div>

        <h2 style={{ fontSize: '16px', margin: '26px 0 14px' }}>Événement</h2>
        <div style={champ}>
          <label style={etiquette} htmlFor="type">Type</label>
          <select id="type" value={typeEvenement} onChange={e => setTypeEvenement(e.target.value)}>
            {TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', ...champ }}>
          <div>
            <label style={etiquette} htmlFor="date">Date</label>
            <input id="date" type="date" value={dateEvenement} onChange={e => setDateEvenement(e.target.value)} />
          </div>
          <div>
            <label style={etiquette} htmlFor="pers">Personnes</label>
            <input id="pers" type="number" min="1" value={convives} placeholder="40" onChange={e => setConvives(e.target.value)} />
          </div>
        </div>

        <h2 style={{ fontSize: '16px', margin: '26px 0 14px' }}>Prestations</h2>
        <div style={{ display: 'grid', gap: '12px' }}>
          {lignes.map((l, i) => (
            <div key={i} className="card" style={{ padding: '14px' }}>
              <div className="flex-between" style={{ marginBottom: '10px' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-texte-muted)' }}>
                  Ligne {i + 1}
                </span>
                {lignes.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Supprimer la ligne ${i + 1}`}
                    onClick={() => setLignes(prev => prev.filter((_, k) => k !== i))}
                    style={{ padding: '4px', color: 'var(--color-rouge)' }}
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>
              <input
                type="text"
                placeholder="Ex : Grillade mixte"
                value={l.designation}
                onChange={e => majLigne(i, 'designation', e.target.value)}
                style={{ marginBottom: '10px' }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr auto', gap: '10px', alignItems: 'center' }}>
                <div>
                  <label style={{ ...etiquette, fontSize: '11.5px' }} htmlFor={`q${i}`}>Qté</label>
                  <input id={`q${i}`} type="number" min="1" value={l.quantite} onChange={e => majLigne(i, 'quantite', e.target.value)} />
                </div>
                <div>
                  <label style={{ ...etiquette, fontSize: '11.5px' }} htmlFor={`p${i}`}>Prix unitaire</label>
                  <input id={`p${i}`} type="number" min="0" step="50" value={l.prixUnitaire} onChange={e => majLigne(i, 'prixUnitaire', e.target.value)} />
                </div>
                <div style={{ textAlign: 'right', paddingTop: '18px', fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '14px', whiteSpace: 'nowrap' }}>
                  {fcfa(l.quantite * l.prixUnitaire)}
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-outline btn-block"
          style={{ marginTop: '12px', padding: '12px', fontSize: '14px' }}
          onClick={() => setLignes(prev => [...prev, { designation: '', quantite: 1, prixUnitaire: 0 }])}
        >
          <Plus size={18} /> Ajouter une prestation
        </button>

        <h2 style={{ fontSize: '16px', margin: '26px 0 14px' }}>Détails</h2>
        <div style={champ}>
          <label style={etiquette} htmlFor="notes">Observations</label>
          <textarea id="notes" rows={3} value={notes} placeholder="Ex : service compris, vaisselle fournie…" onChange={e => setNotes(e.target.value)} />
        </div>
        <div style={champ}>
          <label style={etiquette} htmlFor="validite">Valable jusqu'au</label>
          <input id="validite" type="date" value={valableJusquau} onChange={e => setValableJusquau(e.target.value)} />
        </div>

        {enEdition && (
          <div style={champ}>
            <label style={etiquette} htmlFor="statut">Statut</label>
            <select
              id="statut"
              value={statut}
              onChange={async e => {
                const s = e.target.value as StatutDevis;
                setStatut(s);
                if (devisId) await changerStatut(devisId, s);
              }}
            >
              {(Object.keys(LIBELLE_STATUT) as StatutDevis[]).map(s => (
                <option key={s} value={s}>{LIBELLE_STATUT[s]}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Barre d'action : total toujours visible, comme sur la prise de commande */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          maxWidth: '480px',
          margin: '0 auto',
          background: 'var(--bg-card)',
          borderTop: '1px solid var(--color-creme-fonce)',
          padding: '14px 20px calc(14px + env(safe-area-inset-bottom))',
          zIndex: 30,
          boxShadow: '0 -6px 20px rgba(59,20,8,0.1)',
        }}
      >
        {erreur && <p role="alert" className="commande-erreur">{erreur}</p>}
        {info && !erreur && (
          <p role="status" style={{ background: 'rgba(47,158,68,0.12)', border: '1px solid rgba(47,158,68,0.35)', color: 'var(--color-vert)', fontSize: '13px', fontWeight: 600, padding: '9px 12px', borderRadius: 'var(--radius-md)', marginBottom: '12px', textAlign: 'center' }}>
            {info}
          </p>
        )}

        <div className="flex-between" style={{ marginBottom: '12px', fontSize: '17px', fontWeight: 700 }}>
          <span>Total</span>
          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-marron)' }}>{fcfa(total)}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '10px' }}>
          <button
            type="button"
            className="btn btn-outline"
            disabled={enregistrement || generation}
            onClick={enregistrer}
            style={{ padding: '14px', fontSize: '14.5px' }}
          >
            {enregistrement ? 'Enregistrement…' : 'Enregistrer'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={enregistrement || generation}
            onClick={envoyer}
            style={{ padding: '14px', fontSize: '14.5px' }}
          >
            {generation ? <><Loader2 size={18} className="spin" /> PDF…</> : <><Share2 size={18} /> Envoyer le PDF</>}
          </button>
        </div>
      </div>
    </div>
  );
}
