import { useEffect, useState } from 'react';
import { ArrowRight, Clock, MapPin, PartyPopper, Pause, Phone, Play, Utensils } from 'lucide-react';
import { BASES, CONTACT, SAUCES, TYPES_EVENEMENT, type Option } from '../data';

/**
 * Chaque plat a sa photo et sa phrase. Les originaux (`image`) sont trop
 * petits pour remplir un ecran d'ordinateur : le plat y est montre a droite,
 * a une taille naturelle (`grande`), et la meme photo floutee le prolonge
 * sur toute la largeur.
 */
const PLATS = [
  {
    nom: 'Sauces',
    image: '/images/sauces/fetri.jpg',
    grande: '/images/hero/sauces.webp',
    titre: 'Le goût de la maison,',
    accent: 'servi comme il faut',
    texte: 'Sept sauces, à marier avec votre accompagnement.',
  },
  {
    nom: 'Spaghettis',
    image: '/images/plats/spaghetti.jpg',
    grande: '/images/hero/spaghettis.webp',
    titre: 'Des spaghettis',
    accent: 'à votre façon',
    texte: 'Nature, blancs ou à la bolognaise.',
  },
  {
    nom: 'Grillades',
    image: '/images/plats/grillade.jpg',
    grande: '/images/hero/grillades.webp',
    titre: 'Ça braise,',
    accent: 'ça sent bon',
    texte: 'Poulet et brochettes de bœuf, servis avec piment maison.',
  },
  {
    nom: 'Salades',
    image: '/images/plats/salade.jpg',
    grande: '/images/hero/salades.webp',
    titre: 'Du frais,',
    accent: 'du croquant',
    texte: 'Classique, aux boulettes de bœuf ou spéciale Dose 228.',
  },
  {
    nom: 'Couscous',
    image: '/images/plats/couscous.jpg',
    grande: '/images/hero/couscous.webp',
    titre: 'Un bon couscous,',
    accent: 'votre sauce',
    texte: 'Avec petits pois, et la sauce qui vous fait envie.',
  },
];

interface Props {
  base: Option | null;
  setBase: (o: Option | null) => void;
  sauces: Option[];
  setSauces: (s: Option[]) => void;
  typeEvenement: string;
  setTypeEvenement: (t: string) => void;
  personnes: string;
  setPersonnes: (p: string) => void;
}

// « Tous les jours, 11h – 22h » et « Djidjolé, Lomé — Togo » : une ligne forte,
// une ligne de detail.
const [jours, heures] = CONTACT.horaires.split(', ');
const [quartier, ville] = CONTACT.address.split(', ');

const allerA = (id: string) => document.getElementById(id)?.scrollIntoView();

export default function Hero(props: Props) {
  const [onglet, setOnglet] = useState<'plat' | 'traiteur'>('plat');
  const [actif, setActif] = useState(0);
  const [pause, setPause] = useState(false);
  // Le fond ne bouge pas pendant qu'on remplit le panneau.
  const [saisie, setSaisie] = useState(false);
  // La premiere photo se charge seule, les autres juste apres : l'accueil
  // s'affiche vite meme sur une connexion lente.
  const [toutes, setToutes] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setToutes(true), 1200);
    return () => clearTimeout(t);
  }, []);

  return (
    <section className="v-hero" id="top">
      <div className="v-hero-fond" aria-hidden="true">
        {PLATS.map((p, i) => (
          <div key={p.nom} className={`v-photo${i === actif ? ' est-active' : ''}`}>
            {(toutes || i === actif) && (
              <>
                <img className="v-photo-flou" src={p.image} alt="" />
                <picture className="v-photo-nette">
                  <source media="(min-width: 681px)" srcSet={p.grande} />
                  <img src={p.image} alt="" />
                </picture>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="v-wrap v-hero-contenu">
        {/* Les phrases sont superposees : la plus longue fixe la hauteur, le
            panneau ne saute donc pas d'une photo a l'autre. */}
        <div className="v-accroches">
          {PLATS.map((p, i) => {
            const Titre = i === 0 ? 'h1' : 'p';
            return (
              <div
                key={p.nom}
                className={`v-accroche${i === actif ? ' est-active' : ''}`}
                aria-hidden={i !== actif}
              >
                <Titre className="v-accroche-titre">
                  {p.titre}
                  <br />
                  <em>{p.accent}</em>
                </Titre>
                <p className="v-accroche-texte">{p.texte}</p>
              </div>
            );
          })}
        </div>

        <div
          className="v-panneau"
          onFocus={() => setSaisie(true)}
          onBlur={e => {
            if (!e.currentTarget.contains(e.relatedTarget)) setSaisie(false);
          }}
        >
          <div className="v-panneau-onglets">
            <button
              className="v-onglet"
              aria-pressed={onglet === 'plat'}
              onClick={() => setOnglet('plat')}
            >
              <Utensils aria-hidden="true" /> Commander un plat
            </button>
            <button
              className="v-onglet"
              aria-pressed={onglet === 'traiteur'}
              onClick={() => setOnglet('traiteur')}
            >
              <PartyPopper aria-hidden="true" /> Traiteur
            </button>
          </div>

          {onglet === 'plat' ? (
            <form
              className="v-panneau-champs"
              onSubmit={e => {
                e.preventDefault();
                allerA('composer');
              }}
            >
              <div className="v-champ">
                <label htmlFor="hero-base">Accompagnement</label>
                <select
                  id="hero-base"
                  className="v-saisie"
                  value={props.base?.name ?? ''}
                  onChange={e =>
                    props.setBase(BASES.find(b => b.name === e.target.value) ?? null)
                  }
                >
                  <option value="">Choisir…</option>
                  {BASES.map(b => (
                    <option key={b.name} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="v-champ">
                <label htmlFor="hero-sauce">Sauce</label>
                <select
                  id="hero-sauce"
                  className="v-saisie"
                  value={props.sauces[0]?.name ?? ''}
                  onChange={e =>
                    props.setSauces(SAUCES.filter(s => s.name === e.target.value))
                  }
                >
                  <option value="">Choisir…</option>
                  {SAUCES.map(s => (
                    <option key={s.name} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <button className="v-btn v-btn-plein" type="submit">
                Continuer <ArrowRight aria-hidden="true" />
              </button>
            </form>
          ) : (
            <form
              className="v-panneau-champs"
              onSubmit={e => {
                e.preventDefault();
                allerA('traiteur');
              }}
            >
              <div className="v-champ">
                <label htmlFor="hero-type">Événement</label>
                <select
                  id="hero-type"
                  className="v-saisie"
                  value={props.typeEvenement}
                  onChange={e => props.setTypeEvenement(e.target.value)}
                >
                  {TYPES_EVENEMENT.map(t => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="v-champ">
                <label htmlFor="hero-personnes">Nombre de personnes</label>
                <input
                  id="hero-personnes"
                  className="v-saisie"
                  type="number"
                  min="1"
                  max="10000"
                  placeholder="ex : 40"
                  value={props.personnes}
                  onChange={e => props.setPersonnes(e.target.value)}
                />
              </div>
              <button className="v-btn v-btn-plein" type="submit">
                Continuer <ArrowRight aria-hidden="true" />
              </button>
            </form>
          )}
        </div>

        <div className={`v-defile${pause || saisie ? ' est-en-pause' : ''}`}>
          {PLATS.map((p, i) => (
            <button
              key={p.nom}
              type="button"
              className="v-defile-plat"
              aria-label={`Voir : ${p.nom}`}
              aria-pressed={i === actif}
              onClick={() => setActif(i)}
            >
              <span className="v-defile-nom">{p.nom}</span>
              <span className="v-defile-barre">
                {/* La fin de l'animation fait avancer le carrousel : la jauge
                    et le changement de photo restent toujours synchrones. */}
                {i === actif && (
                  <span onAnimationEnd={() => setActif((i + 1) % PLATS.length)} />
                )}
              </span>
            </button>
          ))}
          <button
            type="button"
            className="v-defile-pause"
            aria-label={pause ? 'Reprendre le défilement' : 'Arrêter le défilement'}
            onClick={() => setPause(v => !v)}
          >
            {pause ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          </button>
        </div>

        {/* Bandeau pose a cheval sur le hero et la section suivante. */}
        <ul className="v-infos">
          <li>
            <Clock aria-hidden="true" />
            <div>
              <strong>{jours}</strong>
              <span>{heures}</span>
            </div>
          </li>
          <li>
            <MapPin aria-hidden="true" />
            <div>
              <strong>{quartier}</strong>
              <span>{ville}</span>
            </div>
          </li>
          <li>
            <a href={CONTACT.phoneHref}>
              <Phone aria-hidden="true" />
              <div>
                <strong>Appelez-nous</strong>
                <span>{CONTACT.phone}</span>
              </div>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
