import { CONTACT } from '../data';

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-photo" role="img" aria-label="Grillades sur braise" />
      <div className="wrap hero-inner">
        <div className="eyebrow" style={{ color: 'var(--or)' }}>
          Djidjolé · Lomé, Togo
        </div>
        <h1>
          Le goût de la maison, <span className="mark on-dark">servi comme il faut</span>.
        </h1>
        <p className="lead">
          Pâtes, sauces traditionnelles et grillades préparées chaque jour à
          Djidjolé. Commandez en ligne, on s'occupe du reste — confirmation
          directe sur WhatsApp.
        </p>

        {/* Informations essentielles au-dessus de la ligne de flottaison */}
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
          <div className="hero-fact">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
              <circle cx="12" cy="10" r="2.6" />
            </svg>
            <span>{CONTACT.address}</span>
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
            <strong>Retrait</strong>sur place à Djidjolé
          </div>
          <div>
            <strong>Paiement</strong>Espèces · Tmoney · Flooz
          </div>
        </div>
      </div>
    </section>
  );
}
