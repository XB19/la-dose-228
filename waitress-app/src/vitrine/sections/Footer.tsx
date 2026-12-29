import { CONTACT } from '../data';

export default function Footer() {
  return (
    <footer id="contact" className="v-pied">
      <div className="v-wrap">
        {/* Arrive en bas de page, on doit pouvoir commander sans remonter. */}
        <div className="v-pied-appel">
          <div>
            <h2>Une faim de maison&nbsp;?</h2>
            <p>Appelez-nous, on prépare pendant que vous arrivez.</p>
          </div>
          <div className="v-pied-actions">
            <a className="v-btn v-btn-plein" href={CONTACT.phoneHref}>
              {CONTACT.phone}
            </a>
            <a
              className="v-btn v-btn-contour"
              href={`https://wa.me/${CONTACT.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
          </div>
        </div>

        <div className="v-pied-grille">
          <div className="v-pied-marque">
            <img src="/images/logo/logo-footer.png" alt="La Dose 228" />
            <p>
              Restaurant familial à Djidjolé, Lomé. Pâtes, sauces
              traditionnelles, grillades et spécialités du week-end, préparées
              chaque jour.
            </p>
          </div>

          <div>
            <h3>Restaurant</h3>
            <ul>
              <li>
                <a href="#menu">La carte</a>
              </li>
              <li>
                <a href="#weekend">Spécialités week-end</a>
              </li>
              <li>
                <a href="#traiteur">Traiteur &amp; devis</a>
              </li>
            </ul>
          </div>

          <div>
            <h3>Infos pratiques</h3>
            <ul>
              <li>{CONTACT.address}</li>
              <li>{CONTACT.horaires}</li>
              <li>Livraison &amp; retrait</li>
            </ul>
          </div>

          <div>
            <h3>Contact</h3>
            <ul>
              <li>
                <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${CONTACT.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="v-pied-bas">
          <span>© {new Date().getFullYear()} La Dose 228 — Djidjolé, Lomé</span>
          <a href="/service">Espace serveuses</a>
        </div>
      </div>
    </footer>
  );
}
