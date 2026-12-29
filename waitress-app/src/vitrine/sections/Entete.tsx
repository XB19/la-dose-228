import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';

interface Props {
  surtitre: string;
  titre: string;
  children?: ReactNode;
  lien?: { href: string; label: string };
}

/** En-tete commun aux sections : surtitre, titre, phrase, lien a droite. */
export default function Entete({ surtitre, titre, children, lien }: Props) {
  return (
    <div className="v-entete">
      <div>
        <p className="v-surtitre">{surtitre}</p>
        <h2>{titre}</h2>
        {children && <p className="v-entete-texte">{children}</p>}
      </div>
      {lien && (
        <a className="v-lien" href={lien.href}>
          {lien.label} <ArrowRight aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
