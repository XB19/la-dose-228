import { useState } from 'react';
import { CONTACT } from '../data';
import { supabase } from '../../lib/supabaseClient';

const TYPES = ['Anniversaire', 'Baptême', 'Mariage', 'Entreprise', 'Autre'];

export default function Traiteur() {
  const [type, setType] = useState(TYPES[0]);
  const [personnes, setPersonnes] = useState('');
  const [date, setDate] = useState('');
  const [tel, setTel] = useState('');
  const [plats, setPlats] = useState('');
  const [enCours, setEnCours] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enCours) return;

    if (!tel.trim()) {
      setErreur("Merci d'indiquer un numéro pour qu'on puisse vous répondre.");
      return;
    }

    setEnCours(true);
    setErreur(null);

    // On enregistre la demande AVANT d'ouvrir WhatsApp : si le client
    // renonce a envoyer le message, le restaurant garde quand meme la trace.
    const { error } = await supabase.from('quote_requests').insert({
      event_type: type,
      guests: personnes ? Number(personnes) : null,
      event_date: date || null,
      phone: tel.trim(),
      dishes: plats.trim() || null,
    });

    setEnCours(false);

    if (error) {
      console.error('Enregistrement de la demande impossible:', error);
      setErreur(
        `Enregistrement impossible. Vous pouvez nous joindre directement au ${CONTACT.phone}.`
      );
      return;
    }

    setEnvoye(true);

    const lignes = [
      'Bonjour, je souhaite un devis traiteur :',
      `Type d'événement : ${type}`,
      personnes && `Nombre de personnes : ${personnes}`,
      date && `Date souhaitée : ${date}`,
      `Téléphone : ${tel.trim()}`,
      plats.trim() && `Plats souhaités : ${plats.trim()}`,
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
            Décrivez votre événement, on vous recontacte avec un devis détaillé.
          </p>
          <ul className="steps-mini">
            <li>
              <strong>1. Demande</strong>Vous remplissez le formulaire ci-contre.
            </li>
            <li>
              <strong>2. Devis</strong>On vous répond par WhatsApp ou par téléphone.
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
                max="10000"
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
              <label htmlFor="tel">Téléphone *</label>
              <input
                id="tel"
                type="tel"
                required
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

          {erreur && (
            <p className="form-erreur" role="alert">
              {erreur}
            </p>
          )}

          {envoye && (
            <p className="form-succes" role="status">
              Demande bien reçue — on vous recontacte au {tel.trim()}.
            </p>
          )}

          <button className="btn btn-primary btn-block" type="submit" disabled={enCours}>
            {enCours ? 'Envoi…' : 'Demander un devis'}
          </button>
        </form>
      </div>
    </section>
  );
}
