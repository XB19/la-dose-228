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
        <div className="hero-actions">
          <a className="btn btn-primary" href="#menu">
            Voir le menu
          </a>
          <a className="btn btn-outline-light" href="#composer">
            Composer mon plat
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
