import { useState } from 'react';
import { DISHES, TUILES, formatPrix, type Categorie } from '../data';

export default function Menu() {
  const [filtre, setFiltre] = useState<Categorie>('Tout');

  const plats =
    filtre === 'Tout' ? DISHES : DISHES.filter(d => d.categorie === filtre);

  return (
    <section id="menu" className="section-bordered">
      <div className="wrap">
        <div className="section-head">
          <div className="eyebrow">La carte</div>
          <h2>Ce qu'on prépare tous les jours</h2>
          <p>
            Choisissez une catégorie pour filtrer la carte. Tous les prix sont
            en francs CFA.
          </p>
        </div>

        {/* Tuiles de categories : navigation visuelle en un tap */}
        <div className="cat-tiles">
          <button
            className={`cat-tile cat-tile-all${filtre === 'Tout' ? ' active' : ''}`}
            aria-pressed={filtre === 'Tout'}
            onClick={() => setFiltre('Tout')}
          >
            <span className="cat-tile-label">Tout voir</span>
          </button>

          {TUILES.map(tuile => (
            <button
              key={tuile.nom}
              className={`cat-tile${filtre === tuile.nom ? ' active' : ''}`}
              aria-pressed={filtre === tuile.nom}
              onClick={() => setFiltre(tuile.nom)}
              style={
                tuile.image
                  ? { backgroundImage: `url('${tuile.image}')` }
                  : undefined
              }
            >
              <span className="cat-tile-label">{tuile.nom}</span>
            </button>
          ))}
        </div>

        <div className="dish-grid">
          {plats.map(dish => (
            <article className="dish-card" key={dish.name}>
              {dish.thumb ? (
                <div
                  className="dish-card-photo"
                  style={{ backgroundImage: `url('${dish.thumb}')` }}
                  role="img"
                  aria-label={dish.name}
                />
              ) : (
                <div
                  className="dish-card-photo dish-card-photo-vide"
                  aria-hidden="true"
                />
              )}

              <div className="dish-card-body">
                <div className="dish-card-top">
                  <h3>{dish.name}</h3>
                  {dish.price !== undefined && (
                    <span className="dish-card-price">{formatPrix(dish.price)}</span>
                  )}
                </div>

                {dish.desc && <p>{dish.desc}</p>}

                {dish.variantes && (
                  <ul className="dish-variantes">
                    {dish.variantes.map(v => (
                      <li key={v.name}>
                        <span>{v.name}</span>
                        <span className="dish-variante-dots" />
                        <span className="dish-card-price">{formatPrix(v.price)}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {dish.tag && <span className="tag">{dish.tag}</span>}
              </div>
            </article>
          ))}
        </div>

        <p className="menu-note">
          Les sauces se servent avec l'accompagnement de votre choix —{' '}
          <a href="#composer">composez votre plat</a>.
        </p>
      </div>
    </section>
  );
}
