import React from 'react';
import { Link } from 'react-router-dom';
import imagenTopo from '../../assets/fondo-2.png';
import misionTopo from '../../assets/mision.png';
import visonTopo from '../../assets/vision.png';
import servicioImagen from '../../assets/imaServicios.png';
import ubicacionTopo from '../../assets/mundi2.png';
import lugarTopo from '../../assets/ubicacion.png';
import nosotrosTopo from '../../assets/p2.png';

export default function HomePage() {
  return (
    <>
      {/* 1. HERO SECTION (INICIO) */}
      <section
        id="inicio"
        className="hero-section text-white d-flex align-items-center py-5 pb-5 position-relative"
        style={{
          minHeight: '91vh',
          backgroundImage: `url(${imagenTopo})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
        ></div>
        <div className="container position-relative" style={{ zIndex: 1 }}>
          <div className="row align-items-center g-5 py-5">
            <div className="col-lg-7 col-xl-6">
              <h1 className="display-4 fw-bold">Precisión y Calidad en Cada Plano</h1>
              <p className="lead my-4">
                Expertos en topografía, diseño e impresión de planos. Brindamos soluciones exactas para tus proyectos de ingeniería y construcción.
              </p>
              <div className="d-grid gap-2 d-md-flex">
                <a href="#servicios" className="btn btn-unitec-success rounded-0 btn-lg px-4 me-md-2">
                  Nuestros Servicios
                </a>
                <a href="#contacto" className="btn btn-outline-light rounded-0 btn-lg px-4">
                  Contáctanos
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SECCIÓN NOSOTROS */}
      <section id="nosotros" className="d-flex align-items-stretch" style={{ minHeight: '95vh' }}>
        <div className="container-fluid g-0">
          <div className="row g-0 flex-grow-1 h-100">
            {/* --- COLUMNA IZQUIERDA (SOBRE NOSOTROS) --- */}
            <div
              className="col-lg-6 d-flex align-items-center bg-unitec-gris-claro p-4 p-md-5"
              style={{
                backgroundImage: `url(${nosotrosTopo})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
              }}
            >
              <div className="p-2 p-md-4 p-xl-5">
                <h2 className="display-4 fw-bold mb-4">
                  SOBRE <br />
                  NOSOTROS
                </h2>
                <p className="lead fw-medium" style={{ fontSize: '1.15rem' }}>
                  En UNITEC Topografía somos especialistas en diseño e impresión de planos topográficos, brindando soluciones rápidas, precisas y profesionales para proyectos urbanos y rurales.
                  Ubicados en Arequipa, Majes - El Pedregal, ofrecemos servicios de alta calidad para ingenieros, arquitectos y empresas que requieren planos confiables y listos para ejecución.
                  Precisión, rapidez y atención personalizada: eso nos define.
                </p>
              </div>
            </div>

            {/* --- COLUMNA DERECHA (MISIÓN Y VISIÓN) --- */}
            <div className="col-lg-6 d-flex flex-column">
              {/* Misión */}
              <div
                className="position-relative overflow-hidden text-white flex-grow-1 p-4 p-md-5 d-flex align-items-center"
                style={{
                  backgroundImage: `url(${misionTopo})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                }}
              >
                <div
                  className="position-absolute top-0 start-0 w-100 h-100"
                  style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', zIndex: 0 }}
                ></div>

                <div className="position-relative p-2 p-xl-4" style={{ zIndex: 1 }}>
                  <h2 className="fw-bold mb-0 pb-3">Misión</h2>
                  <p className="lead mb-0 fs-5 pb-2">
                    Nuestra misión es contribuir al desarrollo y la planificación urbana y rural de la región, facilitando decisiones informadas con información precisa del terreno. Construimos relaciones sólidas basadas en confianza y transparencia.
                  </p>
                </div>
              </div>

              {/* Visión */}
              <div
                className="position-relative overflow-hidden text-white flex-grow-1 p-4 p-md-5 d-flex align-items-center"
                style={{
                  backgroundImage: `url(${visonTopo})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                }}
              >
                <div
                  className="position-absolute top-0 start-0 w-100 h-100"
                  style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', zIndex: 0 }}
                ></div>

                <div className="position-relative p-2 p-xl-4" style={{ zIndex: 1 }}>
                  <h2 className="fw-bold mb-0 pb-3">Visión</h2>
                  <p className="lead mb-0 fs-5">
                    Buscamos convertirnos en líderes en innovación tecnológica en topografía y diseño de planos, ofreciendo soluciones integrales y eficientes a nuestros clientes y superando sus expectativas.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SERVICES SECTION (3 Cards) */}
      <section
        id="servicios"
        className="mt-0 py-5 position-relative d-flex align-items-center"
        style={{
          minHeight: '95vh',
          backgroundImage: `url(${servicioImagen})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}
        ></div>

        <div className="container position-relative py-4 px-3 px-md-5" style={{ zIndex: 1 }}>
          <h2 className="text-center fw-bold display-5 mb-5 text-white">NUESTROS SERVICIOS</h2>

          <div className="row g-4 g-lg-5 justify-content-center mt-2">
            {/* Servicio 1: Impresión de Planos */}
            <div className="col-lg-4 col-md-6">
              <div
                className="card h-100 shadow border-0 text-center rounded-0"
                style={{ backgroundColor: 'rgba(189, 189, 186, 0.85)' }}
              >
                <div className="card-body p-4 d-flex flex-column">
                  <i className="bi bi-printer-fill fs-1 text-dark-unitec mb-3"></i>
                  <h3 className="card-title fw-bold">IMPRESIÓN DE PLANOS</h3>
                  <p className="card-text lead mb-0 fs-5">
                    Imprimimos y realizamos copias de todo tipo de planos en todos los formatos, desde A0 hasta A4, en color o blanco y negro. Este servicio se brinda de manera presencial en nuestro local.
                  </p>
                </div>
              </div>
            </div>

            {/* Servicio 2: Citas */}
            <div className="col-lg-4 col-md-6">
              <div
                className="card h-100 shadow border-0 text-center rounded-0"
                style={{ backgroundColor: 'rgba(189, 189, 186, 0.85)' }}
              >
                <div className="card-body p-4 d-flex flex-column">
                  <i className="bi bi-calendar-check-fill fs-1 text-dark-unitec mb-3"></i>
                  <h3 className="card-title fw-bold">CITAS A CAMPO</h3>
                  <p className="card-text lead mb-3 fs-5 flex-grow-1">
                    ¿Necesitas un levantamiento o una visita técnica? Propón una fecha para tu cita. Se realizan trabajos en todo el Perú.
                  </p>
                  <Link
                    to="/solicitar-cita"
                    className="btn btn-unitec-success btn-lg rounded-0 mt-auto p-2"
                    style={{ letterSpacing: '1px' }}
                  >
                    Solicitar Cita
                  </Link>
                </div>
              </div>
            </div>

            {/* Servicio 3: Pedidos Especiales */}
            <div className="col-lg-4 col-md-6">
              <div
                className="card h-100 shadow border-0 text-center rounded-0"
                style={{ backgroundColor: 'rgba(189, 189, 186, 0.85)' }}
              >
                <div className="card-body p-4 d-flex flex-column">
                  <i className="bi bi-file-earmark-ruled-fill fs-1 text-dark-unitec mb-3"></i>
                  <h3 className="card-title fw-bold">PEDIDOS ESPECIALES</h3>
                  <p className="card-text lead mb-3 fs-5 flex-grow-1">
                    Solicita planos específicos como planos de ubicación, perimétricos, lotización, autoavalúo o memorias descriptivas y obtendrás una fecha para recogerlos.
                  </p>
                  <Link
                    to="/solicitar-pedido-especial"
                    className="btn btn-unitec-success btn-lg rounded-0 mt-auto p-2"
                    style={{ letterSpacing: '1px' }}
                  >
                    Realizar Pedido
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SECCIÓN UBICACIÓN (CONTACTO) */}
      <section
        id="contacto"
        className="py-5 position-relative d-flex align-items-center"
        style={{
          minHeight: '92vh',
          backgroundImage: `url(${ubicacionTopo})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}
        ></div>

        <div className="container position-relative" style={{ zIndex: 1, maxWidth: '960px' }}>
          <h2 className="text-center display-5 fw-bold mb-4 text-white pb-2">UBICACIÓN</h2>

          <div
            className="card shadow-lg border-0 overflow-hidden rounded-0"
            style={{
              backgroundColor: 'rgba(189, 189, 186, 0.85)',
              minHeight: '400px',
            }}
          >
            <div className="row g-0">
              {/* --- COLUMNA 1: INFORMACIÓN --- */}
              <div className="col-md-6 p-4 ps-md-5 pt-md-4 d-flex flex-column justify-content-center">
                <p className="mb-2 fw-bold">Dirección:</p>
                <p className="mb-2">
                  <i className="bi bi-geo-alt-fill me-2"></i>Calle Falsa 123, Majes - Pedregal, Arequipa, Perú
                </p>
                <p className="mb-2">
                  <i className="bi bi-telephone-fill me-2"></i>Teléfono: +51 959 896 851
                </p>
                <p className="mb-2">
                  <i className="bi bi-envelope-fill me-2"></i>Email: info@unitec.com
                </p>
                <p className="mb-2 fw-bold mt-2">Horario de atención:</p>
                <p className="mb-1">
                  <i className="bi bi-clock-fill me-2"></i>Lunes a Viernes: 9:00 a 18:00
                </p>
                <p className="mb-2">
                  <i className="bi bi-clock-fill me-2 invisible"></i>Sábados: 9:00 a 13:00
                </p>
                <p className="mb-2 fw-bold">Atendemos en:</p>
                <p className="mb-1">
                  <i className="bi bi-map-fill me-2"></i>Majes / Caylloma / Arequipa
                </p>
                <p className="mb-2">
                  <i className="bi bi-map-fill me-2 invisible"></i>Todo el Perú
                </p>

                <p className="text-muted fst-italic mt-2 mb-0">
                  “Estamos ubicados estratégicamente para brindarte un servicio rápido, confiable y siempre cerca de ti.”
                </p>
              </div>

              {/* --- COLUMNA 2: IMAGEN RESPONSIVE --- */}
              <div className="col-md-6 d-flex align-items-stretch p-0">
                <a
                  href="https://maps.app.goo.gl/k1ensj6hjjZpXggr9"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="d-block w-100 h-100"
                >
                  <img
                    src={lugarTopo}
                    className="img-fluid w-100 h-100"
                    style={{ minHeight: '300px', maxHeight: '460px', objectFit: 'cover' }}
                    alt="Oficina Unitec"
                  />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
