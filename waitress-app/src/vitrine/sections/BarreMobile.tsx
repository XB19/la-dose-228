import { MessageCircle, Phone, Utensils } from 'lucide-react';
import { CONTACT } from '../data';

/**
 * Barre d'actions fixe en bas, sur mobile uniquement.
 * A Lome, l'appel et WhatsApp sont les vrais canaux de commande :
 * ils restent accessibles en permanence, sans avoir a remonter la page.
 */
export default function BarreMobile() {
  return (
    <nav className="v-barre-mobile" aria-label="Actions rapides">
      <a href={CONTACT.phoneHref}>
        <Phone aria-hidden="true" /> Appeler
      </a>
      <a href="#menu">
        <Utensils aria-hidden="true" /> La carte
      </a>
      <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer">
        <MessageCircle aria-hidden="true" /> WhatsApp
      </a>
    </nav>
  );
}
