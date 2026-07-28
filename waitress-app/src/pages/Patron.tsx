import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, type Invoice } from '../store';
import { LogOut, TrendingUp, Wallet, Receipt, Users } from 'lucide-react';

type Periode = 'jour' | 'semaine' | 'mois' | 'tout';

const LIBELLES: Record<Periode, string> = {
  jour: "Aujourd'hui",
  semaine: '7 derniers jours',
  mois: '30 derniers jours',
  tout: 'Depuis le début',
};

/** Debut de la periode, en heure locale. */
function depuis(periode: Periode): Date | null {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  switch (periode) {
    case 'jour':
      return d;
    case 'semaine':
      d.setDate(d.getDate() - 6);
      return d;
    case 'mois':
      d.setDate(d.getDate() - 29);
      return d;
    case 'tout':
      return null;
  }
}

const fcfa = (n: number) => `${n.toLocaleString('fr-FR')} F`;

export default function Patron() {
  const navigate = useNavigate();
  const { invoices, loading, currentUser, logout } = useStore();
  const [periode, setPeriode] = useState<Periode>('jour');

  const stats = useMemo(() => {
    const debut = depuis(periode);
    const dansPeriode = (inv: Invoice) =>
      !debut || new Date(inv.paidAt ?? inv.createdAt) >= debut;

    const encaissees = invoices.filter(i => i.status === 'paid' && dansPeriode(i));
    const enAttente = invoices.filter(i => i.status === 'pending');

    const ca = encaissees.reduce((s, i) => s + i.total, 0);

    const parServeuse = new Map<string, { total: number; nb: number }>();
    const parPaiement = new Map<string, { total: number; nb: number }>();

    for (const inv of encaissees) {
      const s = parServeuse.get(inv.waitress) ?? { total: 0, nb: 0 };
      parServeuse.set(inv.waitress, { total: s.total + inv.total, nb: s.nb + 1 });

      const m = inv.paymentMethod ?? 'Non précisé';
      const p = parPaiement.get(m) ?? { total: 0, nb: 0 };
      parPaiement.set(m, { total: p.total + inv.total, nb: p.nb + 1 });
    }

    return {
      ca,
      nb: encaissees.length,
      panierMoyen: encaissees.length ? Math.round(ca / encaissees.length) : 0,
      enAttente,
      parServeuse: [...parServeuse.entries()].sort((a, b) => b[1].total - a[1].total),
      parPaiement: [...parPaiement.entries()].sort((a, b) => b[1].total - a[1].total),
      dernieres: encaissees.slice(0, 20),
    };
  }, [invoices, periode]);

  const handleLogout = async () => {
    await logout();
    navigate('/service');
  };

  return (
    <div style={{ padding: '24px', paddingBottom: '48px' }} className="animate-fade">
      <header className="flex-between" style={{ marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '22px' }}>Tableau de bord</h1>
          <p style={{ color: 'var(--color-texte-muted)', fontWeight: 500, fontSize: '14px' }}>
            {currentUser}
          </p>
        </div>
        <button
          onClick={handleLogout}
          aria-label="Se déconnecter"
          style={{
            padding: '10px',
            background: 'var(--color-creme-clair)',
            borderRadius: '50%',
            border: '1px solid var(--color-creme-fonce)',
            cursor: 'pointer',
          }}
        >
          <LogOut size={20} color="var(--color-marron)" />
        </button>
      </header>

      {/* Choix de la periode */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
        {(Object.keys(LIBELLES) as Periode[]).map(p => (
          <button
            key={p}
            onClick={() => setPeriode(p)}
            aria-pressed={periode === p}
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-full)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              border: `2px solid ${periode === p ? 'var(--color-or)' : 'var(--color-creme-fonce)'}`,
              background: periode === p ? 'var(--color-or)' : 'transparent',
              color: periode === p ? 'var(--color-marron-fonce)' : 'var(--color-texte)',
            }}
          >
            {LIBELLES[p]}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: 'var(--color-texte-muted)' }}>Chargement…</p>
      ) : (
        <>
          {/* Chiffres cles */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '28px' }}>
            <div className="card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <TrendingUp size={16} color="var(--color-vert)" />
                <span style={{ fontSize: '12px', color: 'var(--color-texte-muted)', fontWeight: 600 }}>
                  Recettes
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '22px', fontWeight: 700, color: 'var(--color-marron)' }}>
                {fcfa(stats.ca)}
              </div>
            </div>

            <div className="card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <Receipt size={16} color="var(--color-or-fonce)" />
                <span style={{ fontSize: '12px', color: 'var(--color-texte-muted)', fontWeight: 600 }}>
                  Factures
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '22px', fontWeight: 700, color: 'var(--color-marron)' }}>
                {stats.nb}
              </div>
            </div>

            <div className="card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <Wallet size={16} color="var(--color-or-fonce)" />
                <span style={{ fontSize: '12px', color: 'var(--color-texte-muted)', fontWeight: 600 }}>
                  Panier moyen
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '22px', fontWeight: 700, color: 'var(--color-marron)' }}>
                {fcfa(stats.panierMoyen)}
              </div>
            </div>

            <div className="card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <Users size={16} color="var(--color-rouge)" />
                <span style={{ fontSize: '12px', color: 'var(--color-texte-muted)', fontWeight: 600 }}>
                  En attente
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '22px', fontWeight: 700, color: 'var(--color-marron)' }}>
                {stats.enAttente.length}
              </div>
            </div>
          </div>

          {/* Par serveuse */}
          <section style={{ marginBottom: '28px' }}>
            <h2 style={{ fontSize: '16px', marginBottom: '12px' }}>Par serveuse</h2>
            {stats.parServeuse.length === 0 ? (
              <p style={{ color: 'var(--color-texte-muted)', fontSize: '14px' }}>
                Aucun encaissement sur cette période.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: '8px' }}>
                {stats.parServeuse.map(([nom, s]) => {
                  const part = stats.ca ? Math.round((s.total / stats.ca) * 100) : 0;
                  return (
                    <div key={nom} className="card" style={{ padding: '14px 16px' }}>
                      <div className="flex-between" style={{ marginBottom: '8px' }}>
                        <span style={{ fontWeight: 600, fontSize: '14px' }}>{nom}</span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: '14px' }}>
                          {fcfa(s.total)}
                        </span>
                      </div>
                      <div style={{ height: '6px', background: 'var(--color-creme)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${part}%`, height: '100%', background: 'var(--color-or)' }} />
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--color-texte-muted)', marginTop: '6px' }}>
                        {s.nb} facture{s.nb > 1 ? 's' : ''} · {part}%
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Par mode de paiement */}
          <section style={{ marginBottom: '28px' }}>
            <h2 style={{ fontSize: '16px', marginBottom: '12px' }}>Par mode de paiement</h2>
            {stats.parPaiement.length === 0 ? (
              <p style={{ color: 'var(--color-texte-muted)', fontSize: '14px' }}>—</p>
            ) : (
              <div style={{ display: 'grid', gap: '8px' }}>
                {stats.parPaiement.map(([mode, s]) => (
                  <div
                    key={mode}
                    style={{
                      padding: '14px 16px',
                      background: 'var(--color-creme-clair)',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '14px' }}>{mode}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '14px' }}>
                      {fcfa(s.total)}{' '}
                      <span style={{ color: 'var(--color-texte-muted)', fontSize: '12px' }}>
                        ({s.nb})
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Historique */}
          <section>
            <h2 style={{ fontSize: '16px', marginBottom: '12px' }}>Derniers encaissements</h2>
            {stats.dernieres.length === 0 ? (
              <p style={{ color: 'var(--color-texte-muted)', fontSize: '14px' }}>—</p>
            ) : (
              <div style={{ display: 'grid', gap: '8px' }}>
                {stats.dernieres.map(inv => (
                  <div
                    key={inv.id}
                    style={{
                      padding: '12px 16px',
                      background: 'var(--color-creme-clair)',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '14px' }}>Table {inv.table}</div>
                      <div style={{ fontSize: '12px', color: 'var(--color-texte-muted)' }}>
                        {inv.waitress} · {inv.paymentMethod} ·{' '}
                        {new Date(inv.paidAt ?? inv.createdAt).toLocaleString('fr-FR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {fcfa(inv.total)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
