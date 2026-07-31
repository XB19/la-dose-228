import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, FileText, Inbox } from 'lucide-react';
import {
  listerDevis,
  listerDemandes,
  LIBELLE_STATUT,
  type Devis,
  type DemandeDevis,
} from '../lib/devis';

const fcfa = (n: number) => `${n.toLocaleString('fr-FR')} F`;

const couleurStatut: Record<string, { fond: string; texte: string }> = {
  brouillon: { fond: 'rgba(126,108,102,0.15)', texte: '#6b5a54' },
  envoye: { fond: 'rgba(217,147,42,0.18)', texte: 'var(--color-or-fonce)' },
  accepte: { fond: 'rgba(47,158,68,0.15)', texte: 'var(--color-vert)' },
  refuse: { fond: 'rgba(224,49,49,0.13)', texte: '#b02525' },
};

export default function DevisListe() {
  const navigate = useNavigate();
  const [devis, setDevis] = useState<Devis[]>([]);
  const [demandes, setDemandes] = useState<DemandeDevis[]>([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    let actif = true;
    Promise.all([listerDevis(), listerDemandes()]).then(([d, dm]) => {
      if (!actif) return;
      setDevis(d);
      setDemandes(dm.filter(x => x.statut === 'nouveau'));
      setChargement(false);
    });
    return () => {
      actif = false;
    };
  }, []);

  return (
    <div style={{ paddingBottom: '110px' }} className="animate-fade">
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
        <button onClick={() => navigate(-1)} style={{ padding: '8px', marginLeft: '-8px' }} aria-label="Retour">
          <ArrowLeft size={24} />
        </button>
        <h1 style={{ fontSize: '20px', flex: 1 }}>Devis traiteur</h1>
      </header>

      <div style={{ padding: '24px' }}>
        {/* Demandes venues du site, en attente de chiffrage */}
        {demandes.length > 0 && (
          <section style={{ marginBottom: '32px' }}>
            <h2 style={{ fontSize: '16px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Inbox size={18} color="var(--color-or)" /> Demandes reçues ({demandes.length})
            </h2>
            <div style={{ display: 'grid', gap: '10px' }}>
              {demandes.map(d => (
                <div key={d.id} className="card" style={{ padding: '16px' }}>
                  <div className="flex-between" style={{ marginBottom: '8px' }}>
                    <span style={{ fontWeight: 600, fontSize: '15px' }}>{d.typeEvenement}</span>
                    <span style={{ fontSize: '12px', color: 'var(--color-texte-muted)' }}>
                      {new Date(d.creeLe).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}
                    </span>
                  </div>
                  <div style={{ fontSize: '13.5px', color: 'var(--color-texte-muted)', marginBottom: '4px' }}>
                    {d.telephone}
                    {d.convives ? ` · ${d.convives} personnes` : ''}
                    {d.dateEvenement ? ` · ${new Date(d.dateEvenement).toLocaleDateString('fr-FR')}` : ''}
                  </div>
                  {d.plats && (
                    <div style={{ fontSize: '13px', color: 'var(--color-texte-muted)', fontStyle: 'italic', marginBottom: '12px' }}>
                      « {d.plats} »
                    </div>
                  )}
                  <button
                    className="btn btn-primary btn-block"
                    style={{ padding: '11px', fontSize: '14px' }}
                    onClick={() => navigate(`/service/devis/nouveau?demande=${d.id}`)}
                  >
                    Chiffrer cette demande
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 style={{ fontSize: '16px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={18} color="var(--color-marron)" /> Devis établis
          </h2>

          {chargement ? (
            <p style={{ color: 'var(--color-texte-muted)', fontSize: '14px' }}>Chargement…</p>
          ) : devis.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '32px 16px',
                background: 'var(--color-creme-clair)',
                borderRadius: 'var(--radius-md)',
                border: '1px dashed var(--color-texte-muted)',
                color: 'var(--color-texte-muted)',
                fontSize: '14px',
              }}
            >
              Aucun devis pour l'instant.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '10px' }}>
              {devis.map(d => {
                const c = couleurStatut[d.statut];
                return (
                  <button
                    key={d.id}
                    type="button"
                    className="card"
                    onClick={() => navigate(`/service/devis/${d.id}`)}
                    style={{ padding: '16px', textAlign: 'left', cursor: 'pointer', display: 'block', width: '100%' }}
                  >
                    <div className="flex-between" style={{ marginBottom: '8px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px', color: 'var(--color-texte-muted)' }}>
                        {d.reference}
                      </span>
                      <span
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 700,
                          padding: '3px 9px',
                          borderRadius: 'var(--radius-full)',
                          background: c.fond,
                          color: c.texte,
                        }}
                      >
                        {LIBELLE_STATUT[d.statut]}
                      </span>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '15px', marginBottom: '3px' }}>{d.clientNom}</div>
                    <div className="flex-between">
                      <span style={{ fontSize: '13px', color: 'var(--color-texte-muted)' }}>
                        {d.typeEvenement || 'Événement'}
                        {d.convives ? ` · ${d.convives} pers.` : ''}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '14px' }}>
                        {fcfa(d.total)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <div
        style={{
          position: 'fixed',
          bottom: '24px',
          left: 0,
          right: 0,
          padding: '0 24px',
          maxWidth: '480px',
          margin: '0 auto',
          zIndex: 20,
        }}
      >
        <button
          onClick={() => navigate('/service/devis/nouveau')}
          className="btn btn-primary btn-block"
          style={{ padding: '17px', fontSize: '16px', boxShadow: '0 8px 24px rgba(217,147,42,0.4)' }}
        >
          <Plus size={22} /> Nouveau devis
        </button>
      </div>
    </div>
  );
}
