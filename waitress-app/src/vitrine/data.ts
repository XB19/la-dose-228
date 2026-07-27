// Carte reprise de la bache menu du restaurant.
// Sauf mention contraire, les prix proviennent directement de la bache.

export const CONTACT = {
  phone: '+228 96 33 49 13',
  phoneHref: 'tel:+22896334913',
  whatsapp: '22896334913',
  address: 'Djidjolé, Lomé — Togo',
  horaires: 'Tous les jours, 11h – 22h',
  tagline: "Cuisine locale et d'ailleurs",
};

export interface Option {
  name: string;
  price: number;
  hint?: string;
}

/** Accompagnements de la bache : Akoumé (Épo, Éma, Éwor), Riz, Foufou. */
export const BASES: Option[] = [
  { name: 'Akoumé', price: 1000, hint: 'Épo · Éma · Éwor' },
  { name: 'Riz', price: 1000 },
  { name: 'Foufou', price: 1000 },
  { name: 'Couscous', price: 1000, hint: 'avec petits pois' },
];

export const SAUCES: Option[] = [
  { name: 'Adémè', price: 500 },
  { name: 'Fètri', price: 500 },
  { name: 'Gboma', price: 500 },
  { name: 'Gnatou', price: 500 },
  { name: 'Kodoro', price: 500 },
  { name: 'Aloma', price: 500 },
  { name: 'Esrou', price: 500 },
];

export const MAX_SAUCES = 2;

export type Categorie =
  | 'Tout'
  | 'Spaghettis'
  | 'Salades'
  | 'Sauces'
  | 'Grillades'
  | 'Boissons';

export interface CategorieTuile {
  nom: Exclude<Categorie, 'Tout'>;
  image?: string;
}

export const TUILES: CategorieTuile[] = [
  { nom: 'Spaghettis', image: '/images/plats/spaghetti.jpg' },
  { nom: 'Salades', image: '/images/plats/salade.jpg' },
  { nom: 'Sauces', image: '/images/sauces/fetri.jpg' },
  { nom: 'Grillades', image: '/images/plats/grillade.jpg' },
  { nom: 'Boissons' },
];

export interface Dish {
  name: string;
  desc?: string;
  /** Nombre en FCFA, ou libelle libre quand le prix depend du choix. */
  price: number | string;
  categorie: Exclude<Categorie, 'Tout'>;
  thumb?: string;
  tag?: string;
}

export const DISHES: Dish[] = [
  // --- Spaghettis ---
  {
    name: 'Spaghettis',
    price: 1200,
    categorie: 'Spaghettis',
    thumb: '/images/plats/spaghetti.jpg',
  },
  {
    name: 'Spaghettis blancs',
    price: 1500,
    categorie: 'Spaghettis',
    thumb: '/images/plats/spaghetti.jpg',
  },
  {
    name: 'Spaghettis bolognaise',
    desc: 'Sauce tomate mijotée à la viande.',
    price: 2000,
    categorie: 'Spaghettis',
    thumb: '/images/plats/spaghetti.jpg',
    tag: 'populaire',
  },

  // --- Salades ---
  {
    name: 'Salade classique',
    price: 1500,
    categorie: 'Salades',
    thumb: '/images/plats/salade.jpg',
  },
  {
    name: 'Salade aux boulettes de bœuf',
    price: 2000,
    categorie: 'Salades',
    thumb: '/images/plats/salade.jpg',
  },
  {
    name: 'Salade spéciale Dose 228',
    price: 2500,
    categorie: 'Salades',
    thumb: '/images/plats/salade.jpg',
    tag: 'spécialité',
  },

  // --- Sauces, servies avec l'accompagnement au choix ---
  {
    name: 'Sauce au choix + accompagnement',
    desc: "Adémè, Fètri, Gboma, Gnatou, Kodoro, Aloma ou Esrou — avec akoumé, riz, foufou ou couscous.",
    price: 'à composer',
    categorie: 'Sauces',
    thumb: '/images/sauces/fetri.jpg',
  },
  {
    name: 'Couscous, sauce au choix',
    desc: "Couscous et petits pois, à accompagner d'une sauce.",
    price: 'à composer',
    categorie: 'Sauces',
    thumb: '/images/plats/couscous.jpg',
  },

  // --- Prix absents de la bache : a confirmer avec le restaurant ---
  {
    name: 'Grillade mixte',
    desc: 'Poulet et brochettes de bœuf braisés, servis avec piment maison.',
    price: 3500,
    categorie: 'Grillades',
    thumb: '/images/plats/grillade.jpg',
  },
  {
    name: 'Boissons fraîches',
    desc: 'Sodas, bières locales, eau minérale — servis glacés.',
    price: 'dès 500 F',
    categorie: 'Boissons',
  },
];

export const ACCOMPAGNEMENTS = ['Akoumé (Épo, Éma, Éwor)', 'Riz', 'Foufou'];

export interface Specialite {
  name: string;
  desc: string;
  image: string;
}

export const WEEKEND: Specialite[] = [
  {
    name: 'Sauce Arachide',
    desc: "Pâte d'arachide, viande de bœuf, épices douces.",
    image: '/images/weekend/arachide.jpg',
  },
  {
    name: 'Dékou',
    desc: 'Spécialité mijotée, servie bien chaude.',
    image: '/images/weekend/dekou.jpg',
  },
  {
    name: 'Gbolan',
    desc: 'Recette traditionnelle du dimanche en famille.',
    image: '/images/weekend/gbolan.jpg',
  },
  {
    name: 'Khom',
    desc: 'Sauce verte parfumée, à base de feuilles fraîches.',
    image: '/images/weekend/khom.jpg',
  },
];

/** Formate un prix : nombre -> "1 200 F", texte -> tel quel. */
export const formatPrix = (p: number | string) =>
  typeof p === 'number' ? `${p.toLocaleString('fr-FR')} F` : p;
