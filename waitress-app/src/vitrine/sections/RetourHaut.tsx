import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/** Bouton de retour en haut, visible une fois le premier ecran passe. */
export default function RetourHaut() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const maj = () => setVisible(window.scrollY > 600);
    maj();
    window.addEventListener('scroll', maj, { passive: true });
    return () => window.removeEventListener('scroll', maj);
  }, []);

  return (
    <button
      type="button"
      className={`v-retour-haut${visible ? ' est-visible' : ''}`}
      aria-label="Revenir en haut de la page"
      // Le defilement doux vient de scroll-behavior, dans vitrine.css.
      onClick={() => window.scrollTo({ top: 0 })}
    >
      <ArrowUp aria-hidden="true" />
    </button>
  );
}
