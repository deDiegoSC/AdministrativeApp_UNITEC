import React from 'react';
// 👇 1. IMPORTA 'useLocation' y 'useNavigate'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import fondoNav from '../assets/fondo-nav.png';
import logoUnitec from '../assets/logo-naranja.png'; // <-- Tu logo naranja
import {ProfileMenu} from '../components/ProfileMenu';

// (Tu función handleScroll se queda igual)
const handleScroll = (e, targetId) => {
  e.preventDefault();
  const targetElement = document.getElementById(targetId);
  const navbarHeight = document.querySelector('.navbar').offsetHeight;
  if (targetElement) {
    const elementPosition = targetElement.getBoundingClientRect().top + window.scrollY;
    const offsetPosition = elementPosition - navbarHeight;
    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  }
};

export default function PublicLayout() {
  
  // 👇 2. AÑADIMOS LOS "HOOKS" DE REACT ROUTER
  const location = useLocation(); // Nos dice en qué página estamos (ej. "/")
  const navigate = useNavigate(); // Nos permite forzar la navegación

  // 👇 3. CREAMOS LA NUEVA FUNCIÓN "INTELIGENTE"
  const handleNavClick = (e, targetId) => {
    // Revisa si ya estamos en la página de inicio
    if (location.pathname === '/') {
      // Si SÍ estamos en Inicio, solo haz el scroll suave
      handleScroll(e, targetId);
    } else {
      // Si NO estamos en Inicio (ej. en /solicitar-cita):
      e.preventDefault(); // Detiene el click normal
      navigate(`/#${targetId}`); // Navega de vuelta a Inicio + el ID (ej. /#nosotros)
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">

      {/* --- NAVBAR (Tu código de estilo intacto) --- */}
      <nav
        className="navbar navbar-expand-lg shadow-sm sticky-top navbar-dark"
        style={{
          backgroundImage: `url(${fondoNav})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          padding: 0
        }}
      >
        <div className="container-fluid p-0">
          <div className="row g-0 w-100">

            {/* --- RECTÁNGULO 1: LOGO (Tu código intacto) --- */}
            <div className="col-lg-6">
              <Link
                className="navbar-brand h3 text-unitec-accent fw-bold nav-rect-brand pb-2" // <-- Tu clase
                to="/"
              >
                <img
                  src={logoUnitec}
                  alt="Logo Unitec Topografía"
                  style={{ height: '33px', marginRight: '10px' }} // <-- Tu estilo
                />
                UNITEC Topografía
              </Link>
            </div>

            {/* --- RECTÁNGULO 2: LINKS --- */}
            <div className="col-lg-6">
              <button
                className="navbar-toggler"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target="#navbarNav"
              >
                <span className="navbar-toggler-icon"></span>
              </button>

              <div className="collapse navbar-collapse h-100" id="navbarNav">
                <ul className="navbar-nav w-100 h-100 d-lg-flex p-0 m-0">

                  {/* 👇 4. ACTUALIZAMOS LOS 'onClick' y 'href' */}
                  <li className="nav-item flex-fill nav-rect-item">
                    <a className="nav-link text-white" href="/#inicio" onClick={(e) => handleNavClick(e, 'inicio')}>
                      Inicio
                    </a>
                  </li>
                  <li className="nav-item flex-fill nav-rect-item">
                    <a className="nav-link text-white" href="/#nosotros" onClick={(e) => handleNavClick(e, 'nosotros')}>
                      Nosotros
                    </a>
                  </li>
                  <li className="nav-item flex-fill nav-rect-item">
                    <a className="nav-link text-white" href="/#servicios" onClick={(e) => handleNavClick(e, 'servicios')}>
                      Servicios
                    </a>
                  </li>
                  <li className="nav-item flex-fill nav-rect-item">
                    <a className="nav-link text-white" href="/#contacto" onClick={(e) => handleNavClick(e, 'contacto')}>
                      Contacto
                    </a>
                  </li>

                  {/* --- BOTONES (Tu código intacto) --- 
                  <li className="nav-item flex-fill nav-rect-item">
                    <Link className="nav-link text-white" to="/login">
                      Inicio de sesion
                    </Link>
                  </li>
                  <li className="nav-item flex-fill nav-rect-item">
                    <Link className="btn nav-link text-white" to="/register">
                      Registro
                    </Link>
                  </li>*/}
                  <ProfileMenu/>

                </ul>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* --- CONTENIDO DE LA PÁGINA --- */}
      <main className="flex-grow-1">
        <Outlet />
      </main>

      {/* --- FOOTER (Tu código intacto, pero con la lógica de links actualizada) --- */}
      <footer
        className="shadow-lg text-white"
        style={{
          backgroundImage: ` url(${fondoNav})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',

        }}
      >
        <div className="container py-5">
          <div className="row g-5">

            {/* --- COLUMNA 1 (Tu código intacto) --- */}
            <div className="col-lg-5 col-md-12">
              <h5 className="fw-bold text-unitec-accent mb-3 fs-3">
                <img
                  src={logoUnitec}
                  alt="Logo Unitec"
                  style={{ height: '40px', marginRight: '10px' }}
                />
                UNITEC Topografía
              </h5>
              <p>
                "Expertos en topografía, diseño e impresión de planos.
                Brindamos soluciones exactas para tus proyectos de ingeniería y construcción."
              </p>
              <h6 className=" mt-4">RUC: 20XXXXXXXX</h6>
            </div>

            {/* --- COLUMNA 2 (LINKS ACTUALIZADOS) --- */}
            <div className="col-lg-3 col-md-6">
              <h5 className="fw-bold text-uppercase mb-4">Enlaces Rápidos</h5>
              <ul className="list-unstyled mb-0">
                <li className="mb-2">
                  <a
                    className="text-white"
                    href="/#inicio"
                    onClick={(e) => handleNavClick(e, 'inicio')}
                  >
                    Inicio
                  </a>
                </li>
                <li className="mb-2">
                  <a
                    className="text-white"
                    href="/#nosotros"
                    onClick={(e) => handleNavClick(e, 'nosotros')}
                  >
                    Nosotros
                  </a>
                </li>
                <li className="mb-2">
                  <a
                    className="text-white"
                    href="/#servicios"
                    onClick={(e) => handleNavClick(e, 'servicios')}
                  >
                    Servicios
                  </a>
                </li>
                <li className="mb-2">
                  <a
                    className="text-white"
                    href="/#contacto"
                    onClick={(e) => handleNavClick(e, 'contacto')}
                  >
                    Ubicación
                  </a>
                </li>
              </ul>
            </div>

            {/* --- COLUMNA 3 (Tu código intacto) --- */}
            <div className="col-lg-4 col-md-6">
              <h5 className="fw-bold text-uppercase mb-4">Redes Sociales</h5>
              <div className="fs-2">
                <a href="https://www.facebook.com/topografo.profesional" target="_blank" rel="noopener noreferrer" className="text-white me-4">
                  <i className="bi bi-facebook"></i>
                </a>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-white me-4">
                  <i className="bi bi-instagram"></i>
                </a>
                <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="text-white me-4">
                  <i className="bi bi-tiktok"></i>
                </a>
                <a href="https://whatsapp.com" target="_blank" rel="noopener noreferrer" className="text-white me-4">
                  <i className="bi bi-whatsapp"></i>
                </a>
              </div>
            </div>

          </div>
        </div>

        {/* --- BARRA DE COPYRIGHT (Tu código intacto) --- */}
        <div
          className="text-center p-3 text-white-50"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)' }}
        >
          © 2025 Copyright:
          <Link className="text-white" to="/"> UnitecTopografia.com</Link>
        </div>
      </footer>

    </div>
  );
}