import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { ArrowLeft, Printer, CheckCircle } from 'lucide-react';

export default function Checkout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { invoices, payInvoice } = useStore();
  
  const invoice = invoices.find(i => i.id === id);
  const [paymentMethod, setPaymentMethod] = useState<'Espèces' | 'Tmoney' | 'Flooz'>('Espèces');
  const [transactionId, setTransactionId] = useState('');

  if (!invoice) {
    return <div style={{ padding: '24px' }}>Facture introuvable.</div>;
  }

  const handlePay = async () => {
    if (paymentMethod !== 'Espèces' && !transactionId.trim()) {
      alert('Veuillez saisir le numéro de transaction.');
      return;
    }
    await payInvoice(invoice.id, paymentMethod, transactionId);
    navigate('/service/home');
  };

  const handlePrint = () => {
    // In a real PWA, this would connect to Web Bluetooth API for thermal printer
    // For now, we simulate a print by opening print dialog
    window.print();
  };

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <header style={{ padding: '20px 24px', background: 'var(--bg-card)', borderBottom: '1px solid var(--color-creme-fonce)', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button onClick={() => navigate('/service/home')} style={{ padding: '8px', marginLeft: '-8px' }}>
          <ArrowLeft size={24} />
        </button>
        <h1 style={{ fontSize: '20px', flex: 1 }}>Encaissement</h1>
      </header>

      <div style={{ padding: '24px', flex: 1 }}>
        <div id="printable-ticket" style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: '32px', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>
          <div style={{ textAlign: 'center', marginBottom: '16px', borderBottom: '1px dashed #ccc', paddingBottom: '16px' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', marginBottom: '4px' }}>LA DOSE 228</h2>
            <p style={{ color: '#666' }}>Djidjolé, Lomé</p>
            <p style={{ color: '#666' }}>+228 96 33 49 13</p>
            <p style={{ marginTop: '8px', fontWeight: 'bold' }}>Table {invoice.table}</p>
            <p style={{ color: '#666', fontSize: '11px' }}>Servi par: {invoice.waitress}</p>
          </div>

          <div style={{ marginBottom: '16px' }}>
            {invoice.items.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ flex: 1, paddingRight: '12px' }}>{item.quantity}x {item.name}</span>
                <span>{(item.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px dashed #ccc', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '16px' }}>
            <span>TOTAL</span>
            <span>{invoice.total.toLocaleString()} F</span>
          </div>
          
          <div style={{ textAlign: 'center', marginTop: '24px', color: '#666', fontSize: '11px' }}>
            Merci de votre visite !
          </div>
        </div>

        <button onClick={handlePrint} className="btn btn-outline btn-block" style={{ marginBottom: '32px' }}>
          <Printer size={20} /> Imprimer le ticket provisoire
        </button>

        <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>Mode de paiement</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '24px' }}>
          {(['Espèces', 'Tmoney', 'Flooz'] as const).map(m => (
            <button key={m} onClick={() => setPaymentMethod(m)} style={{
              padding: '12px 8px', borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: '14px',
              border: `2px solid ${paymentMethod === m ? 'var(--color-or)' : 'var(--color-creme-fonce)'}`,
              background: paymentMethod === m ? 'var(--color-or)' : 'transparent',
              color: paymentMethod === m ? 'var(--color-marron-fonce)' : 'var(--color-texte)'
            }}>
              {m}
            </button>
          ))}
        </div>

        {paymentMethod !== 'Espèces' && (
          <div className="animate-slide-up" style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '14px' }}>Numéro de transaction {paymentMethod}</label>
            <input type="text" placeholder="Obligatoire" value={transactionId} onChange={e => setTransactionId(e.target.value)} />
          </div>
        )}
      </div>

      <div style={{ padding: '24px', background: 'var(--bg-card)', borderTop: '1px solid var(--color-creme-fonce)' }}>
        <button onClick={handlePay} className="btn btn-primary btn-block" style={{ padding: '18px', fontSize: '16px' }}>
          <CheckCircle size={24} /> Valider le paiement
        </button>
      </div>
    </div>
  );
}
