import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, MENU } from '../store';
import type { MenuItem, OrderItem } from '../store';
import { ArrowLeft, Plus, Minus, ShoppingBag, X, Send } from 'lucide-react';

export default function Order() {
  const navigate = useNavigate();
  const { saveInvoice, currentUser } = useStore();
  const [table, setTable] = useState('');
  const [items, setItems] = useState<OrderItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  
  // Base configuration state
  const [activeBase, setActiveBase] = useState<MenuItem | null>(null);
  const [selectedSauces, setSelectedSauces] = useState<MenuItem[]>([]);
  const [showComposer, setShowComposer] = useState(false);
  const [notes, setNotes] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const champTable = useRef<HTMLInputElement>(null);

  const bases = MENU.filter(m => m.type === 'base');
  const sauces = MENU.filter(m => m.type === 'sauce');
  const plats = MENU.filter(m => m.type === 'plat');
  const boissons = MENU.filter(m => m.type === 'boisson');

  const addSimpleItem = (item: MenuItem) => {
    setItems(prev => {
      const exists = prev.find(i => i.menuItemId === item.id);
      if (exists) {
        return prev.map(i => i.menuItemId === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { id: Date.now().toString(), menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  /** Quantite deja commandee pour un article simple, 0 s'il n'y est pas. */
  const quantiteDe = (menuItemId: string) =>
    items.find(i => i.menuItemId === menuItemId)?.quantity ?? 0;

  /** Retire une unite d'un article simple depuis la liste des boissons. */
  const retirerUn = (menuItemId: string) => {
    setItems(prev =>
      prev
        .map(i => (i.menuItemId === menuItemId ? { ...i, quantity: i.quantity - 1 } : i))
        .filter(i => i.quantity > 0)
    );
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems(prev => prev.map(i => {
      if (i.id === id) {
        const newQ = i.quantity + delta;
        return newQ > 0 ? { ...i, quantity: newQ } : i;
      }
      return i;
    }).filter(i => i.quantity > 0));
  };

  const handleOpenComposer = (base: MenuItem) => {
    setActiveBase(base);
    setSelectedSauces([]);
    setNotes('');
    setShowComposer(true);
  };

  const toggleSauce = (sauce: MenuItem) => {
    setSelectedSauces(prev => {
      if (prev.find(s => s.id === sauce.id)) {
        return prev.filter(s => s.id !== sauce.id);
      }
      if (prev.length >= 2) {
        const newArr = [...prev];
        newArr.shift();
        return [...newArr, sauce];
      }
      return [...prev, sauce];
    });
  };

  const confirmComposed = () => {
    if (!activeBase) return;
    const price = activeBase.price + selectedSauces.reduce((sum, s) => sum + s.price, 0);
    const name = `${activeBase.name} + ${selectedSauces.map(s => s.name).join(' & ')}`;
    
    setItems(prev => [...prev, {
      id: Date.now().toString(),
      menuItemId: activeBase.id,
      name,
      price,
      quantity: 1,
      sauces: selectedSauces,
      notes
    }]);
    setShowComposer(false);
  };

  const total = items.reduce((sum, i) => sum + (i.price * i.quantity), 0);

  const handleSave = async () => {
    // Le message s'affiche dans le panier, la ou se trouve le bouton : une
    // alerte obligeait a la fermer puis a retrouver le champ derriere le panier.
    if (items.length === 0) {
      setErreur('Ajoutez au moins un article avant d’envoyer la commande.');
      return;
    }
    if (!table.trim()) {
      setErreur('Indiquez le numéro de la table.');
      champTable.current?.focus();
      return;
    }

    setErreur(null);
    setEnvoi(true);
    const inv = {
      id: crypto.randomUUID(),
      table: table.trim(),
      waitress: currentUser || 'Serveuse',
      items,
      total,
      status: 'pending' as const,
      createdAt: new Date().toISOString()
    };
    await saveInvoice(inv);
    navigate('/service/home');
  };

  return (
    <div style={{ paddingBottom: '100px' }} className="animate-fade">
      <header style={{ padding: '20px 24px', background: 'var(--bg-card)', position: 'sticky', top: 0, zIndex: 10, borderBottom: '1px solid var(--color-creme-fonce)', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button onClick={() => navigate('/service/home')} style={{ padding: '8px', marginLeft: '-8px' }}>
          <ArrowLeft size={24} />
        </button>
        <h1 style={{ fontSize: '20px', flex: 1 }}>Nouvelle Commande</h1>
        <div style={{ position: 'relative' }} onClick={() => setShowCart(true)}>
          <ShoppingBag size={24} />
          {items.length > 0 && (
            <span style={{ position: 'absolute', top: -6, right: -6, background: 'var(--color-rouge)', color: 'white', fontSize: '10px', width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
              {items.reduce((s,i) => s + i.quantity, 0)}
            </span>
          )}
        </div>
      </header>

      <div style={{ padding: '24px' }}>
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '14px', color: 'var(--color-texte-muted)' }}>Numéro de table</label>
          <input type="text" placeholder="Ex: 04" value={table} onChange={e => setTable(e.target.value)} style={{ fontSize: '18px', fontWeight: 'bold' }} />
        </div>

        <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>Plats simples</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '32px' }}>
          {plats.map(p => {
            const q = quantiteDe(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => addSimpleItem(p)}
                className={`plat-vignette${q > 0 ? ' active' : ''}`}
              >
                {/* La pastille dit que le plat est deja sur la commande. */}
                {q > 0 && <span className="plat-compte">{q}</span>}
                <span className="plat-nom">{p.name}</span>
                <span className="plat-prix">{p.price} F</span>
              </button>
            );
          })}
        </div>

        <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>Composer (Pâte, Riz...)</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '32px' }}>
          {bases.map(b => (
            <div key={b.id} onClick={() => handleOpenComposer(b)} className="card" style={{ cursor: 'pointer', padding: '16px', background: 'var(--color-or)', color: 'var(--color-marron-fonce)', border: 'none' }}>
              <div style={{ fontWeight: 600, fontSize: '14px' }}>{b.name}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', marginTop: '8px' }}>{b.price} F</div>
            </div>
          ))}
        </div>

        <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>Boissons</h2>
        {/* Liste compacte : au bar on ajoute vite, et il faut voir d'un coup
            d'oeil combien de chaque boisson sont deja sur la commande. */}
        <div className="boissons">
          {boissons.map(b => {
            const q = quantiteDe(b.id);
            return (
              <div key={b.id} className={`boisson${q > 0 ? ' active' : ''}`}>
                <div className="boisson-nom">
                  {b.name}
                  <span className="boisson-prix">{b.price} F</span>
                </div>

                {q > 0 ? (
                  <div className="boisson-compteur">
                    <button
                      type="button"
                      onClick={() => retirerUn(b.id)}
                      aria-label={`Retirer un ${b.name}`}
                    >
                      <Minus size={16} />
                    </button>
                    <span className="boisson-quantite">{q}</span>
                    <button
                      type="button"
                      onClick={() => addSimpleItem(b)}
                      aria-label={`Ajouter un ${b.name}`}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="boisson-ajout"
                    onClick={() => addSimpleItem(b)}
                    aria-label={`Ajouter ${b.name}`}
                  >
                    <Plus size={18} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Recapitulatif permanent : la commande se construit au fur et a mesure,
          il n'y a rien a « valider » pour qu'un article y entre. */}
      {items.length > 0 && !showCart && !showComposer && (
        <button
          type="button"
          className="recap-barre"
          onClick={() => setShowCart(true)}
        >
          <span className="recap-gauche">
            <span className="recap-pastille">
              {items.reduce((s, i) => s + i.quantity, 0)}
            </span>
            <span>
              article{items.reduce((s, i) => s + i.quantity, 0) > 1 ? 's' : ''} dans la
              commande
            </span>
          </span>
          <span className="recap-total">{total.toLocaleString()} F</span>
        </button>
      )}

      {/* COMPOSER OVERLAY */}
      <div className={`bottom-sheet-overlay ${showComposer ? 'open' : ''}`} onClick={() => setShowComposer(false)} />
      <div className={`bottom-sheet ${showComposer ? 'open' : ''}`} style={{ height: '80vh', display: 'flex', flexDirection: 'column' }}>
        <div className="flex-between" style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px' }}>Avec quelle sauce ?</h2>
          <button onClick={() => setShowComposer(false)}><X size={24} /></button>
        </div>
        <p style={{ fontSize: '14px', color: 'var(--color-texte-muted)', marginBottom: '16px' }}>Base: {activeBase?.name}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '24px' }}>
          {sauces.map(s => {
            const isSel = selectedSauces.find(x => x.id === s.id);
            return (
              <button key={s.id} onClick={() => toggleSauce(s)} style={{
                padding: '10px 16px', borderRadius: '24px', fontSize: '14px', fontWeight: 600,
                border: `2px solid ${isSel ? 'var(--color-or)' : 'var(--color-creme-fonce)'}`,
                background: isSel ? 'var(--color-or)' : 'transparent',
                color: isSel ? 'var(--color-marron-fonce)' : 'var(--color-texte)'
              }}>
                {s.name} <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', opacity: 0.8 }}>+{s.price}F</span>
              </button>
            )
          })}
        </div>
        <input type="text" placeholder="Observation (ex: sans piment)" value={notes} onChange={e => setNotes(e.target.value)} style={{ marginBottom: '24px' }} />
        <div style={{ marginTop: 'auto' }}>
          <button onClick={confirmComposed} disabled={selectedSauces.length === 0} className="btn btn-primary btn-block" style={{ padding: '16px' }}>
            Ajouter à la commande
          </button>
        </div>
      </div>

      {/* CART OVERLAY */}
      <div className={`bottom-sheet-overlay ${showCart ? 'open' : ''}`} onClick={() => setShowCart(false)} />
      <div className={`bottom-sheet ${showCart ? 'open' : ''}`} style={{ height: '85vh', display: 'flex', flexDirection: 'column' }}>
        <div className="flex-between" style={{ marginBottom: '16px' }}>
          <h2 style={{ fontSize: '20px' }}>La commande</h2>
          <button onClick={() => setShowCart(false)} aria-label="Fermer"><X size={24} /></button>
        </div>

        {/* Le numero de table se saisit ici : c'est ici qu'on envoie, donc
            c'est ici qu'il doit pouvoir etre corrige. */}
        <div style={{ marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid var(--color-creme-fonce)' }}>
          <label
            htmlFor="table-panier"
            style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px', color: 'var(--color-texte-muted)' }}
          >
            Numéro de table
          </label>
          <input
            id="table-panier"
            ref={champTable}
            type="text"
            inputMode="numeric"
            placeholder="Ex : 04"
            value={table}
            aria-invalid={Boolean(erreur && !table.trim())}
            className={erreur && !table.trim() ? 'champ-erreur' : undefined}
            onChange={e => {
              setTable(e.target.value);
              setErreur(null);
            }}
            style={{ fontSize: '18px', fontWeight: 'bold' }}
          />
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {items.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--color-texte-muted)', marginTop: '40px' }}>Commande vide</p>
          ) : (
            items.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{item.name}</div>
                  {item.notes && <div style={{ fontSize: '12px', color: 'var(--color-texte-muted)', fontStyle: 'italic' }}>Note: {item.notes}</div>}
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--color-or-fonce)', marginTop: '4px' }}>{item.price} F</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--color-creme)', padding: '4px', borderRadius: 'var(--radius-full)' }}>
                  <button onClick={() => updateQuantity(item.id, -1)} style={{ padding: '6px', background: 'var(--color-creme-clair)', borderRadius: '50%' }}><Minus size={16} /></button>
                  <span style={{ fontWeight: 600, width: '20px', textAlign: 'center' }}>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} style={{ padding: '6px', background: 'var(--color-creme-clair)', borderRadius: '50%' }}><Plus size={16} /></button>
                </div>
              </div>
            ))
          )}
        </div>

        <div style={{ paddingTop: '20px', borderTop: '1px dashed var(--color-texte-muted)', marginTop: '16px' }}>
          <div className="flex-between" style={{ marginBottom: '24px', fontSize: '18px', fontWeight: 700 }}>
            <span>Total estimé</span>
            <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-marron)' }}>{total.toLocaleString()} F</span>
          </div>
          {erreur && (
            <p role="alert" className="commande-erreur">
              {erreur}
            </p>
          )}
          <button
            onClick={handleSave}
            disabled={envoi}
            className="btn btn-primary btn-block"
            style={{ padding: '18px', fontSize: '16px', opacity: envoi ? 0.7 : 1 }}
          >
            <Send size={20} /> {envoi ? 'Envoi…' : 'Envoyer la commande'}
          </button>
          {/* Le paiement se fait plus tard, depuis l'accueil : la table
              commande, mange, puis regle. */}
          <p style={{ textAlign: 'center', fontSize: '12.5px', color: 'var(--color-texte-muted)', marginTop: '12px' }}>
            L'encaissement se fera depuis l'accueil, quand la table réglera.
          </p>
        </div>
      </div>
    </div>
  );
}
