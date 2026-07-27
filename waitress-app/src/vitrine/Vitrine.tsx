import Nav from './sections/Nav';
import Hero from './sections/Hero';
import Composer from './sections/Composer';
import Menu from './sections/Menu';
import Weekend from './sections/Weekend';
import Traiteur from './sections/Traiteur';
import Salle from './sections/Salle';
import Livraison from './sections/Livraison';
import Footer from './sections/Footer';
import BarreMobile from './sections/BarreMobile';
import { CONTACT } from './data';
import './vitrine.css';

export default function Vitrine() {
  return (
    <div className="vitrine">
      <Nav />
      <div className="motif-strip" />
      <Hero />
      <div className="motif-strip" />

      <main>
        <Composer />
        <Menu />
        <Weekend />
        <div className="motif-strip" />
        <Traiteur />
        <Salle />
        <Livraison />
      </main>

      <div className="motif-strip" />
      <Footer />

      <a
        className="wa-float"
        href={`https://wa.me/${CONTACT.whatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Nous écrire sur WhatsApp"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 5h16v11H8l-4 4V5Z" />
        </svg>
      </a>

      <BarreMobile />
    </div>
  );
}
