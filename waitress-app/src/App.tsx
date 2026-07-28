
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store';
import Vitrine from './vitrine/Vitrine';
import Login from './pages/Login';
import Home from './pages/Home';
import Order from './pages/Order';
import Checkout from './pages/Checkout';
import Patron from './pages/Patron';

function Chargement() {
  return (
    <div className="flex-center" style={{ minHeight: '100vh', color: 'var(--color-texte-muted)' }}>
      Chargement…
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

  return (
    <div
      className="serveuse app-container"
      style={{ maxWidth: '480px', margin: '0 auto', minHeight: '100vh', background: 'var(--bg-app)', position: 'relative' }}
    >
      <Routes>
        <Route path="/" element={!connecte ? <Login /> : <Navigate to={accueil} replace />} />
        <Route path="/home" element={connecte ? <Home /> : <Navigate to="/service" replace />} />
        <Route path="/order" element={connecte ? <Order /> : <Navigate to="/service" replace />} />
        <Route path="/order/:id" element={connecte ? <Order /> : <Navigate to="/service" replace />} />
        <Route path="/checkout/:id" element={connecte ? <Checkout /> : <Navigate to="/service" replace />} />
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
    </div>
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
