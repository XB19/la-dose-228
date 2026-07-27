import { useState } from 'react';
import { useStore } from '../store';
import { Lock } from 'lucide-react';

export default function Login() {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const { login } = useStore();

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + num);
      setError(false);
    }
  };

  const handleBackspace = () => {
    setPin(prev => prev.slice(0, -1));
  };

  const handleSubmit = async () => {
    if (pin.length === 4) {
      const success = await login(pin);
      if (!success) {
        setError(true);
        setPin('');
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', padding: '32px 24px', alignItems: 'center', justifyContent: 'center' }} className="animate-fade">
      <div style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>la dose <span style={{ fontSize: '16px', background: 'var(--color-marron)', color: 'var(--color-creme)', padding: '4px 8px', borderRadius: '4px', verticalAlign: 'middle', transform: 'rotate(-2deg)', display: 'inline-block' }}>228</span></h1>
        <p style={{ color: 'var(--color-texte-muted)' }}>Service en salle</p>
      </div>

      <div className="card" style={{ width: '100%', maxWidth: '360px', padding: '32px' }}>
        <div className="flex-center" style={{ marginBottom: '24px' }}>
          <div style={{ background: 'var(--color-creme)', padding: '16px', borderRadius: '50%' }}>
            <Lock size={32} color="var(--color-marron)" />
          </div>
        </div>
        
        <h2 style={{ textAlign: 'center', marginBottom: '8px', fontSize: '20px' }}>Code PIN</h2>
        <p style={{ textAlign: 'center', color: 'var(--color-texte-muted)', marginBottom: '32px', fontSize: '14px' }}>
          Saisissez votre code d'accès
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginBottom: '32px' }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} style={{
              width: '16px', height: '16px', borderRadius: '50%',
              background: i < pin.length ? 'var(--color-marron)' : 'var(--color-creme-fonce)',
              transition: 'background 0.2s'
            }} />
          ))}
        </div>

        {error && (
          <p style={{ color: 'var(--color-rouge)', textAlign: 'center', marginBottom: '16px', fontSize: '14px' }}>
            Code incorrect. Veuillez réessayer. (Indice: 1234)
          </p>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button key={num} onClick={() => handleKeyPress(num.toString())} 
              style={{ padding: '16px', fontSize: '24px', fontWeight: '600', borderRadius: 'var(--radius-md)', background: 'var(--color-creme)', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-mono)' }}>
              {num}
            </button>
          ))}
          <button onClick={handleBackspace} style={{ padding: '16px', fontSize: '18px', fontWeight: '600', borderRadius: 'var(--radius-md)', background: 'transparent', border: 'none', cursor: 'pointer' }}>
            ⌫
          </button>
          <button onClick={() => handleKeyPress('0')} style={{ padding: '16px', fontSize: '24px', fontWeight: '600', borderRadius: 'var(--radius-md)', background: 'var(--color-creme)', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-mono)' }}>
            0
          </button>
          <button onClick={handleSubmit} style={{ padding: '16px', fontSize: '18px', fontWeight: '600', borderRadius: 'var(--radius-md)', background: 'var(--color-or)', color: 'var(--color-marron)', border: 'none', cursor: 'pointer' }}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
