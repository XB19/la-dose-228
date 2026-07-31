import { CONTACT } from '../data';

export default function Footer() {
  return (
    <footer id="contact">
      <div className="wrap">
        {/* Derniere accroche : arrive en bas de page, on doit pouvoir
            commander sans remonter. */}
        <div className="foot-cta">
          <div>
            <h2>Une faim de maison&nbsp;?</h2>
            <p>Appelez-nous, on prépare pendant que vous arrivez.</p>
          </div>
          <div className="foot-cta-actions">
            <a className="btn btn-primary" href={CONTACT.phoneHref}>
              {CONTACT.phone}
            </a>
            <a
              className="btn btn-outline-light"
              href={`https://wa.me/${CONTACT.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
          </div>
        </div>

        <div className="foot-grid">
          <div className="foot-brand">
            <img className="foot-logo" src="/images/logo/logo-footer.png" alt="La Dose 228" />
            <p>
              Restaurant familial à Djidjolé, Lomé. Pâtes, sauces
              traditionnelles, grillades et spécialités du week-end, préparées
              chaque jour.
            </p>
          </div>

          <div>
            <h4>Restaurant</h4>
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
            <h4>Infos pratiques</h4>
            <ul>
              <li>{CONTACT.address}</li>
              <li>{CONTACT.horaires}</li>
              <li>Livraison &amp; retrait</li>
            </ul>
          </div>

          <div>
            <h4>Contact</h4>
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

        <div className="foot-bottom">
          <span>© {new Date().getFullYear()} La Dose 228 — Djidjolé, Lomé</span>
          <a href="/service">Espace serveuses</a>
        </div>
      </div>
    </footer>
  );
}
