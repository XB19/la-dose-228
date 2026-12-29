import { useEffect, useState } from 'react';
import { Menu as IconeMenu, X } from 'lucide-react';

const LINKS = [
  { href: '#menu', label: 'La carte' },
  { href: '#composer', label: 'Composer un plat' },
  { href: '#weekend', label: 'Week-end' },
  { href: '#traiteur', label: 'Traiteur' },
  { href: '#contact', label: 'Contact' },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [defile, setDefile] = useState(false);

  // Transparente sur la photo du hero, blanche des qu'on descend.
  useEffect(() => {
    const maj = () => setDefile(window.scrollY > 24);
    maj();
    window.addEventListener('scroll', maj, { passive: true });
    return () => window.removeEventListener('scroll', maj);
  }, []);

  const pleine = defile || open;

  return (
    <header className={`v-nav${pleine ? ' est-pleine' : ''}`}>
      <div className="v-wrap v-nav-barre">
        <a className="v-nav-logo" href="#top" aria-label="La Dose 228 — accueil">
          {/* Le mot « dose » est blanc sur la photo, marron sur la barre blanche. */}
          <img
            src={`/images/logo/logo-barre-${pleine ? 'sombre' : 'clair'}.png`}
            alt="La Dose 228"
            width="416"
            height="240"
          />
        </a>

        <nav id="v-liens" className={`v-nav-liens${open ? ' est-ouvert' : ''}`} aria-label="Navigation principale">
          {LINKS.map(link => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="v-nav-actions">
          <a className="v-btn v-btn-plein v-btn-petit" href="#composer" onClick={() => setOpen(false)}>
            Commander
          </a>
          <button
            className="v-nav-burger"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={open}
            aria-controls="v-liens"
            onClick={() => setOpen(o => !o)}
          >
            {open ? <X aria-hidden="true" /> : <IconeMenu aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
