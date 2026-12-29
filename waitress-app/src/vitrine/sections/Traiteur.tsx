import { useState } from 'react';
import { CONTACT, TYPES_EVENEMENT } from '../data';
import { supabase } from '../../lib/supabaseClient';

interface Props {
  type: string;
  setType: (t: string) => void;
  personnes: string;
  setPersonnes: (p: string) => void;
}

export default function Traiteur({ type, setType, personnes, setPersonnes }: Props) {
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
    <section id="traiteur" className="v-section v-section-douce">
      <div className="v-wrap v-duo">
        <div>
          <p className="v-surtitre">Traiteur</p>
          <h2>Un anniversaire, un baptême, un événement d'entreprise ?</h2>
          <p className="v-entete-texte">
            Décrivez votre événement, on vous recontacte avec un devis détaillé.
          </p>
          <ol className="v-etapes">
            <li>
              <strong>Demande</strong>Vous remplissez le formulaire.
            </li>
            <li>
              <strong>Devis</strong>On vous répond par WhatsApp ou par téléphone.
            </li>
            <li>
              <strong>Confirmation</strong>Vous validez par échange direct.
            </li>
            <li>
              <strong>Jour J</strong>Suivi jusqu'à la livraison ou le retrait.
            </li>
          </ol>
        </div>

        <form className="v-formulaire" onSubmit={handleSubmit}>
          <div className="v-champ">
            <label htmlFor="type">Type d'événement</label>
            <select id="type" className="v-saisie" value={type} onChange={e => setType(e.target.value)}>
              {TYPES_EVENEMENT.map(t => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="v-champ">
            <label htmlFor="personnes">Nombre de personnes</label>
            <input
              className="v-saisie"
              id="personnes"
              type="number"
              min="1"
              max="10000"
              placeholder="ex : 40"
              value={personnes}
              onChange={e => setPersonnes(e.target.value)}
            />
          </div>

          <div className="v-champ">
            <label htmlFor="date">Date souhaitée</label>
            <input
              className="v-saisie"
              id="date"
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </div>
          <div className="v-champ">
            <label htmlFor="tel">Téléphone *</label>
            <input
              className="v-saisie"
              id="tel"
              type="tel"
              required
              placeholder="+228 .."
              value={tel}
              onChange={e => setTel(e.target.value)}
            />
          </div>

          <div className="v-champ v-champ-large">
            <label htmlFor="plats">Plats souhaités</label>
            <textarea
              className="v-saisie"
              id="plats"
              placeholder="ex : grillades, spaghetti, sauce arachide..."
              value={plats}
              onChange={e => setPlats(e.target.value)}
            />
          </div>

          {erreur && (
            <p className="v-message v-message-erreur" role="alert">
              {erreur}
            </p>
          )}

          {envoye && (
            <p className="v-message v-message-succes" role="status">
              Demande bien reçue — on vous recontacte au {tel.trim()}.
            </p>
          )}

          <button className="v-btn v-btn-plein v-btn-large" type="submit" disabled={enCours}>
            {enCours ? 'Envoi…' : 'Demander un devis'}
          </button>
        </form>
      </div>
    </section>
  );
}
