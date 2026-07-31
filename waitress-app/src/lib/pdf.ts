import { jsPDF } from 'jspdf';

/** Coordonnees du restaurant, reprises sur tous les documents. */
export const ETABLISSEMENT = {
  nom: 'LA DOSE 228',
  slogan: "Cuisine locale et d'ailleurs",
  adresse: 'Djidjolé, Lomé — Togo',
  telephone: '+228 96 33 49 13',
};

// Charte graphique, en composantes RVB pour jsPDF
const MARRON: [number, number, number] = [59, 20, 8];
const OR: [number, number, number] = [217, 147, 42];
const GRIS: [number, number, number] = [126, 108, 102];
const TEXTE: [number, number, number] = [44, 26, 20];

let logoCache: string | null = null;

/**
 * Le logo est charge une fois puis conserve : jsPDF veut une image encodee,
 * et la recharger a chaque document ralentirait la generation.
 */
async function chargerLogo(): Promise<string | null> {
  if (logoCache) return logoCache;
  try {
    // version compacte, deja aplatie sur le brun de la charte : le PNG
    // d'origine pesait 269 Ko et gonflait chaque devis a plus de 2 Mo,
    // ce qui coute cher a envoyer sur donnees mobiles.
    const reponse = await fetch('/images/logo/logo-pdf.jpg');
    if (!reponse.ok) return null;
    const blob = await reponse.blob();
    logoCache = await new Promise<string>((resolve, reject) => {
      const lecteur = new FileReader();
      lecteur.onload = () => resolve(lecteur.result as string);
      lecteur.onerror = reject;
      lecteur.readAsDataURL(blob);
    });
    return logoCache;
  } catch {
    // Sans logo le document reste valable : on n'empeche pas son edition.
    return null;
  }
}

/**
 * Le francais insere une espace fine insecable (U+202F) entre les milliers.
 * Ce caractere est absent de l'encodage WinAnsi : jsPDF bascule alors en
 * UTF-16 et les lecteurs affichent un carre a la place. On la ramene donc a
 * une espace ordinaire.
 */
const nombre = (n: number) =>
  n.toLocaleString('fr-FR').replace(/[  ]/g, ' ');

const fcfa = (n: number) => `${nombre(n)} F CFA`;

const dateFr = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : '—';

export interface LigneDevis {
  designation: string;
  quantite: number;
  prixUnitaire: number;
}

export interface DevisPdf {
  reference: string;
  clientNom: string;
  clientTelephone: string;
  typeEvenement?: string | null;
  dateEvenement?: string | null;
  convives?: number | null;
  lignes: LigneDevis[];
  total: number;
  notes?: string | null;
  valableJusquau?: string | null;
  redigePar?: string | null;
  creeLe?: string;
}

/**
 * En-tete commun : bandeau marron, logo a gauche, coordonnees a droite.
 * Renvoie l'ordonnee ou le contenu peut commencer.
 */
async function enTete(doc: jsPDF, largeur: number): Promise<number> {
  const hauteurBandeau = 34;

  doc.setFillColor(...MARRON);
  doc.rect(0, 0, largeur, hauteurBandeau, 'F');

  const logo = await chargerLogo();
  if (logo) {
    // le logo mesure 953x600, on conserve son rapport
    const h = 22;
    const l = (h * 953) / 600;
    doc.addImage(logo, 'JPEG', 14, (hauteurBandeau - h) / 2, l, h, undefined, 'FAST');
  } else {
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.text(ETABLISSEMENT.nom, 14, 20);
  }

  doc.setTextColor(235, 225, 205);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(ETABLISSEMENT.adresse, largeur - 14, 14, { align: 'right' });
  doc.text(ETABLISSEMENT.telephone, largeur - 14, 19.5, { align: 'right' });
  doc.text(ETABLISSEMENT.slogan, largeur - 14, 25, { align: 'right' });

  // filet dore sous le bandeau
  doc.setFillColor(...OR);
  doc.rect(0, hauteurBandeau, largeur, 1.6, 'F');

  return hauteurBandeau + 14;
}

function piedDePage(doc: jsPDF, largeur: number, hauteur: number) {
  doc.setDrawColor(225, 215, 200);
  doc.setLineWidth(0.3);
  doc.line(14, hauteur - 18, largeur - 14, hauteur - 18);

  doc.setTextColor(...GRIS);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(
    `${ETABLISSEMENT.nom} · ${ETABLISSEMENT.adresse} · ${ETABLISSEMENT.telephone}`,
    largeur / 2,
    hauteur - 12,
    { align: 'center' }
  );
}

/** Devis traiteur, au format A4. */
export async function genererDevisPdf(devis: DevisPdf): Promise<Blob> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const L = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();

  let y = await enTete(doc, L);

  // --- Titre et reference ---
  doc.setTextColor(...MARRON);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text('DEVIS', 14, y);

  doc.setFontSize(11);
  doc.setTextColor(...TEXTE);
  doc.text(devis.reference, L - 14, y, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...GRIS);
  doc.text(`Établi le ${dateFr(devis.creeLe ?? new Date().toISOString())}`, L - 14, y + 5.5, {
    align: 'right',
  });

  y += 16;

  // --- Client et evenement, en deux colonnes ---
  const colonne = (x: number, titre: string, lignes: string[]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...GRIS);
    doc.text(titre.toUpperCase(), x, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...TEXTE);
    lignes.forEach((l, i) => doc.text(l, x, y + 6 + i * 5.2));
  };

  colonne(14, 'Client', [devis.clientNom, devis.clientTelephone]);
  colonne(L / 2, 'Événement', [
    devis.typeEvenement || '—',
    devis.dateEvenement ? dateFr(devis.dateEvenement) : 'date à confirmer',
    devis.convives ? `${devis.convives} personnes` : '',
  ].filter(Boolean));

  y += 28;

  // --- Tableau des prestations ---
  const colDesignation = 14;
  const colQte = L - 78;
  const colPu = L - 56;
  const colTotal = L - 14;

  doc.setFillColor(...MARRON);
  doc.rect(14, y - 5, L - 28, 9, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('DÉSIGNATION', colDesignation + 3, y + 0.6);
  doc.text('QTÉ', colQte, y + 0.6, { align: 'right' });
  doc.text('P.U.', colPu, y + 0.6, { align: 'right' });
  doc.text('TOTAL', colTotal - 3, y + 0.6, { align: 'right' });

  y += 11;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);

  for (const ligne of devis.lignes) {
    if (y > H - 60) {
      piedDePage(doc, L, H);
      doc.addPage();
      y = 24;
    }
    const montant = ligne.quantite * ligne.prixUnitaire;
    doc.setTextColor(...TEXTE);

    // un libelle long passe a la ligne plutot que de chevaucher les colonnes
    const lignesTexte = doc.splitTextToSize(ligne.designation, colQte - colDesignation - 12);
    doc.text(lignesTexte, colDesignation + 3, y);
    doc.text(String(ligne.quantite), colQte, y, { align: 'right' });
    doc.text(nombre(ligne.prixUnitaire), colPu, y, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(nombre(montant), colTotal - 3, y, { align: 'right' });
    doc.setFont('helvetica', 'normal');

    y += Math.max(lignesTexte.length * 4.6, 6) + 3;
    doc.setDrawColor(232, 224, 210);
    doc.setLineWidth(0.2);
    doc.line(14, y - 3, L - 14, y - 3);
  }

  // --- Total ---
  y += 5;
  const largeurTotal = 76;
  doc.setFillColor(250, 243, 228);
  doc.roundedRect(L - 14 - largeurTotal, y - 6, largeurTotal, 15, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...MARRON);
  doc.text('TOTAL', L - 14 - largeurTotal + 6, y + 3);
  doc.setFontSize(13);
  doc.text(fcfa(devis.total), L - 20, y + 3, { align: 'right' });

  y += 24;

  // --- Notes ---
  if (devis.notes?.trim()) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...GRIS);
    doc.text('OBSERVATIONS', 14, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...TEXTE);
    const notes = doc.splitTextToSize(devis.notes.trim(), L - 28);
    doc.text(notes, 14, y + 6);
    y += 6 + notes.length * 4.6 + 8;
  }

  // --- Validite et signature ---
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...GRIS);
  if (devis.valableJusquau) {
    doc.text(`Devis valable jusqu'au ${dateFr(devis.valableJusquau)}.`, 14, y);
    y += 6;
  }
  doc.text(
    "Pour confirmer, renvoyez ce devis signé ou répondez par WhatsApp.",
    14,
    y
  );

  if (devis.redigePar) {
    doc.text(`Établi par ${devis.redigePar}`, 14, y + 6);
  }

  piedDePage(doc, L, H);
  return doc.output('blob');
}

export interface RecuPdf {
  table: string;
  serveuse: string;
  lignes: { nom: string; quantite: number; prix: number }[];
  total: number;
  modePaiement?: string | null;
  transactionId?: string | null;
  payeLe?: string | null;
}

/**
 * Recu d'encaissement, au format ticket (80mm de large), pour l'impression
 * thermique comme pour l'envoi au client.
 */
export async function genererRecuPdf(recu: RecuPdf): Promise<Blob> {
  const largeur = 80;
  const hauteur = 120 + recu.lignes.length * 6;
  const doc = new jsPDF({ unit: 'mm', format: [largeur, hauteur] });

  let y = 10;
  const logo = await chargerLogo();
  if (logo) {
    const l = 42;
    const h = (l * 600) / 953;
    doc.addImage(logo, 'JPEG', (largeur - l) / 2, y, l, h, undefined, 'FAST');
    y += h + 8;
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...MARRON);
    doc.text(ETABLISSEMENT.nom, largeur / 2, y, { align: 'center' });
    y += 8;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...GRIS);
  doc.text(ETABLISSEMENT.adresse, largeur / 2, y, { align: 'center' });
  doc.text(ETABLISSEMENT.telephone, largeur / 2, y + 4, { align: 'center' });
  y += 11;

  doc.setDrawColor(200, 190, 175);
  doc.setLineWidth(0.3);
  doc.line(6, y, largeur - 6, y);
  y += 6;

  doc.setTextColor(...TEXTE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Table ${recu.table}`, largeur / 2, y, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...GRIS);
  doc.text(`Servi par ${recu.serveuse}`, largeur / 2, y + 4.5, { align: 'center' });
  if (recu.payeLe) {
    doc.text(
      new Date(recu.payeLe).toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      largeur / 2,
      y + 9,
      { align: 'center' }
    );
  }
  y += 15;

  doc.line(6, y, largeur - 6, y);
  y += 6;

  doc.setFontSize(8.5);
  for (const ligne of recu.lignes) {
    doc.setTextColor(...TEXTE);
    const libelle = doc.splitTextToSize(`${ligne.quantite}x ${ligne.nom}`, largeur - 32);
    doc.text(libelle, 6, y);
    doc.text(nombre(ligne.quantite * ligne.prix), largeur - 6, y, { align: 'right' });
    y += Math.max(libelle.length * 4, 5) + 1.5;
  }

  y += 2;
  doc.line(6, y, largeur - 6, y);
  y += 7;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...MARRON);
  doc.text('TOTAL', 6, y);
  doc.text(fcfa(recu.total), largeur - 6, y, { align: 'right' });
  y += 8;

  if (recu.modePaiement) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...GRIS);
    doc.text(`Réglé en ${recu.modePaiement}`, 6, y);
    y += 4.5;
    if (recu.transactionId) {
      doc.text(`Transaction : ${recu.transactionId}`, 6, y);
      y += 4.5;
    }
  }

  y += 4;
  doc.setFontSize(8);
  doc.setTextColor(...MARRON);
  doc.text('Merci de votre visite !', largeur / 2, y, { align: 'center' });

  return doc.output('blob');
}

/**
 * Propose le document au partage natif du telephone — c'est le seul moyen
 * d'envoyer un PDF vers WhatsApp : un lien wa.me ne transporte que du texte.
 * Retombe sur un telechargement quand le partage de fichiers est indisponible
 * (ordinateurs de bureau, navigateurs anciens).
 */
export async function partagerPdf(
  blob: Blob,
  nomFichier: string,
  texte: string
): Promise<'partage' | 'telecharge'> {
  const fichier = new File([blob], nomFichier, { type: 'application/pdf' });

  if (navigator.canShare?.({ files: [fichier] })) {
    try {
      await navigator.share({ files: [fichier], text: texte });
      return 'partage';
    } catch (e) {
      // l'utilisateur a ferme le panneau de partage : on ne force rien
      if ((e as Error)?.name === 'AbortError') return 'partage';
    }
  }

  const url = URL.createObjectURL(blob);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nomFichier;
  lien.click();
  URL.revokeObjectURL(url);
  return 'telecharge';
}
