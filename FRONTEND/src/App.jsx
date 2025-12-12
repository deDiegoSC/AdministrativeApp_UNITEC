import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
import PedidosEspecialesPage from './pages/admin/PedidosEspecialesPage'
import PlanosEspeciales from './pages/admin/PlanosEspecialesPage'
import ReporteVentas from './pages/admin/ReporteVentasPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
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