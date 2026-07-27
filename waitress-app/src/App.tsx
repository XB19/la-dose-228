
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store';
import Vitrine from './vitrine/Vitrine';
import Login from './pages/Login';
import Home from './pages/Home';
import Order from './pages/Order';
import Checkout from './pages/Checkout';

function ServiceApp() {
  const { currentUser } = useStore();

  return (
    <div
      className="serveuse app-container"
      style={{ maxWidth: '480px', margin: '0 auto', minHeight: '100vh', background: 'var(--bg-app)', position: 'relative' }}
    >
      <Routes>
        <Route path="/" element={!currentUser ? <Login /> : <Navigate to="/service/home" />} />
        <Route path="/home" element={currentUser ? <Home /> : <Navigate to="/service" />} />
        <Route path="/order" element={currentUser ? <Order /> : <Navigate to="/service" />} />
        <Route path="/order/:id" element={currentUser ? <Order /> : <Navigate to="/service" />} />
        <Route path="/checkout/:id" element={currentUser ? <Checkout /> : <Navigate to="/service" />} />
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
        {/* Espace serveuses */}
        <Route path="/service/*" element={<ServiceApp />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
