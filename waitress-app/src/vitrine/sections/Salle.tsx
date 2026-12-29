const ETAPES = [
  {
    titre: 'Scannez à table',
    texte: 'Le QR ouvre le menu du jour dans le navigateur, sans installation.',
  },
  {
    titre: 'Passez commande auprès de la serveuse',
    texte: 'Elle saisit directement votre choix sur son téléphone.',
  },
  {
    titre: 'Facture imprimée ou en PDF',
    texte: 'Réglez en espèces, Tmoney ou Flooz — la facture suit le mode choisi.',
  },
];

export default function Salle() {
  return (
    <section className="v-section">
      <div className="v-wrap v-duo v-duo-centre">
        <div className="v-qr">
          <div className="v-qr-code">
            <svg viewBox="0 0 100 100" role="img" aria-label="Exemple de QR code de table">
              <rect width="100" height="100" fill="#FFFFFF" />
              <g fill="#3B1408">
                <rect x="6" y="6" width="22" height="22" />
                <rect x="12" y="12" width="10" height="10" fill="#FFFFFF" />
                <rect x="72" y="6" width="22" height="22" />
                <rect x="78" y="12" width="10" height="10" fill="#FFFFFF" />
                <rect x="6" y="72" width="22" height="22" />
                <rect x="12" y="78" width="10" height="10" fill="#FFFFFF" />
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
          <p>Table n°04</p>
        </div>

        <div>
          <p className="v-surtitre">En salle</p>
          <h2>Un QR code, une table</h2>
          <p className="v-entete-texte">
            Chaque table a son propre code. Il ouvre le menu à jour, avec photos
            et disponibilité, pour consulter avant de commander.
          </p>
          <ol className="v-etapes">
            {ETAPES.map(etape => (
              <li key={etape.titre}>
                <strong>{etape.titre}</strong>
                {etape.texte}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
