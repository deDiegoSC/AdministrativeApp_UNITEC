import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProfileMenu() {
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

  // Destino del enlace
  const profileLink = isAdmin ? "/admin/dashboard" : "/mi-perfil";

  // Si SÍ está autenticado: Botón Directo a Perfil/Admin
  return (
    <li className="nav-item flex-fill nav-rect-item"> {/* Sin dropdown */}
      <Link
        className="nav-link nav-rect-profile-btn"
        to={profileLink} // <-- Enlace dinámico
        title={isAdmin ? "Ir al Panel Administrativo" : "Ver Mi Perfil"}
      >
        {/* Círculo centrado */}
        <div className="nav-profile-circle-inner me-2">
          {user?.name ? user.name.charAt(0).toUpperCase() : <i className="bi bi-person"></i>}
        </div>

        {/* Texto "Mi Perfil" o "Admin" */}
        <span className="text-white fw-bold">
          {isAdmin ? "Admin" : "Mi Perfil"}
        </span>
      </Link>
      <ul>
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