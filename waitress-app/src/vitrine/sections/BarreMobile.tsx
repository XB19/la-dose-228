import { CONTACT } from '../data';

/**
 * Barre d'actions fixe en bas, sur mobile uniquement.
 * A Lome, l'appel et WhatsApp sont les vrais canaux de commande :
 * ils restent accessibles en permanence, sans avoir a remonter la page.
 */
export default function BarreMobile() {
  return (
    <nav className="barre-mobile" aria-label="Actions rapides">
      <a className="barre-mobile-item" href={CONTACT.phoneHref}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.2 2 2 0 0 1 6.5 3Z" />
        </svg>
        Appeler
      </a>

      <a className="barre-mobile-item" href="#menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 6h16M4 12h16M4 18h10" />
        </svg>
        La carte
      </a>

      <a
        className="barre-mobile-item barre-mobile-item-wa"
        href={`https://wa.me/${CONTACT.whatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 5h16v11H8l-4 4V5Z" />
        </svg>
        WhatsApp
      </a>
    </nav>
  );
}
