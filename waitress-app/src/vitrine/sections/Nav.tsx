import { useState } from 'react';

const LINKS = [
  { href: '#menu', label: 'Menu' },
  { href: '#composer', label: 'Composez votre plat' },
  { href: '#weekend', label: 'Week-end' },
  { href: '#traiteur', label: 'Traiteur' },
  { href: '#contact', label: 'Contact' },
];

export default function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="nav">
      <div className="nav-inner">
        <a className="logo" href="#top">
          la dose <span className="badge">228</span>
        </a>

        <nav className={`nav-links${open ? ' open' : ''}`}>
          {LINKS.map(link => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav-cta">
          <a className="btn btn-primary btn-sm" href="#composer">
            Commander
          </a>
          <button
            className="burger"
            aria-label="Ouvrir le menu"
            aria-expanded={open}
            onClick={() => setOpen(o => !o)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
