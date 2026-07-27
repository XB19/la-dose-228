import { useState } from 'react';
import { BASES, SAUCES, MAX_SAUCES, CONTACT, type Option } from '../data';

export default function Composer() {
  const [base, setBase] = useState<Option | null>(null);
  const [sauces, setSauces] = useState<Option[]>([]);
  const [obs, setObs] = useState('');
  const [sent, setSent] = useState(false);

  const toggleSauce = (sauce: Option) => {
    setSent(false);
    setSauces(prev => {
      if (prev.some(s => s.name === sauce.name)) {
        return prev.filter(s => s.name !== sauce.name);
      }
      // au-delà de deux sauces, la plus ancienne laisse la place
      const next = prev.length >= MAX_SAUCES ? prev.slice(1) : prev;
      return [...next, sauce];
    });
  };

  const total =
    (base?.price ?? 0) + sauces.reduce((sum, s) => sum + s.price, 0);
  const vide = !base && sauces.length === 0;

  const handleSend = () => {
    if (!base) {
      alert('Choisissez au moins une base pour continuer.');
      return;
    }
    const lignes = [
      `Bonjour, je souhaite commander :`,
      `- ${base.name} (${base.price} F)`,
      ...sauces.map(s => `- Sauce ${s.name} (${s.price} F)`),
      obs.trim() ? `Note : ${obs.trim()}` : '',
      `Total estimé : ${total.toLocaleString('fr-FR')} F`,
    ].filter(Boolean);

    window.open(
      `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(lignes.join('\n'))}`,
      '_blank',
      'noopener'
    );
    setSent(true);
  };

  return (
    <section id="composer">
      <div className="wrap">
        <div className="section-head">
          <div className="eyebrow">Comme à la maison</div>
          <h2>Composez votre plat</h2>
          <p>
            Choisissez votre base, puis une ou plusieurs sauces. Le ticket se
            remplit en direct, à côté.
          </p>
        </div>

        <div className="composer">
          <div>
            <div className="step-label">
              <span className="num">1</span> Choisissez votre accompagnement
            </div>
            <div className="chip-row">
              {BASES.map(b => (
                <button
                  key={b.name}
                  className={`chip base${base?.name === b.name ? ' active' : ''}`}
                  aria-pressed={base?.name === b.name}
                  title={b.hint}
                  onClick={() => {
                    setBase(b);
                    setSent(false);
                  }}
                >
                  {b.name}
                  {b.hint && <span className="chip-hint">{b.hint}</span>}
                  <span className="px">{b.price.toLocaleString('fr-FR')}F</span>
                </button>
              ))}
            </div>

            <div className="step-label">
              <span className="num">2</span> Choisissez votre sauce
            </div>
            <div className="hint">Vous pouvez combiner deux sauces.</div>
            <div className="chip-row">
              {SAUCES.map(s => {
                const active = sauces.some(x => x.name === s.name);
                return (
                  <button
                    key={s.name}
                    className={`chip sauce${active ? ' active' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggleSauce(s)}
                  >
                    {s.name}
                    <span className="px">+{s.price}F</span>
                  </button>
                );
              })}
            </div>

            <div className="step-label">
              <span className="num">3</span> Une observation ?
            </div>
            <div className="obs-field">
              <label className="sr-only" htmlFor="obs">
                Observation
              </label>
              <input
                id="obs"
                type="text"
                placeholder="ex : sans œuf, peu pimenté..."
                value={obs}
                onChange={e => {
                  setObs(e.target.value);
                  setSent(false);
                }}
              />
            </div>
          </div>

          <div>
            <div className="ticket">
              <div className="ticket-head">
                <div className="logo">
                  la dose <span className="badge">228</span>
                </div>
                <div className="addr">
                  {CONTACT.address} · {CONTACT.phone}
                </div>
              </div>

              <div>
                {vide ? (
                  <div className="ticket-line empty">
                    Aucune sélection pour l'instant
                  </div>
                ) : (
                  <>
                    {base && (
                      <div className="ticket-line">
                        <span>{base.name}</span>
                        <span>{base.price} F</span>
                      </div>
                    )}
                    {sauces.map(s => (
                      <div className="ticket-line" key={s.name}>
                        <span>+ Sauce {s.name}</span>
                        <span>{s.price} F</span>
                      </div>
                    ))}
                    {obs.trim() && (
                      <div className="ticket-line note">
                        <span>Note : {obs.trim()}</span>
                        <span />
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="ticket-total">
                <span>Total estimé</span>
                <span className="amt">{total.toLocaleString('fr-FR')} F</span>
              </div>

              <div className="ticket-foot">
                <button className="btn btn-primary btn-block" onClick={handleSend}>
                  Envoyer la demande sur WhatsApp
                </button>
                {sent && (
                  <div className="ticket-toast">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 12l5 5L20 6" />
                    </svg>
                    Demande prête — confirmation finale par WhatsApp
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
