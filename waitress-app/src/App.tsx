
import type { ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store';
import Vitrine from './vitrine/Vitrine';
import Login from './pages/Login';
import Home from './pages/Home';
import Order from './pages/Order';
import Checkout from './pages/Checkout';
import Patron from './pages/Patron';
import DevisListe from './pages/Devis';
import DevisEditeur from './pages/DevisEditeur';

function Chargement() {
  return (
    <div className="flex-center" style={{ minHeight: '100vh', color: 'var(--color-texte-muted)' }}>
      Chargement…
    </div>
  );
}

/** Cadre etroit du service en salle : l'app tourne sur un telephone tenu en main. */
function CadreService({ children }: { children: ReactNode }) {
  return (
    <div
      className="serveuse app-container"
      style={{ maxWidth: '480px', margin: '0 auto', minHeight: '100vh', background: 'var(--bg-app)', position: 'relative' }}
    >
      {children}
    </div>
  );
}

function ServiceApp() {
  const { profil } = useStore();

  // `undefined` : la session est encore en cours de verification.
  if (profil === undefined) return <Chargement />;

  const connecte = profil !== null;
  const estPatron = profil?.role === 'patron';

  // Le patron arrive sur son tableau de bord, la serveuse sur le service.
  const accueil = estPatron ? '/service/patron' : '/service/home';

  const service = (page: ReactNode) =>
    connecte ? <CadreService>{page}</CadreService> : <Navigate to="/service" replace />;

  return (
    <Routes>
      <Route
        path="/"
        element={
          !connecte ? <CadreService><Login /></CadreService> : <Navigate to={accueil} replace />
        }
      />
      <Route path="/home" element={service(<Home />)} />
      <Route path="/order" element={service(<Order />)} />
      <Route path="/order/:id" element={service(<Order />)} />
      <Route path="/checkout/:id" element={service(<Checkout />)} />

      {/* Devis traiteur : accessibles au service comme a la gerante */}
      <Route path="/devis" element={service(<DevisListe />)} />
      <Route path="/devis/nouveau" element={service(<DevisEditeur />)} />
      <Route path="/devis/:id" element={service(<DevisEditeur />)} />

      {/* Le tableau de bord se lit sur un ecran large : pas de cadre etroit. */}
      <Route
        path="/patron"
        element={
          !connecte ? (
            <Navigate to="/service" replace />
          ) : estPatron ? (
            <Patron />
          ) : (
            // Une serveuse qui tente l'URL du patron est renvoyee au service.
            <Navigate to="/service/home" replace />
          )
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Site vitrine, public */}
        <Route path="/" element={<Vitrine />} />
        {/* Espace service et tableau de bord */}
        <Route path="/service/*" element={<ServiceApp />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
