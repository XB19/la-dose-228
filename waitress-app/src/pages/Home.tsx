
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Plus, LogOut, Clock, CheckCircle2, Wallet, FileText } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const { invoices, loading, currentUser, logout } = useStore();

  const pendingInvoices = invoices.filter(inv => inv.status === 'pending');
  const paidInvoices = invoices.filter(inv => inv.status === 'paid');

  const handleLogout = async () => {
    await logout();
    navigate('/service');
  };

  return (
    <div style={{ padding: '24px', paddingBottom: '100px' }} className="animate-fade">
      <header className="flex-between" style={{ marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '24px' }}>Bonjour,</h1>
          <p style={{ color: 'var(--color-texte-muted)', fontWeight: 500 }}>{currentUser}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => navigate('/service/devis')}
            aria-label="Devis traiteur"
            title="Devis traiteur"
            style={{ padding: '10px', background: 'var(--color-creme-clair)', borderRadius: '50%', border: '1px solid var(--color-creme-fonce)', cursor: 'pointer' }}
          >
            <FileText size={20} color="var(--color-marron)" />
          </button>
          <button onClick={handleLogout} aria-label="Se déconnecter" style={{ padding: '10px', background: 'var(--color-creme-clair)', borderRadius: '50%', border: '1px solid var(--color-creme-fonce)', cursor: 'pointer' }}>
            <LogOut size={20} color="var(--color-marron)" />
          </button>
        </div>
      </header>

      <section style={{ marginBottom: '40px' }}>
        <div className="flex-between" style={{ marginBottom: '16px' }}>
          <h2 style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={20} color="var(--color-or)" /> En attente ({pendingInvoices.length})
          </h2>
        </div>

        <div style={{ display: 'grid', gap: '16px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--color-texte-muted)' }}>
              Chargement des commandes...
            </div>
          ) : pendingInvoices.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', background: 'var(--color-creme-clair)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--color-texte-muted)' }}>
              <p style={{ color: 'var(--color-texte-muted)' }}>Aucune commande en attente.</p>
            </div>
          ) : (
            pendingInvoices.map(inv => (
              <div key={inv.id} className="card">
                <div className="flex-between" style={{ marginBottom: '12px' }}>
                  <span className="badge badge-pending">Table {inv.table}</span>
                  <span style={{ fontWeight: '600', fontFamily: 'var(--font-mono)' }}>{inv.total.toLocaleString()} F</span>
                </div>
                <div style={{ fontSize: '14px', color: 'var(--color-texte-muted)' }}>
                  {inv.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--color-texte-muted)', marginTop: '12px', borderTop: '1px solid var(--color-creme)', paddingTop: '8px', marginBottom: '14px' }}>
                  Commandé à {new Date(inv.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} · par {inv.waitress}
                </div>
                {/* Bouton explicite : appuyer sur la carte etait la seule facon
                    d'atteindre l'encaissement, et rien ne le laissait deviner. */}
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={() => navigate(`/service/checkout/${inv.id}`)}
                  style={{ padding: '13px' }}
                >
                  <Wallet size={18} /> Encaisser
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      <section>
        <div className="flex-between" style={{ marginBottom: '16px' }}>
          <h2 style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={20} color="var(--color-vert)" /> Récemment encaissées
          </h2>
        </div>
        <div style={{ display: 'grid', gap: '12px' }}>
          {paidInvoices.slice(0, 5).map(inv => (
            <div key={inv.id} style={{ padding: '16px', background: 'var(--color-creme-clair)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>Table {inv.table}</div>
                <div style={{ fontSize: '12px', color: 'var(--color-texte-muted)' }}>{inv.paymentMethod} • {new Date(inv.paidAt!).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
              </div>
              <div style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', color: 'var(--color-marron)' }}>{inv.total.toLocaleString()} F</div>
            </div>
          ))}
        </div>
      </section>

      <div style={{ position: 'fixed', bottom: '24px', left: '0', right: '0', padding: '0 24px', maxWidth: '480px', margin: '0 auto', zIndex: 10 }}>
        <button onClick={() => navigate('/service/order')} className="btn btn-primary btn-block" style={{ padding: '18px', fontSize: '18px', boxShadow: '0 8px 24px rgba(217,147,42,0.4)' }}>
          <Plus size={24} /> Nouvelle Commande
        </button>
      </div>
    </div>
  );
}
