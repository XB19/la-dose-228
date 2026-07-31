/**
 * Formatage des montants, partage par l'application et les documents.
 *
 * Le francais separe les milliers par une espace fine insecable (U+202F).
 * Elle est si etroite qu'elle se confond avec l'absence de separateur, et
 * toutes les polices ne la portent pas — dans les PDF, jsPDF bascule meme en
 * UTF-16 et les lecteurs affichent un carre. On la ramene donc partout a une
 * espace ordinaire, insecable pour que le montant ne se coupe pas en fin de
 * ligne.
 */
export const nombre = (n: number) =>
  n.toLocaleString('fr-FR').replace(/[  ]/g, ' ');

/** Montant en francs CFA, forme courte. */
export const fcfa = (n: number) => `${nombre(n)} F`;

/** Montant en francs CFA, forme longue pour les documents. */
export const fcfaLong = (n: number) => `${nombre(n)} F CFA`;
