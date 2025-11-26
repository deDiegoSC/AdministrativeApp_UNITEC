import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();

  // 1. Mientras carga, no mostramos nada (o un spinner)
  if (loading) {
    return <div className="text-center mt-5">Cargando...</div>;
  }

  // 2. Si no está logueado, lo mandamos al Login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 3. Verificación de Rol
  // Si se requieren roles específicos y el usuario no tiene uno de ellos...
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // ... lo mandamos al Home (o a una página de "Acceso Denegado")
    return <Navigate to="/" replace />;
  }

  // 4. Si pasó todas las pruebas, muestra la ruta protegida (Outlet)
  return <Outlet />;
}