export default function Livraison() {
  return (
    <section className="livraison">
      <div className="wrap">
        <div className="section-head">
          <div className="eyebrow">Pratique</div>
          <h2>Livraison, retrait &amp; paiement</h2>
        </div>
      </div>

      <div className="liv-grid">
        <div className="liv-card">
          <div className="icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="5.5" cy="17.5" r="2.5" />
              <circle cx="18.5" cy="17.5" r="2.5" />
              <path d="M5.5 17.5h4l2-5h4l2 3h2.5" />
              <path d="M9 12h4l1.5-3H17" />
            </svg>
          </div>
          <h3>Livraison à Lomé</h3>
          <p>Toutes zones desservies. Frais calculés selon la distance depuis Djidjolé.</p>
        </div>

        <div className="liv-card">
          <div className="icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 11.5 12 5l8 6.5" />
              <path d="M6 10v9h12v-9" />
              <path d="M10 19v-5h4v5" />
            </svg>
          </div>
          <h3>Retrait sur place</h3>
          <p>Votre commande vous attend au restaurant, à l'heure convenue.</p>
        </div>

        <div className="liv-card">
          <div className="icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="6" width="18" height="13" rx="1.5" />
              <path d="M3 10h18" />
              <path d="M7 14.5h4" />
            </svg>
          </div>
          <h3>Paiement flexible</h3>
          <p>Choisissez au moment de la confirmation.</p>
          <div className="pay-badges">
            <span className="pay-badge">Espèces</span>
            <span className="pay-badge">Tmoney</span>
            <span className="pay-badge">Flooz</span>
          </div>
        </div>
      </div>
    </section>
  );
}
