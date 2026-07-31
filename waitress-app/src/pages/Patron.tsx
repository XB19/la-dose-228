import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, type Invoice } from '../store';
import { LogOut, FileText } from 'lucide-react';
import { nombre as fcfa } from '../lib/format';
import './Patron.css';

type Periode = 'jour' | 'semaine' | 'mois' | 'tout';

const LIBELLES: Record<Periode, string> = {
  jour: "Aujourd'hui",
  semaine: '7 jours',
  mois: '30 jours',
  tout: 'Tout',
};

const MODES = ['Espèces', 'Tmoney', 'Flooz'] as const;

/** Teintes validees par scripts/validate_palette.js (toutes paires, fond blanc). */
const COULEUR_MODE: Record<string, string> = {
  'Espèces': '#2a78d6',
  Tmoney: '#eb6834',
  Flooz: '#1baf7a',
  'Non précisé': '#898781',
};

const MESURE = '#2a78d6';

/** Debut de la periode, en heure locale. null = depuis toujours. */
function debutDe(periode: Periode): Date | null {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (periode === 'jour') return d;
  if (periode === 'semaine') {
    d.setDate(d.getDate() - 6);
    return d;
  }
  if (periode === 'mois') {
    d.setDate(d.getDate() - 29);
    return d;
  }
  return null;
}

interface Seau {
  cle: string;
  etiquette: string;
  total: number;
  nb: number;
}

/** Repartit les encaissements en tranches adaptees a la periode choisie. */
function seaux(periode: Periode, payees: Invoice[]): Seau[] {
  const quand = (i: Invoice) => new Date(i.paidAt ?? i.createdAt);

  if (periode === 'jour') {
    // Le service court de 11h a 22h.
    const heures: Seau[] = [];
    for (let h = 11; h <= 22; h++) {
      heures.push({ cle: String(h), etiquette: `${h}h`, total: 0, nb: 0 });
    }
    for (const inv of payees) {
      const h = quand(inv).getHours();
      const seau = heures.find(s => Number(s.cle) === Math.min(Math.max(h, 11), 22));
      if (seau) {
        seau.total += inv.total;
        seau.nb += 1;
      }
    }
    return heures;
  }

  const nbJours = periode === 'semaine' ? 7 : periode === 'mois' ? 30 : 30;
  const jours: Seau[] = [];
  const base = new Date();
  base.setHours(0, 0, 0, 0);

  for (let i = nbJours - 1; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(d.getDate() - i);
    jours.push({
      cle: d.toISOString().slice(0, 10),
      etiquette: d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
      total: 0,
      nb: 0,
    });
  }

  for (const inv of payees) {
    const cle = quand(inv).toLocaleDateString('sv-SE'); // AAAA-MM-JJ en heure locale
    const seau = jours.find(s => s.cle === cle);
    if (seau) {
      seau.total += inv.total;
      seau.nb += 1;
    }
  }
  return jours;
}

/**
 * Colonne dont seule l'extremite porte un arrondi : le pied reste carre,
 * pose sur la ligne de base.
 */
function colonne(x: number, y: number, l: number, h: number, r = 4): string {
  const rr = Math.min(r, l / 2, h);
  return [
    `M ${x} ${y + h}`,
    `L ${x} ${y + rr}`,
    `Q ${x} ${y} ${x + rr} ${y}`,
    `L ${x + l - rr} ${y}`,
    `Q ${x + l} ${y} ${x + l} ${y + rr}`,
    `L ${x + l} ${y + h}`,
    'Z',
  ].join(' ');
}

/** Graduations rondes pour l'axe des valeurs. */
function graduations(max: number): number[] {
  if (max <= 0) return [0];
  const brut = max / 3;
  const ordre = Math.pow(10, Math.floor(Math.log10(brut)));
  const pas = [1, 2, 2.5, 5, 10].map(m => m * ordre).find(p => p >= brut) ?? ordre * 10;
  const ticks: number[] = [];
  for (let v = 0; v <= max + pas * 0.01; v += pas) ticks.push(v);
  return ticks;
}

export default function Patron() {
  const navigate = useNavigate();
  const { invoices, loading, currentUser, logout } = useStore();
  const [periode, setPeriode] = useState<Periode>('jour');
  const [survol, setSurvol] = useState<number | null>(null);

  const stats = useMemo(() => {
    const debut = debutDe(periode);
    const dans = (inv: Invoice) => !debut || new Date(inv.paidAt ?? inv.createdAt) >= debut;

    const payees = invoices.filter(i => i.status === 'paid' && dans(i));
    const attente = invoices.filter(i => i.status === 'pending');

    const ca = payees.reduce((s, i) => s + i.total, 0);

    const parServeuse = new Map<string, { total: number; nb: number }>();
    const parMode = new Map<string, { total: number; nb: number }>();

    for (const inv of payees) {
      const s = parServeuse.get(inv.waitress) ?? { total: 0, nb: 0 };
      parServeuse.set(inv.waitress, { total: s.total + inv.total, nb: s.nb + 1 });

      const m = inv.paymentMethod ?? 'Non précisé';
      const p = parMode.get(m) ?? { total: 0, nb: 0 };
      parMode.set(m, { total: p.total + inv.total, nb: p.nb + 1 });
    }

    const ordreMode = [...MODES, 'Non précisé'];

    return {
      ca,
      nb: payees.length,
      panier: payees.length ? Math.round(ca / payees.length) : 0,
      attente,
      attenteTotal: attente.reduce((s, i) => s + i.total, 0),
      parServeuse: [...parServeuse.entries()].sort((a, b) => b[1].total - a[1].total),
      // l'ordre des modes est fixe : une couleur suit le moyen de paiement,
      // jamais son rang, sinon filtrer repeindrait les survivants
      parMode: ordreMode
        .map(m => [m, parMode.get(m)] as const)
        .filter(([, v]) => v && v.total > 0)
        .map(([m, v]) => [m, v!] as const),
      seaux: seaux(periode, payees),
      dernieres: payees
        .slice()
        .sort(
          (a, b) =>
            new Date(b.paidAt ?? b.createdAt).getTime() -
            new Date(a.paidAt ?? a.createdAt).getTime()
        )
        .slice(0, 12),
    };
  }, [invoices, periode]);

  const handleLogout = async () => {
    await logout();
    navigate('/service');
  };

  // --- Geometrie du graphique de tendance ---
  const L = 720;
  const H = 210;
  const marge = { haut: 12, droite: 12, bas: 30, gauche: 56 };
  const largeurTrace = L - marge.gauche - marge.droite;
  const hauteurTrace = H - marge.haut - marge.bas;

  const maxSeau = Math.max(...stats.seaux.map(s => s.total), 0);
  const ticks = graduations(maxSeau);
  const maxEchelle = ticks[ticks.length - 1] || 1;
  const y = (v: number) => marge.haut + hauteurTrace - (v / maxEchelle) * hauteurTrace;
  const largeurBande = largeurTrace / Math.max(stats.seaux.length, 1);
  const largeurBarre = Math.min(24, largeurBande - 6);

  const totalModes = stats.parMode.reduce((s, [, v]) => s + v.total, 0);
  const maxServeuse = Math.max(...stats.parServeuse.map(([, v]) => v.total), 0);

  return (
    <div className="patron">
      <header className="patron-header">
        <div className="patron-wrap patron-header-inner">
          <div className="patron-marque">
            <span className="patron-logo">
              <img src="/images/logo/logo-nav.png" alt="La Dose 228" />
            </span>
            <div>
              <p className="patron-titre">Tableau de bord</p>
              <div className="patron-sous-titre">{currentUser}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            {/* Le libelle s'efface sur petit ecran : l'en-tete debordait. */}
            <button
              className="patron-deconnexion"
              onClick={() => navigate('/service/devis')}
              aria-label="Devis traiteur"
            >
              <FileText size={15} /> <span className="patron-btn-texte">Devis</span>
            </button>
            <button
              className="patron-deconnexion"
              onClick={handleLogout}
              aria-label="Se déconnecter"
            >
              <LogOut size={15} /> <span className="patron-btn-texte">Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      <div className="patron-wrap">
        {/* Une seule barre de filtres, qui cadre tout ce qui suit */}
        <div className="patron-filtres" role="group" aria-label="Période">
          {(Object.keys(LIBELLES) as Periode[]).map(p => (
            <button
              key={p}
              className="patron-filtre"
              aria-pressed={periode === p}
              onClick={() => {
                setPeriode(p);
                setSurvol(null);
              }}
            >
              {LIBELLES[p]}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="patron-carte patron-vide">Chargement des données…</div>
        ) : (
          <>
            {/* Chiffre principal + indicateurs */}
            <div className="patron-tete">
              <div className="patron-carte">
                <div className="patron-etiquette">Recettes encaissées</div>
                <div className="patron-hero">
                  {fcfa(stats.ca)}
                  <span className="patron-hero-unite">FCFA</span>
                </div>
                <div className="patron-appui">{LIBELLES[periode].toLowerCase()}</div>
              </div>

              <div className="patron-carte">
                <div className="patron-etiquette">Factures</div>
                <div className="patron-valeur">{stats.nb}</div>
                <div className="patron-appui">encaissées sur la période</div>
              </div>

              <div className="patron-carte">
                <div className="patron-etiquette">Panier moyen</div>
                <div className="patron-valeur">{fcfa(stats.panier)}</div>
                <div className="patron-appui">FCFA par facture</div>
              </div>

              <div className="patron-carte">
                <div className="patron-etiquette">En attente</div>
                <div className="patron-valeur">{stats.attente.length}</div>
                <div className={`patron-appui${stats.attente.length ? ' alerte' : ''}`}>
                  {stats.attente.length
                    ? `${fcfa(stats.attenteTotal)} FCFA à encaisser`
                    : 'aucune table ouverte'}
                </div>
              </div>
            </div>

            {stats.nb === 0 ? (
              /* Quatre cartes repetant le meme « aucun encaissement » occupaient
                 tout l'ecran sans rien apprendre : un seul message, qui dit quoi
                 faire, remplace l'ensemble tant qu'il n'y a rien a montrer. */
              <div className="patron-carte patron-aucun">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3v16.5A1.5 1.5 0 0 0 4.5 21H21" />
                  <path d="M7 15l3.5-4 3 2.5L18 8" />
                </svg>
                <h2>Rien d'encaissé {periode === 'jour' ? "aujourd'hui" : 'sur cette période'}</h2>
                <p>
                  {stats.attente.length > 0
                    ? `${stats.attente.length} table${stats.attente.length > 1 ? 's sont ouvertes' : ' est ouverte'} : les chiffres apparaîtront dès le premier encaissement.`
                    : 'Les recettes, la répartition par mode de paiement et la part de chaque serveuse s’afficheront ici dès la première facture réglée.'}
                </p>
                {periode !== 'tout' && (
                  <button className="patron-filtre patron-aucun-action" onClick={() => setPeriode('tout')}>
                    Voir depuis le début
                  </button>
                )}
              </div>
            ) : (
              <>
            <div className="patron-grille">
                {/* Tendance des recettes */}
                <div className="patron-carte">
                  <h2 className="patron-carte-titre">Recettes</h2>
                  <div className="patron-carte-note">
                    {periode === 'jour' ? 'Par heure de service' : 'Par jour, en FCFA'}
                  </div>

                  {maxSeau === 0 ? (
                    <div className="patron-vide">
                      Aucun encaissement sur cette période.
                    </div>
                  ) : (
                    <div className="patron-zone-graphique">
                      <svg
                        className="patron-svg"
                        viewBox={`0 0 ${L} ${H}`}
                        role="img"
                        aria-label={`Recettes par ${periode === 'jour' ? 'heure' : 'jour'}`}
                        onMouseLeave={() => setSurvol(null)}
                      >
                        {/* Graduations : traits pleins d'un ton au-dessus du fond */}
                        {ticks.map(t => (
                          <g key={t}>
                            <line
                              x1={marge.gauche}
                              x2={L - marge.droite}
                              y1={y(t)}
                              y2={y(t)}
                              stroke="var(--p-grille)"
                              strokeWidth="1"
                            />
                            <text
                              x={marge.gauche - 10}
                              y={y(t) + 4}
                              textAnchor="end"
                              fontSize="11"
                              fill="var(--p-ink-muted)"
                              style={{ fontVariantNumeric: 'tabular-nums' }}
                            >
                              {t >= 1000 ? `${t / 1000}k` : t}
                            </text>
                          </g>
                        ))}

                        {stats.seaux.map((s, i) => {
                          const cx = marge.gauche + largeurBande * i + largeurBande / 2;
                          const hauteur = Math.max(0, marge.haut + hauteurTrace - y(s.total));
                          const pas = Math.ceil(stats.seaux.length / 10);
                          return (
                            <g key={s.cle}>
                              {/* cible de survol plus large que la barre */}
                              <rect
                                x={cx - largeurBande / 2}
                                y={marge.haut}
                                width={largeurBande}
                                height={hauteurTrace}
                                fill="transparent"
                                onMouseEnter={() => setSurvol(i)}
                              />
                              {s.total > 0 && (
                                <path
                                  d={colonne(
                                    cx - largeurBarre / 2,
                                    y(s.total),
                                    largeurBarre,
                                    hauteur
                                  )}
                                  fill={MESURE}
                                  opacity={survol === null || survol === i ? 1 : 0.45}
                                  pointerEvents="none"
                                />
                              )}
                              {i % pas === 0 && (
                                <text
                                  x={cx}
                                  y={H - 10}
                                  textAnchor="middle"
                                  fontSize="11"
                                  fill="var(--p-ink-muted)"
                                >
                                  {s.etiquette}
                                </text>
                              )}
                            </g>
                          );
                        })}

                        <line
                          x1={marge.gauche}
                          x2={L - marge.droite}
                          y1={marge.haut + hauteurTrace}
                          y2={marge.haut + hauteurTrace}
                          stroke="var(--p-axe)"
                          strokeWidth="1"
                        />
                      </svg>

                      {survol !== null && stats.seaux[survol] && (
                        <div
                          className="patron-infobulle"
                          style={{
                            left: `${((marge.gauche + largeurBande * survol + largeurBande / 2) / L) * 100}%`,
                            top: `${(y(stats.seaux[survol].total) / H) * 100}%`,
                          }}
                        >
                          <div className="patron-infobulle-libelle">
                            {stats.seaux[survol].etiquette} ·{' '}
                            {stats.seaux[survol].nb} facture
                            {stats.seaux[survol].nb > 1 ? 's' : ''}
                          </div>
                          <div className="patron-infobulle-valeur">
                            {fcfa(stats.seaux[survol].total)} FCFA
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Repartition par mode de paiement */}
                <div className="patron-carte">
                  <h2 className="patron-carte-titre">Modes de paiement</h2>
                  <div className="patron-carte-note">Part des recettes encaissées</div>

                  {totalModes === 0 ? (
                    <div className="patron-vide">Aucun encaissement sur cette période.</div>
                  ) : (
                    <>
                      <svg
                        className="patron-svg"
                        viewBox="0 0 320 34"
                        role="img"
                        aria-label="Répartition par mode de paiement"
                      >
                        {(() => {
                          let x = 0;
                          return stats.parMode.map(([mode, v], i) => {
                            const largeur = (v.total / totalModes) * 320;
                            // 2px de fond separent les segments, sans contour
                            const utile = Math.max(
                              0,
                              largeur - (i < stats.parMode.length - 1 ? 2 : 0)
                            );
                            const rect = (
                              <rect
                                key={mode}
                                x={x}
                                y={0}
                                width={utile}
                                height={34}
                                rx="3"
                                fill={COULEUR_MODE[mode]}
                              />
                            );
                            x += largeur;
                            return rect;
                          });
                        })()}
                      </svg>

                      <div className="patron-legende">
                        {stats.parMode.map(([mode, v]) => (
                          <span className="patron-legende-item" key={mode}>
                            <span
                              className="patron-puce"
                              style={{ background: COULEUR_MODE[mode] }}
                            />
                            {mode}
                            <span className="patron-legende-valeur">
                              {Math.round((v.total / totalModes) * 100)}%
                            </span>
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="patron-grille">
                {/* Derniers encaissements — la vue tableau des donnees */}
                <div className="patron-carte">
                  <h2 className="patron-carte-titre">Derniers encaissements</h2>
                  <div className="patron-carte-note">
                    {stats.dernieres.length} facture
                    {stats.dernieres.length > 1 ? 's' : ''} affichée
                    {stats.dernieres.length > 1 ? 's' : ''}
                  </div>

                  {stats.dernieres.length === 0 ? (
                    <div className="patron-vide">Aucun encaissement sur cette période.</div>
                  ) : (
                    <div className="patron-tableau-cadre">
                      <table className="patron-tableau">
                        <thead>
                          <tr>
                            <th>Table</th>
                            <th>Serveuse</th>
                            <th>Paiement</th>
                            <th>Heure</th>
                            <th className="col-nombre">Montant</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.dernieres.map(inv => (
                            <tr key={inv.id}>
                              <td>{inv.table}</td>
                              <td>{inv.waitress}</td>
                              <td>
                                <span className="patron-jeton">
                                  <span
                                    className="patron-puce"
                                    style={{
                                      background:
                                        COULEUR_MODE[inv.paymentMethod ?? 'Non précisé'],
                                    }}
                                  />
                                  {inv.paymentMethod ?? '—'}
                                </span>
                              </td>
                              <td>
                                {new Date(inv.paidAt ?? inv.createdAt).toLocaleString('fr-FR', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </td>
                              <td className="col-nombre">{fcfa(inv.total)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Par serveuse — une seule mesure, donc une seule teinte */}
                <div className="patron-carte">
                  <h2 className="patron-carte-titre">Par serveuse</h2>
                  <div className="patron-carte-note">Recettes encaissées, en FCFA</div>

                  {stats.parServeuse.length === 0 ? (
                    <div className="patron-vide">Aucun encaissement sur cette période.</div>
                  ) : (
                    <div className="patron-barres">
                      {stats.parServeuse.map(([nom, v]) => (
                        <div key={nom}>
                          <div className="patron-barre-tete">
                            <span className="patron-barre-nom">{nom}</span>
                            <span className="patron-barre-valeur">{fcfa(v.total)}</span>
                          </div>
                          <div className="patron-barre-piste">
                            <div
                              className="patron-barre-remplissage"
                              style={{
                                width: `${maxServeuse ? (v.total / maxServeuse) * 100 : 0}%`,
                              }}
                            />
                          </div>
                          <div className="patron-barre-note">
                            {v.nb} facture{v.nb > 1 ? 's' : ''} ·{' '}
                            {stats.ca ? Math.round((v.total / stats.ca) * 100) : 0}% des
                            recettes
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              </>
            )}

          </>
        )}
      </div>
    </div>
  );
}
