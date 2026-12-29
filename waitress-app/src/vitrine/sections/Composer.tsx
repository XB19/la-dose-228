import { useState } from 'react';
import { Check } from 'lucide-react';
import Entete from './Entete';
import { BASES, SAUCES, CONTACT, formatPrix, type Option } from '../data';

interface Props {
  base: Option | null;
  setBase: (o: Option) => void;
  sauces: Option[];
  toggleSauce: (o: Option) => void;
}

export default function Composer({ base, setBase, sauces, toggleSauce }: Props) {
  const [obs, setObs] = useState('');
  const [sent, setSent] = useState(false);
  const [erreur, setErreur] = useState(false);

  const total =
    (base?.price ?? 0) + sauces.reduce((sum, s) => sum + s.price, 0);
  const vide = !base && sauces.length === 0;

  const handleSend = () => {
    if (!base) {
      setErreur(true);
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
    <section id="composer" className="v-section v-section-douce">
      <div className="v-wrap">
        <Entete surtitre="Comme à la maison" titre="Composez votre plat">
          Un accompagnement, une ou deux sauces, et la commande part sur WhatsApp.
        </Entete>

        <div className="v-composer">
          <div className="v-composer-choix">
            <fieldset>
              <legend>Votre accompagnement</legend>
              <div className="v-choix">
                {BASES.map(b => (
                  <button
                    key={b.name}
                    type="button"
                    className="v-option"
                    aria-pressed={base?.name === b.name}
                    onClick={() => {
                      setBase(b);
                      setSent(false);
                      setErreur(false);
                    }}
                  >
                    <span className="v-option-nom">{b.name}</span>
                    {b.hint && <span className="v-option-detail">{b.hint}</span>}
                    <span className="v-option-prix">{formatPrix(b.price)}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>
                Votre sauce <small>deux au maximum, {formatPrix(SAUCES[0].price)} chacune</small>
              </legend>
              <div className="v-filtres v-filtres-replies">
                {SAUCES.map(s => (
                  <button
                    key={s.name}
                    type="button"
                    className="v-pastille"
                    aria-pressed={sauces.some(x => x.name === s.name)}
                    onClick={() => {
                      toggleSauce(s);
                      setSent(false);
                    }}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="v-champ">
              <label htmlFor="obs">Une précision ?</label>
              <input
                id="obs"
                className="v-saisie"
                type="text"
                placeholder="ex : sans œuf, peu pimenté…"
                value={obs}
                onChange={e => {
                  setObs(e.target.value);
                  setSent(false);
                }}
              />
            </div>
          </div>

          <div className="v-recap">
            <h3>Votre commande</h3>

            {vide ? (
              <p className="v-recap-vide">Choisissez un accompagnement pour commencer.</p>
            ) : (
              <ul>
                {base && (
                  <li>
                    <span>{base.name}</span>
                    <span>{formatPrix(base.price)}</span>
                  </li>
                )}
                {sauces.map(s => (
                  <li key={s.name}>
                    <span>Sauce {s.name}</span>
                    <span>{formatPrix(s.price)}</span>
                  </li>
                ))}
              </ul>
            )}
            {obs.trim() && <p className="v-recap-note">{obs.trim()}</p>}

            <div className="v-recap-total">
              <span>Total estimé</span>
              <strong>{formatPrix(total)}</strong>
            </div>

            {erreur && !base && (
              <p className="v-message v-message-erreur" role="alert">
                Choisissez d'abord un accompagnement.
              </p>
            )}
            <button className="v-btn v-btn-plein v-btn-large" onClick={handleSend}>
              Commander sur WhatsApp
            </button>
            {sent && (
              <p className="v-message v-message-succes" role="status">
                <Check aria-hidden="true" /> Demande prête, à confirmer sur WhatsApp.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
