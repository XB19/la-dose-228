import { useState } from 'react';
import { CONTACT } from '../data';

const TYPES = ['Anniversaire', 'Baptême', 'Mariage', 'Entreprise', 'Autre'];

export default function Traiteur() {
  const [type, setType] = useState(TYPES[0]);
  const [personnes, setPersonnes] = useState('');
  const [date, setDate] = useState('');
  const [tel, setTel] = useState('');
  const [plats, setPlats] = useState('');

  // Pas de backend : la demande part sur WhatsApp, pré-remplie.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lignes = [
      'Bonjour, je souhaite un devis traiteur :',
      `Type d'événement : ${type}`,
      personnes && `Nombre de personnes : ${personnes}`,
      date && `Date souhaitée : ${date}`,
      tel && `Téléphone : ${tel}`,
      plats && `Plats souhaités : ${plats}`,
    ].filter(Boolean);

    window.open(
      `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(lignes.join('\n'))}`,
      '_blank',
      'noopener'
    );
  };

  return (
    <section id="traiteur">
      <div className="wrap traiteur">
        <div className="traiteur-info">
          <div className="eyebrow">Événements</div>
          <h2>Un anniversaire, un baptême, un événement d'entreprise ?</h2>
          <p>
            Décrivez votre événement, on vous envoie un devis détaillé sur
            WhatsApp — à consulter et télécharger en PDF à tout moment.
          </p>
          <ul className="steps-mini">
            <li>
              <strong>1. Demande</strong>Vous remplissez le formulaire ci-contre.
            </li>
            <li>
              <strong>2. Devis</strong>Reçu par WhatsApp, sous forme de PDF.
            </li>
            <li>
              <strong>3. Confirmation</strong>Vous validez par échange direct.
            </li>
            <li>
              <strong>4. Jour J</strong>Suivi jusqu'à la livraison ou le retrait.
            </li>
          </ul>
        </div>

        <form className="form-card" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="field">
              <label htmlFor="type">Type d'événement</label>
              <select id="type" value={type} onChange={e => setType(e.target.value)}>
                {TYPES.map(t => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="personnes">Nombre de personnes</label>
              <input
                id="personnes"
                type="number"
                min="1"
                placeholder="ex : 40"
                value={personnes}
                onChange={e => setPersonnes(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="date">Date souhaitée</label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="tel">Téléphone</label>
              <input
                id="tel"
                type="tel"
                placeholder="+228 .."
                value={tel}
                onChange={e => setTel(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="field full">
              <label htmlFor="plats">Plats souhaités</label>
              <textarea
                id="plats"
                placeholder="ex : grillades, spaghetti, sauce arachide..."
                value={plats}
                onChange={e => setPlats(e.target.value)}
              />
            </div>
          </div>

          <button className="btn btn-primary btn-block" type="submit">
            Demander un devis
          </button>
        </form>
      </div>
    </section>
  );
}
