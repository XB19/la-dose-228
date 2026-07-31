import { CONTACT } from '../data';

/**
 * Composition de plats plutot qu'une photo plein cadre : les cliches
 * disponibles ne depassent pas 678px de large et deviendraient flous
 * etires sur toute la largeur. Affiches en vignettes, ils restent nets.
 */
const VITRINES = [
  { image: '/images/plats/salade.jpg', nom: 'Salades', classe: 'grande' },
  { image: '/images/sauces/fetri.jpg', nom: 'Sauces du jour' },
  { image: '/images/plats/grillade.jpg', nom: 'Grillades' },
];

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="wrap hero-grille">
        <div className="hero-texte">
          <div className="eyebrow">Djidjolé · Lomé, Togo</div>
          <h1>
            Le goût de la maison,{' '}
            <span className="mark on-dark">servi comme il faut</span>.
          </h1>
          <p className="lead">
            Pâtes, sauces traditionnelles et grillades préparées chaque jour à
            Djidjolé. Commandez en ligne, on s'occupe du reste.
          </p>

          <div className="hero-facts">
            <a className="hero-fact hero-fact-link" href={CONTACT.phoneHref}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.2 2 2 0 0 1 6.5 3Z" />
              </svg>
              <span>{CONTACT.phone}</span>
            </a>
            <div className="hero-fact">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="8.5" />
                <path d="M12 7.5V12l3 1.8" />
              </svg>
              <span>{CONTACT.horaires}</span>
            </div>
          </div>

          <div className="hero-actions">
            <a className="btn btn-primary" href="#composer">
              Commander
            </a>
            <a className="btn btn-outline-light" href="#menu">
              Voir la carte
            </a>
          </div>

          <div className="hero-meta">
            <div>
              <strong>Livraison</strong>Lomé, toute zone
            </div>
            <div>
              <strong>Retrait</strong>sur place
            </div>
            <div>
              <strong>Paiement</strong>Espèces · Tmoney · Flooz
            </div>
          </div>
        </div>

        <div className="hero-vitrines" aria-hidden="true">
          {VITRINES.map(v => (
            <figure
              key={v.nom}
              className={`hero-vignette${v.classe ? ' ' + v.classe : ''}`}
              style={{ backgroundImage: `url('${v.image}')` }}
            >
              <figcaption>{v.nom}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
