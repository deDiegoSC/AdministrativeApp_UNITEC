import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import { Toaster } from 'react-hot-toast';

// 1. Importa los Layouts
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';

// publico
import HomePage from './pages/public/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyEmailPage from './pages/public/VerifyEmailPage';
import ResendVerificationPage from './pages/public/ResendVerificationPage';

import CitaClientePage from './pages/public/CitaClientePage';
import PedidoEspecialClientePage from './pages/public/PedidoEspecialClientePage';
import ProfilePage from './pages/public/ProfilePage';
// administrador 
import AdminDashboard from './pages/admin/AdminDashboard';
import BoletaPage from './pages/admin/BoletaPage';
import ProductosPage from './pages/admin/ProductosPage';
import ClientesPage from './pages/admin/ClientesPage';
import CitasPage from './pages/admin/CitasPage';
import EmpleadosPage from './pages/admin/EmpleadosPage';
import PedidosEspecialesPage from './pages/admin/PedidosEspecialesPage';
import PlanosEspeciales from './pages/admin/PlanosEspecialesPage';
import ReporteVentas from './pages/admin/ReporteVentasPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

// Al enfocar un campo numérico (montos, cantidades) se selecciona todo su contenido,
// así el "0" inicial se sobrescribe al escribir en vez de quedarse pegado.
function SelectNumberOnFocus() {
  useEffect(() => {
    const onFocusIn = (e) => {
      const el = e.target;
      if (el instanceof HTMLInputElement && el.type === 'number') {
        setTimeout(() => el.select(), 0);
      }
    };
    document.addEventListener('focusin', onFocusIn);
    return () => document.removeEventListener('focusin', onFocusIn);
  }, []);
  return null;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <SelectNumberOnFocus />
        <Toaster
          position="top-right"
          reverseOrder={false}
          toastOptions={{
            style: {
              borderRadius: '8px',
              background: '#333',
              color: '#fff',
            },
          }}
        />
        <Routes>

          {/* --- Rutas Públicas (con Layout Público) --- */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="solicitar-cita" element={<CitaClientePage />} />
            <Route path="solicitar-pedido-especial" element={<PedidoEspecialClientePage />} />
            <Route path="mi-perfil" element={<ProfilePage />} />
          </Route>

          {/* --- Ruta de Login (Sin Layout) --- */}
          <Route path="/login" element={<LoginPage />} />
          <Route path='/register' element={<RegisterPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/resend-verification" element={<ResendVerificationPage />} />
            
          {/* --- Rutas de Admin (con Layout de Admin) --- */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'BOSS']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="boleta" element={<BoletaPage />} />
              <Route path='productos' element={<ProductosPage />} />
              <Route path="clientes" element={<ClientesPage />} />
              <Route path="citas" element={<CitasPage />} />
              <Route path='empleados' element={<EmpleadosPage />} />
              <Route path='pedidos-especiales' element={<PedidosEspecialesPage />} />
              <Route path='planos-especiales' element={<PlanosEspeciales />} />
              <Route path='reporte-ventas' element={<ReporteVentas />} />
            </Route>
          </Route>

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
