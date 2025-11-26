import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export  function ProfileMenu() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    window.location.reload();
  };

  // DEBUG: Mira en la consola qué rol tiene el usuario realmente

  // Lógica de verificación robusta (funciona con 'ADMIN' y 'ROLE_ADMIN')
  const role = user?.role || '';
  const isAdmin = role.includes('ADMIN') || role.includes('BOSS');

  // Si NO está autenticado, botones de Login/Registro (Rectángulos)
  if (!isAuthenticated) {
    return (
      <>
        <li className="nav-item flex-fill nav-rect-item">
          <Link className="nav-link text-white" to="/login">
            Inicio de sesion
          </Link>
        </li>
        <li className="nav-item flex-fill nav-rect-item">
          <Link className="btn nav-link text-white" to="/register">
            Registro
          </Link>
        </li>
      </>
    );
  }

  // Si SÍ está autenticado: Rectángulo con Perfil Centrado
  return (
    <li className="nav-item dropdown flex-fill nav-rect-item">
      <a 
        className="nav-link nav-rect-profile-btn" // Clase CSS para rectángulo completo
        href="#" 
        role="button" 
        data-bs-toggle="dropdown" 
        aria-expanded="false"
      >
        {/* Círculo centrado */}
        <div className="nav-profile-circle-inner">
          {user?.name ? user.name.charAt(0).toUpperCase() : <i className="bi bi-person"></i>}
        </div>
      </a>
      
      <ul className="dropdown-menu profile-dropdown-menu shadow-lg end-0">
        <li>
          <h6 className="dropdown-header text-white-50">
            {user?.email || 'Usuario'}
          </h6>
          <div className="dropdown-item-text text-xs text-white-50">
            Rol: {user?.role}
          </div>
        </li>
        
        <li><hr className="dropdown-divider" /></li>

        {/* Enlace al Panel Admin (Visible para ADMIN o BOSS) */}
        {isAdmin && (
          <li>
            <Link className="dropdown-item" to="/admin/dashboard">
              <i className="bi bi-speedometer2 me-2"></i> Ir al Panel Admin
            </Link>
          </li>
        )}

        <li>
          <Link className="dropdown-item" to="/solicitar-cita">
            <i className="bi bi-calendar-check me-2"></i> Mis Citas
          </Link>
        </li>
        
        <li><hr className="dropdown-divider" /></li>
        
        <li>
          <button 
            className="dropdown-item text-danger" 
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right me-2"></i> Cerrar Sesión
          </button>
        </li>
      </ul>
    </li>
  );
}