import Entete from './Entete';
import { CONTACT, WEEKEND } from '../data';

export default function Weekend() {
  return (
    <section id="weekend" className="v-section">
      <div className="v-wrap">
        <Entete
          surtitre="Rien que le week-end"
          titre="Spécialités du samedi et du dimanche"
          lien={{ href: CONTACT.phoneHref, label: 'Réserver par téléphone' }}
        >
          Préparées en quantité limitée. Mieux vaut réserver avant de passer.
        </Entete>

        <div className="v-weekend">
          {WEEKEND.map(item => (
            <article className="v-affiche" key={item.name}>
              <img src={item.image} alt={item.name} loading="lazy" />
              <div className="v-affiche-texte">
                <h3>{item.name}</h3>
                <p>{item.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
