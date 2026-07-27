const ETAPES = [
  {
    idx: '01',
    titre: 'Scannez à table',
    texte: 'Le QR ouvre le menu du jour dans le navigateur, sans installation.',
  },
  {
    idx: '02',
    titre: 'Passez commande auprès de la serveuse',
    texte: 'Elle saisit directement votre choix sur son téléphone.',
  },
  {
    idx: '03',
    titre: 'Facture imprimée ou en PDF',
    texte: 'Réglez en espèces, Tmoney ou Flooz — la facture suit le mode choisi.',
  },
];

export default function Salle() {
  return (
    <section className="section-bordered">
      <div className="wrap salle">
        <div className="qr-mock">
          <div className="qr-box">
            <svg viewBox="0 0 100 100" role="img" aria-label="Exemple de QR code de table">
              <rect width="100" height="100" fill="#F5EDDC" />
              <g fill="#15100C">
                <rect x="6" y="6" width="22" height="22" />
                <rect x="12" y="12" width="10" height="10" fill="#F5EDDC" />
                <rect x="72" y="6" width="22" height="22" />
                <rect x="78" y="12" width="10" height="10" fill="#F5EDDC" />
                <rect x="6" y="72" width="22" height="22" />
                <rect x="12" y="78" width="10" height="10" fill="#F5EDDC" />
                <rect x="34" y="6" width="6" height="6" />
                <rect x="46" y="6" width="6" height="6" />
                <rect x="58" y="6" width="6" height="6" />
                <rect x="34" y="18" width="6" height="6" />
                <rect x="52" y="18" width="6" height="6" />
                <rect x="6" y="34" width="6" height="6" />
                <rect x="18" y="34" width="6" height="6" />
                <rect x="34" y="34" width="6" height="6" />
                <rect x="46" y="34" width="6" height="6" />
                <rect x="58" y="34" width="6" height="6" />
                <rect x="72" y="34" width="6" height="6" />
                <rect x="86" y="34" width="6" height="6" />
                <rect x="40" y="46" width="6" height="6" />
                <rect x="52" y="46" width="6" height="6" />
                <rect x="64" y="46" width="6" height="6" />
                <rect x="76" y="46" width="6" height="6" />
                <rect x="34" y="58" width="6" height="6" />
                <rect x="46" y="58" width="6" height="6" />
                <rect x="64" y="58" width="6" height="6" />
                <rect x="86" y="58" width="6" height="6" />
                <rect x="40" y="70" width="6" height="6" />
                <rect x="52" y="70" width="6" height="6" />
                <rect x="72" y="70" width="6" height="6" />
                <rect x="34" y="82" width="6" height="6" />
                <rect x="46" y="82" width="6" height="6" />
                <rect x="58" y="82" width="6" height="6" />
                <rect x="78" y="82" width="6" height="6" />
                <rect x="88" y="82" width="6" height="6" />
              </g>
            </svg>
          </div>
          <div className="table-num">Table n°04</div>
        </div>

        <div className="salle-list">
          <div className="eyebrow">En salle</div>
          <h2 style={{ marginBottom: '8px' }}>Un QR code, une table.</h2>
          <p style={{ color: 'var(--sourdine)', marginBottom: '24px' }}>
            Chaque table a son propre code. Il ouvre le menu à jour, avec photos
            et disponibilité — pour consulter, pas pour commander directement.
          </p>
          {ETAPES.map(etape => (
            <div className="salle-item" key={etape.idx}>
              <span className="idx">{etape.idx}</span>
              <div>
                <h3>{etape.titre}</h3>
                <p>{etape.texte}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
