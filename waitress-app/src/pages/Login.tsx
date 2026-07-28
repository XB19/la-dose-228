import { useState } from 'react';
import { useStore } from '../store';
import { Lock, Loader2 } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const { login } = useStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || enCours) return;

    setEnCours(true);
    setErreur(null);
    const message = await login(email, password);
    setEnCours(false);

    if (message) {
      setErreur(message);
      setPassword('');
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        padding: '32px 24px',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      className="animate-fade"
    >
      <div style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>
          la dose{' '}
          <span
            style={{
              fontSize: '16px',
              background: 'var(--color-marron)',
              color: 'var(--color-creme)',
              padding: '4px 8px',
              borderRadius: '4px',
              verticalAlign: 'middle',
              transform: 'rotate(-2deg)',
              display: 'inline-block',
            }}
          >
            228
          </span>
        </h1>
        <p style={{ color: 'var(--color-texte-muted)' }}>Espace service</p>
      </div>

      <form
        className="card"
        onSubmit={handleSubmit}
        style={{ width: '100%', maxWidth: '360px', padding: '32px' }}
      >
        <div className="flex-center" style={{ marginBottom: '24px' }}>
          <div style={{ background: 'var(--color-creme)', padding: '16px', borderRadius: '50%' }}>
            <Lock size={32} color="var(--color-marron)" />
          </div>
        </div>

        <h2 style={{ textAlign: 'center', marginBottom: '8px', fontSize: '20px' }}>
          Connexion
        </h2>
        <p
          style={{
            textAlign: 'center',
            color: 'var(--color-texte-muted)',
            marginBottom: '28px',
            fontSize: '14px',
          }}
        >
          Une seule fois par appareil : la session reste ouverte.
        </p>

        <label
          htmlFor="email"
          style={{ display: 'block', marginBottom: '6px', fontWeight: 600, fontSize: '13px' }}
        >
          Adresse e-mail
        </label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="ama@ladose228.tg"
          style={{ marginBottom: '16px' }}
          required
        />

        <label
          htmlFor="password"
          style={{ display: 'block', marginBottom: '6px', fontWeight: 600, fontSize: '13px' }}
        >
          Mot de passe
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="••••••••"
          style={{ marginBottom: '20px' }}
          required
        />

        {erreur && (
          <p
            role="alert"
            style={{
              color: 'var(--color-rouge)',
              textAlign: 'center',
              marginBottom: '16px',
              fontSize: '14px',
            }}
          >
            {erreur}
          </p>
        )}

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={enCours}
          style={{ padding: '16px', opacity: enCours ? 0.7 : 1 }}
        >
          {enCours ? (
            <>
              <Loader2 size={20} className="spin" /> Connexion...
            </>
          ) : (
            'Se connecter'
          )}
        </button>
      </form>
    </div>
  );
}
