import { Bike, Store, Wallet } from 'lucide-react';
import Entete from './Entete';

export default function Livraison() {
  return (
    <section className="v-section v-section-douce">
      <div className="v-wrap">
        <Entete surtitre="Pratique" titre="Livraison, retrait et paiement" />

        <div className="v-pratique">
          <div>
            <Bike aria-hidden="true" />
            <h3>Livraison à Lomé</h3>
            <p>Toutes zones desservies. Frais calculés selon la distance depuis Djidjolé.</p>
          </div>
          <div>
            <Store aria-hidden="true" />
            <h3>Retrait sur place</h3>
            <p>Votre commande vous attend au restaurant, à l'heure convenue.</p>
          </div>
          <div>
            <Wallet aria-hidden="true" />
            <h3>Paiement flexible</h3>
            <p>Espèces, Tmoney ou Flooz : choisissez au moment de la confirmation.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
