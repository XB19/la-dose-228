import { useState } from 'react';
import { ArrowRight, Phone } from 'lucide-react';
import Entete from './Entete';
import { CONTACT, DISHES, TUILES, formatPrix, type Categorie } from '../data';

const FILTRES: Categorie[] = ['Tout', ...TUILES.map(t => t.nom)];

export default function Menu() {
  const [filtre, setFiltre] = useState<Categorie>('Tout');

  const plats =
    filtre === 'Tout' ? DISHES : DISHES.filter(d => d.categorie === filtre);

  return (
    <section id="menu" className="v-section">
      <div className="v-wrap">
        <Entete
          surtitre="La carte"
          titre="Ce qu'on prépare tous les jours"
          lien={{ href: '#composer', label: 'Composer un plat' }}
        >
          Tous les prix sont en francs CFA.
        </Entete>

        <div className="v-filtres" role="group" aria-label="Filtrer la carte">
          {FILTRES.map(f => (
            <button
              key={f}
              className="v-pastille"
              aria-pressed={filtre === f}
              onClick={() => setFiltre(f)}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="v-plats">
          {plats.map(dish => (
            <article className="v-plat" key={dish.name}>
              <div className="v-plat-photo">
                {dish.thumb && <img src={dish.thumb} alt={dish.name} loading="lazy" />}
                {dish.tag && <span className="v-etiquette">{dish.tag}</span>}
              </div>

              <div className="v-plat-corps">
                <div className="v-plat-titre">
                  <h3>{dish.name}</h3>
                  {typeof dish.price === 'number' && (
                    <span className="v-prix">{formatPrix(dish.price)}</span>
                  )}
                </div>

                {dish.desc && <p>{dish.desc}</p>}

                {dish.variantes && (
                  <ul className="v-variantes">
                    {dish.variantes.map(v => (
                      <li key={v.name}>
                        <span>{v.name}</span>
                        <span className="v-prix">{formatPrix(v.price)}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Prix libre : il depend de la composition choisie. */}
                {typeof dish.price === 'string' && (
                  <a className="v-lien v-plat-lien" href="#composer">
                    Composer ce plat <ArrowRight aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          ))}

          {filtre === 'Tout' && (
            <aside className="v-plat-appel">
              <h3>Envie de commander de vive voix ?</h3>
              <p>Appelez-nous, on prépare pendant que vous arrivez.</p>
              <a className="v-btn v-btn-clair" href={CONTACT.phoneHref}>
                <Phone aria-hidden="true" /> {CONTACT.phone}
              </a>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
