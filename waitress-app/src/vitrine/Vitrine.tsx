import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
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
import RetourHaut from './sections/RetourHaut';
import { CONTACT, MAX_SAUCES, TYPES_EVENEMENT, type Option } from './data';
import './vitrine.css';

export default function Vitrine() {
  // Ces choix se font aussi bien dans le panneau du hero que dans leur
  // section : ils vivent ici pour que l'un pre-remplisse l'autre.
  const [base, setBase] = useState<Option | null>(null);
  const [sauces, setSauces] = useState<Option[]>([]);
  const [typeEvenement, setTypeEvenement] = useState(TYPES_EVENEMENT[0]);
  const [personnes, setPersonnes] = useState('');

  const toggleSauce = (sauce: Option) =>
    setSauces(prev => {
      if (prev.some(s => s.name === sauce.name)) {
        return prev.filter(s => s.name !== sauce.name);
      }
      // au-delà de deux sauces, la plus ancienne laisse la place
      const next = prev.length >= MAX_SAUCES ? prev.slice(1) : prev;
      return [...next, sauce];
    });

  return (
    <div className="vitrine">
      <Nav />

      <main>
        <Hero
          base={base}
          setBase={setBase}
          sauces={sauces}
          setSauces={setSauces}
          typeEvenement={typeEvenement}
          setTypeEvenement={setTypeEvenement}
          personnes={personnes}
          setPersonnes={setPersonnes}
        />
        <Menu />
        <Composer base={base} setBase={setBase} sauces={sauces} toggleSauce={toggleSauce} />
        <Weekend />
        <Traiteur
          type={typeEvenement}
          setType={setTypeEvenement}
          personnes={personnes}
          setPersonnes={setPersonnes}
        />
        <Salle />
        <Livraison />
      </main>

      <Footer />

      <a
        className="v-flottant"
        href={`https://wa.me/${CONTACT.whatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Nous écrire sur WhatsApp"
      >
        <MessageCircle aria-hidden="true" />
      </a>

      <RetourHaut />
      <BarreMobile />
    </div>
  );
}
