import React from 'react';
import { Outlet, Link, NavLink } from 'react-router-dom';
import fondoNav from '../assets/fondo-nav.png';
import logoUnitec from '../assets/logo-naranja.png'; // <-- Tu logo naranja
import fondoCrud from '../assets/FonOp2.png'

const AdminSidebar = () => {

  return (
    <div
      className="d-flex flex-column flex-shrink-0 text-white vh-100"
      style={{
        width: '20%', // Tu ancho del 20%
        backgroundImage: ` url(${fondoNav})`, // Un poco más oscuro para legibilidad
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >

      {/* --- RECTÁNGULO 1: TÍTULO --- */}
      <div className="sidebar-rect-header">
        <Link to="/admin/dashboard" className="d-flex align-items-center text-white text-decoration-none">
          {/*<i className="bi bi-power me-3 text-unitec-accent" style={{ fontSize: '2.5rem' }}></i>*/}
          <img
            src={logoUnitec}
            alt="Logo Unitec Topografía"
            style={{ height: '55px', marginRight: '10px' }} // <-- Tu estilo
          />
          <div className="d-flex flex-column">
            <span className="fw-bold text-unitec-accent fs-5">UNITEC</span>
            <span className="small text-white fw-bold">ADMINISTRACIÓN</span>
          </div>
        </Link>
      </div>

      {/* --- RECTÁNGULO 2: MENÚ (Se expande) --- */}
      {/* flex-grow-1 hace que esta lista ocupe todo el espacio sobrante */}
      <ul className="nav nav-pills flex-column mb-auto flex-grow-1 p-0 m-0">

        {/* 'flex-fill' hace que cada botón se estire equitativamente */}
        {/* 'nav-rect-vertical' aplica los bordes y el hover */}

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

      {/* --- RECTÁNGULO 3: PERFIL (Abajo) --- */}
      <div className="sidebar-rect-footer mt-auto border-top border-secondary">
        <div className="dropdown">
          <a href="#" className="d-flex align-items-center text-white text-decoration-none dropdown-toggle" id="dropdownUser1" data-bs-toggle="dropdown" aria-expanded="false">
            <div className="rounded-circle bg-unitec-accent d-flex justify-content-center align-items-center me-3" style={{ width: '40px', height: '40px' }}>
              <i className="bi bi-person-fill fs-5"></i>
            </div>
            <div>
              <strong className="d-block">Empleado</strong>
              <small className="text-unitec-success">● En línea</small>
            </div>
          </a>
          <ul className="dropdown-menu dropdown-menu-dark text-small shadow" aria-labelledby="dropdownUser1">
            <li><Link className="dropdown-item" to="/">Ver Sitio Público</Link></li>
            <li><hr className="dropdown-divider" /></li>
            <li><Link className="dropdown-item" to="/login">Cerrar Sesión</Link></li>
          </ul>
        </div>
      </div>

    </div>
  );
};

// Layout Principal
export default function AdminLayout() {
  return (
    <div /*style={{ display: 'flex' }}*/ className="d-flex vh-100 overflow-hidden">
      <AdminSidebar />

      {/* Área de Contenido Principal */}
      <main
        className="flex-grow-1 p-0 scrollbar-transparent"
        style={{
          minHeight: '100vh',
          overflowY: 'auto',
          // --- AQUI ESTÁ LA MAGIA DEL FONDO ---
          backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)),url(${fondoCrud})`, // Usa la variable que importaste
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed', // Efecto Parallax (la imagen se queda quieta)

          // Opcional: Si la imagen es muy fuerte, puedes añadir una capa encima aquí mismo
          // Por ejemplo, para oscurecerla un poco:
          // backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url(${fondoMain})`
        }}
      >
        <Outlet />
      </main>
    </div>
  );
}