import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import fondoNav from '../assets/fondo-nav.png';
import logoUnitec from '../assets/logo-naranja.png';
import { ProfileMenu } from '../components/ProfileMenu';

const handleScroll = (e, targetId) => {
  e.preventDefault();
  const targetElement = document.getElementById(targetId);
  const navbar = document.querySelector('.navbar');
  const navbarHeight = navbar ? navbar.offsetHeight : 0;
  if (targetElement) {
    const elementPosition = targetElement.getBoundingClientRect().top + window.scrollY;
    const offsetPosition = elementPosition - navbarHeight;
    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth',
    });
  }
};

export default function PublicLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavClick = (e, targetId) => {
    if (location.pathname === '/') {
      handleScroll(e, targetId);
    } else {
      e.preventDefault();
      navigate(`/#${targetId}`);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* --- NAVBAR --- */}
      <nav
        className="navbar navbar-expand-lg shadow-sm sticky-top navbar-dark"
        style={{
          backgroundImage: `url(${fondoNav})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          padding: 0,
        }}
      >
        <div className="container-fluid p-0">
          <div className="row g-0 w-100 align-items-center">
            {/* --- RECTÁNGULO 1: LOGO + BOTÓN HAMBURGUESA MÓVIL --- */}
            <div className="col-12 col-lg-6 d-flex align-items-center justify-content-between px-3 px-lg-0">
              <Link
                className="navbar-brand h3 text-unitec-accent fw-bold nav-rect-brand mb-0 pb-2"
                to="/"
              >
                <img
                  src={logoUnitec}
                  alt="Logo Unitec Topografía"
                  style={{ height: '33px', marginRight: '10px' }}
                />
                UNITEC Topografía
              </Link>

              <button
                className="navbar-toggler my-2 d-lg-none"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target="#navbarNav"
                aria-controls="navbarNav"
                aria-expanded="false"
                aria-label="Alternar navegación"
              >
                <span className="navbar-toggler-icon"></span>
              </button>
            </div>

            {/* --- RECTÁNGULO 2: LINKS --- */}
            <div className="col-12 col-lg-6">
              <div className="collapse navbar-collapse h-100" id="navbarNav">
                <ul className="navbar-nav w-100 h-100 d-lg-flex p-0 m-0">
                  <li className="nav-item flex-fill nav-rect-item">
                    <a
                      className="nav-link text-white py-3 py-lg-0"
                      href="/#inicio"
                      onClick={(e) => handleNavClick(e, 'inicio')}
                    >
                      Inicio
                    </a>
                  </li>
                  <li className="nav-item flex-fill nav-rect-item">
                    <a
                      className="nav-link text-white py-3 py-lg-0"
                      href="/#nosotros"
                      onClick={(e) => handleNavClick(e, 'nosotros')}
                    >
                      Nosotros
                    </a>
                  </li>
                  <li className="nav-item flex-fill nav-rect-item">
                    <a
                      className="nav-link text-white py-3 py-lg-0"
                      href="/#servicios"
                      onClick={(e) => handleNavClick(e, 'servicios')}
                    >
                      Servicios
                    </a>
                  </li>
                  <li className="nav-item flex-fill nav-rect-item">
                    <a
                      className="nav-link text-white py-3 py-lg-0"
                      href="/#contacto"
                      onClick={(e) => handleNavClick(e, 'contacto')}
                    >
                      Contacto
                    </a>
                  </li>

                  <ProfileMenu />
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

      {/* --- FOOTER --- */}
      <footer
        className="shadow-lg text-white"
        style={{
          backgroundImage: ` url(${fondoNav})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="container py-5">
          <div className="row g-4 g-lg-5">
            {/* --- COLUMNA 1 --- */}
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
              <h6 className="mt-4">RUC: 10293356055</h6>
            </div>

            {/* --- COLUMNA 2 --- */}
            <div className="col-lg-3 col-md-6">
              <h5 className="fw-bold text-uppercase mb-4">Enlaces Rápidos</h5>
              <ul className="list-unstyled mb-0">
                <li className="mb-2">
                  <a
                    className="text-white text-decoration-none"
                    href="/#inicio"
                    onClick={(e) => handleNavClick(e, 'inicio')}
                  >
                    Inicio
                  </a>
                </li>
                <li className="mb-2">
                  <a
                    className="text-white text-decoration-none"
                    href="/#nosotros"
                    onClick={(e) => handleNavClick(e, 'nosotros')}
                  >
                    Nosotros
                  </a>
                </li>
                <li className="mb-2">
                  <a
                    className="text-white text-decoration-none"
                    href="/#servicios"
                    onClick={(e) => handleNavClick(e, 'servicios')}
                  >
                    Servicios
                  </a>
                </li>
                <li className="mb-2">
                  <a
                    className="text-white text-decoration-none"
                    href="/#contacto"
                    onClick={(e) => handleNavClick(e, 'contacto')}
                  >
                    Ubicación
                  </a>
                </li>
              </ul>
            </div>

            {/* --- COLUMNA 3 --- */}
            <div className="col-lg-4 col-md-6">
              <h5 className="fw-bold text-uppercase mb-4">Redes Sociales</h5>
              <div className="fs-2">
                <a
                  href="https://www.facebook.com/topografo.profesional"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white me-4"
                >
                  <i className="bi bi-facebook"></i>
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white me-4"
                >
                  <i className="bi bi-instagram"></i>
                </a>
                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white me-4"
                >
                  <i className="bi bi-tiktok"></i>
                </a>
                <a
                  href="https://whatsapp.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white me-4"
                >
                  <i className="bi bi-whatsapp"></i>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* --- BARRA DE COPYRIGHT --- */}
        <div
          className="text-center p-3 text-white-50"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)' }}
        >
          © 2025 Copyright:
          <Link className="text-white ms-1" to="/">
            UnitecTopografia.com
          </Link>
        </div>
      </footer>
    </div>
  );
}
