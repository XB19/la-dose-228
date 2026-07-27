import { useState } from 'react';
import { CATEGORIES, DISHES, type Categorie } from '../data';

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
            Photos et disponibilité mises à jour chaque semaine. Un plat épuisé
            est marqué indisponible plutôt que retiré.
          </p>
        </div>

        <div className="menu-tabs">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`tab${filtre === cat ? ' active' : ''}`}
              aria-pressed={filtre === cat}
              onClick={() => setFiltre(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="menu-feature">
          <div className="menu-photo">
            <div className="menu-photo-cap">
              <div className="name">Spaghetti sauce viande</div>
              <div className="desc">
                Spaghetti maison, sauce tomate mijotée, viande effilochée.
              </div>
              <div className="price">2 000 F</div>
            </div>
          </div>

          <div className="menu-list">
            {plats.length === 0 ? (
              <div className="dish-row">
                <span />
                <div className="dish-main">
                  <div className="dish-text">
                    <p>Aucun plat dans cette catégorie pour le moment.</p>
                  </div>
                </div>
              </div>
            ) : (
              plats.map(dish => (
                <div className="dish-row" key={dish.name}>
                  <div className={`bar ${dish.bar}`} />
                  <div className="dish-main">
                    {dish.thumb && (
                      <div
                        className="thumb"
                        style={{ backgroundImage: `url('${dish.thumb}')` }}
                      />
                    )}
                    <div className="dish-text">
                      <h3>{dish.name}</h3>
                      <p>{dish.desc}</p>
                      {dish.tag && <span className="tag">{dish.tag}</span>}
                    </div>
                  </div>
                  <div className="price-col">{dish.price}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
