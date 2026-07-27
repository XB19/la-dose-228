import { WEEKEND } from '../data';

export default function Weekend() {
  return (
    <section id="weekend" className="weekend">
      <div className="weekend-photo" role="img" aria-label="Braises et fumée" />
      <div className="wrap">
        <div className="section-head">
          <span className="weekend-badge">Rien que le week-end</span>
          <h2>Spécialités du samedi et du dimanche</h2>
          <p>
            Une carte à part, préparée en quantité limitée. Mieux vaut réserver
            avant de passer.
          </p>
        </div>

        <div className="weekend-grid">
          {WEEKEND.map(item => (
            <article className="we-card" key={item.name}>
              <div
                className="we-card-photo"
                style={{ backgroundImage: `url('${item.image}')` }}
                role="img"
                aria-label={item.name}
              />
              <div className="we-card-body">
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
