import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { ArrowLeft, Share2, CheckCircle, Loader2 } from 'lucide-react';
import { genererRecuPdf, partagerPdf } from '../lib/pdf';

export default function Checkout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { invoices, payInvoice } = useStore();
  
  const invoice = invoices.find(i => i.id === id);
  const [paymentMethod, setPaymentMethod] = useState<'Espèces' | 'Tmoney' | 'Flooz'>('Espèces');
  const [transactionId, setTransactionId] = useState('');
  const [pdfEnCours, setPdfEnCours] = useState(false);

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

  /** Reçu en PDF, avec le logo — imprimable comme transmissible au client. */
  const handleRecu = async () => {
    if (!invoice || pdfEnCours) return;
    setPdfEnCours(true);
    try {
      const blob = await genererRecuPdf({
        table: invoice.table,
        serveuse: invoice.waitress,
        lignes: invoice.items.map(i => ({ nom: i.name, quantite: i.quantity, prix: i.price })),
        total: invoice.total,
        modePaiement: invoice.paymentMethod ?? paymentMethod,
        transactionId: invoice.transactionId ?? (transactionId || null),
        payeLe: invoice.paidAt ?? new Date().toISOString(),
      });
      await partagerPdf(
        blob,
        `recu-table-${invoice.table}.pdf`,
        `Reçu — La Dose 228, table ${invoice.table}`
      );
    } catch (e) {
      console.error('Generation du recu impossible:', e);
      alert('Génération du reçu impossible.');
    } finally {
      setPdfEnCours(false);
    }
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
            <div style={{ background: 'var(--color-marron-fonce)', borderRadius: '8px', padding: '10px 14px', display: 'inline-flex', marginBottom: '10px' }}>
              <img src="/images/logo/logo-complet.png" alt="La Dose 228" style={{ height: '44px', width: 'auto', display: 'block' }} />
            </div>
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

        <button onClick={handleRecu} disabled={pdfEnCours} className="btn btn-outline btn-block" style={{ marginBottom: '32px' }}>
          {pdfEnCours
            ? <><Loader2 size={20} className="spin" /> Reçu…</>
            : <><Share2 size={20} /> Reçu PDF</>}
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
