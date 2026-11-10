import React, { useState, useEffect } from 'react';
import { Outlet, Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import fondoNav from '../assets/fondo-nav.png';
import logoUnitec from '../assets/logo-naranja.png';
import fondoCrud from '../assets/FonOp2.png';

const AdminSidebar = ({ mobileOpen, onCloseMobile }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isBrowserOnline, setIsBrowserOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsBrowserOnline(true);
    const handleOffline = () => setIsBrowserOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Cerrar sidebar móvil al cambiar de ruta
  useEffect(() => {
    if (onCloseMobile) onCloseMobile();
  }, [location.pathname]);

  const isActiveAndOnline = Boolean(
    isAuthenticated && (user?.enabled ?? true) && isBrowserOnline
  );

  const displayName = user?.name || user?.email || 'Empleado';

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Backdrop en pantallas móviles cuando el menú está abierto */}
      {mobileOpen && (
        <div
          className="d-lg-none position-fixed top-0 start-0 w-100 h-100"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1040 }}
          onClick={onCloseMobile}
        ></div>
      )}

      <aside
        className={`admin-sidebar d-flex flex-column flex-shrink-0 text-white vh-100 ${
          mobileOpen ? 'admin-sidebar-open' : ''
        }`}
        style={{
          backgroundImage: `url(${fondoNav})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* --- RECTÁNGULO 1: TÍTULO --- */}
        <div className="sidebar-rect-header d-flex align-items-center justify-content-between">
          <Link to="/admin/dashboard" className="d-flex align-items-center text-white text-decoration-none">
            <img
              src={logoUnitec}
              alt="Logo Unitec Topografía"
              style={{ height: '50px', marginRight: '10px' }}
            />
            <div className="d-flex flex-column">
              <span className="fw-bold text-unitec-accent fs-5">UNITEC</span>
              <span className="small text-white fw-bold">ADMINISTRACIÓN</span>
            </div>
          </Link>
          <button
            type="button"
            className="btn btn-sm btn-outline-light d-lg-none border-0"
            onClick={onCloseMobile}
            aria-label="Cerrar menú"
          >
            <i className="bi bi-x-lg fs-5"></i>
          </button>
        </div>

        {/* --- RECTÁNGULO 2: MENÚ (Se expande) --- */}
        <ul className="nav nav-pills flex-column mb-auto flex-grow-1 p-0 m-0 overflow-auto scrollbar-transparent">
          <li className="nav-item flex-fill nav-rect-vertical">
            <NavLink to="/admin/dashboard" className="nav-link text-white fs-5" end>
              <i className="bi bi-bar-chart-line me-3"></i>
              Dashboard
            </NavLink>
          </li>

          <li className="nav-item flex-fill nav-rect-vertical">
            <NavLink to="/admin/boleta" className="nav-link text-white fs-5">
              <i className="bi bi-receipt me-3"></i>
              Generación de Boleta
            </NavLink>
          </li>
          <li className="nav-item flex-fill nav-rect-vertical">
            <NavLink to="/admin/reporte-ventas" className="nav-link text-white fs-5">
              <i className="bi bi-cash-coin me-3"></i>
              Reporte de ventas
            </NavLink>
          </li>

          <li className="nav-item flex-fill nav-rect-vertical">
            <NavLink to="/admin/citas" className="nav-link text-white fs-5">
              <i className="bi bi-calendar-check me-3"></i>
              Citas
            </NavLink>
          </li>

          <li className="nav-item flex-fill nav-rect-vertical">
            <NavLink to="/admin/pedidos-especiales" className="nav-link text-white fs-5">
              <i className="bi bi-file-earmark-text me-3"></i>
              Pedidos Especiales
            </NavLink>
          </li>

          <li className="nav-item flex-fill nav-rect-vertical">
            <NavLink to="/admin/productos" className="nav-link text-white fs-5">
              <i className="bi bi-box-seam-fill me-3"></i>
              Productos
            </NavLink>
          </li>

          <li className="nav-item flex-fill nav-rect-vertical">
            <NavLink to="/admin/clientes" className="nav-link text-white fs-5">
              <i className="bi bi-person-plus-fill me-3"></i>
              Clientes
            </NavLink>
          </li>

          <li className="nav-item flex-fill nav-rect-vertical">
            <NavLink to="/admin/empleados" className="nav-link text-white fs-5">
              <i className="bi bi-person-vcard-fill me-3"></i>
              Empleados
            </NavLink>
          </li>
          <li className="nav-item flex-fill nav-rect-vertical">
            <NavLink to="/admin/planos-especiales" className="nav-link text-white fs-5">
              <i className="bi bi-map-fill me-3"></i>
              Planos Especiales
            </NavLink>
          </li>
        </ul>

        {/* --- RECTÁNGULO 3: PERFIL (Abajo a la izquierda) --- */}
        <div className="sidebar-rect-footer mt-auto border-top border-secondary">
          <div className="dropdown">
            <a
              href="#"
              className="d-flex align-items-center text-white text-decoration-none dropdown-toggle"
              id="dropdownUser1"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              <div
                className="rounded-circle bg-unitec-accent d-flex justify-content-center align-items-center me-3 position-relative flex-shrink-0"
                style={{ width: '40px', height: '40px' }}
              >
                <i className="bi bi-person-fill fs-5"></i>
                {/* Indicador de luz verde / gris en el avatar */}
                <span
                  className="position-absolute bottom-0 end-0 rounded-circle"
                  style={{
                    width: '11px',
                    height: '11px',
                    backgroundColor: isActiveAndOnline ? '#22c55e' : '#6b7280',
                    border: '2px solid #212529',
                    boxShadow: isActiveAndOnline ? '0 0 8px #22c55e' : 'none',
                  }}
                ></span>
              </div>
              <div className="overflow-hidden">
                <strong className="d-block text-truncate" title={displayName}>
                  {displayName}
                </strong>
                <small
                  className="d-flex align-items-center gap-1 fw-semibold"
                  style={{ color: isActiveAndOnline ? '#4ade80' : '#9ca3af' }}
                >
                  <span
                    className="d-inline-block rounded-circle"
                    style={{
                      width: '8px',
                      height: '8px',
                      backgroundColor: isActiveAndOnline ? '#22c55e' : '#6b7280',
                      boxShadow: isActiveAndOnline ? '0 0 8px #22c55e' : 'none',
                    }}
                  ></span>
                  {isActiveAndOnline ? 'Activo y en línea' : 'Desconectado'}
                </small>
              </div>
            </a>
            <ul className="dropdown-menu dropdown-menu-dark text-small shadow" aria-labelledby="dropdownUser1">
              <li>
                <Link className="dropdown-item" to="/">
                  Ver Sitio Público
                </Link>
              </li>
              <li>
                <hr className="dropdown-divider" />
              </li>
              <li>
                <button className="dropdown-item text-danger" onClick={handleLogout}>
                  Cerrar Sesión
                </button>
              </li>
            </ul>
          </div>
        </div>
      </aside>
    </>
  );
};

// Layout Principal
export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="d-flex flex-column flex-lg-row vh-100 overflow-hidden">
      {/* Barra superior visible solo en móvil/tablet (<992px) */}
      <header
        className="d-lg-none d-flex align-items-center justify-content-between px-3 py-2 text-white border-bottom border-secondary flex-shrink-0"
        style={{
          backgroundImage: `url(${fondoNav})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <Link to="/admin/dashboard" className="d-flex align-items-center text-white text-decoration-none">
          <img src={logoUnitec} alt="Logo Unitec" style={{ height: '36px', marginRight: '8px' }} />
          <span className="fw-bold text-unitec-accent">UNITEC ADMIN</span>
        </Link>
        <button
          type="button"
          className="btn btn-outline-light btn-sm"
          onClick={() => setMobileOpen(true)}
          aria-label="Abrir menú"
        >
          <i className="bi bi-list fs-4"></i>
        </button>
      </header>

      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      {/* Área de Contenido Principal */}
      <main
        className="flex-grow-1 p-0 scrollbar-transparent"
        style={{
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)),url(${fondoCrud})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
        }}
      >
        <Outlet />
      </main>
    </div>
  );
}
