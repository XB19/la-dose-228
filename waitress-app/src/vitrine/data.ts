// Contenu repris de la maquette v2 et de la bâche menu du restaurant.

export const CONTACT = {
  phone: '+228 96 33 49 13',
  phoneHref: 'tel:+22896334913',
  whatsapp: '22896334913',
  address: 'Djidjolé, Lomé — Togo',
  horaires: 'Ouvert tous les jours, 11h – 22h',
};

export interface Option {
  name: string;
  price: number;
}

export const BASES: Option[] = [
  { name: 'Pâte de maïs', price: 1000 },
  { name: 'Couscous', price: 1000 },
  { name: 'Riz', price: 1000 },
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

export type Categorie = 'Tout' | 'Pâtes & sauces' | 'Grillades' | 'Salades' | 'Boissons';

export const CATEGORIES: Categorie[] = [
  'Tout',
  'Pâtes & sauces',
  'Grillades',
  'Salades',
  'Boissons',
];

export interface Dish {
  name: string;
  desc: string;
  price: string;
  bar: 'grill' | 'pate' | 'salade' | 'sauce' | 'boisson';
  categorie: Exclude<Categorie, 'Tout'>;
  thumb?: string;
  tag?: string;
}

export const DISHES: Dish[] = [
  {
    name: 'Grillade mixte',
    desc: 'Poulet et brochettes de bœuf braisés, servis avec piment maison.',
    price: '3 500 F',
    bar: 'grill',
    categorie: 'Grillades',
    thumb: '/images/plats/grillade.jpg',
    tag: 'populaire',
  },
  {
    name: 'Salade composée',
    desc: 'Crudités de saison, œuf, thon, vinaigrette maison.',
    price: '1 500 F',
    bar: 'salade',
    categorie: 'Salades',
    thumb: '/images/plats/salade.jpg',
  },
  {
    name: 'Couscous, sauce au choix',
    desc: "Couscous vapeur, à accompagner d'une sauce parmi la sélection.",
    price: '1 500 F',
    bar: 'pate',
    categorie: 'Pâtes & sauces',
    thumb: '/images/plats/couscous.jpg',
  },
  {
    name: 'Sauce Fètri',
    desc: 'Feuilles de fètri, huile rouge, poisson fumé et crabe.',
    price: '500 F',
    bar: 'sauce',
    categorie: 'Pâtes & sauces',
    thumb: '/images/sauces/fetri.jpg',
    tag: 'sauce',
  },
  {
    name: 'Boissons fraîches',
    desc: 'Sodas, bières locales, eau minérale — servis glacés.',
    price: 'dès 500 F',
    bar: 'boisson',
    categorie: 'Boissons',
  },
];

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
