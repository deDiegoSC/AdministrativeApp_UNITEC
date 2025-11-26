import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// allowedRoles: Es una lista de roles permitidos (ej: ['ROLE_ADMIN', 'ROLE_BOSS'])
export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) return <div>Cargando...</div>;

  // 1. Si no está logueado -> Al Login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 2. Si tiene rol, verificamos si está en la lista permitida
  if (allowedRoles && !allowedRoles.includes(user.role)) {
     // Si es un Cliente intentando entrar al Admin -> Al Home
     return <Navigate to="/" replace />;
  }

  // 3. Pase usted
  return <Outlet />;
}