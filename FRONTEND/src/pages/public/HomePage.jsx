import React from 'react';
import { Link } from 'react-router-dom';
import imagenTopo from '../../assets/fondo-2.png';
import misionTopo from '../../assets/mision.png';
import visonTopo from '../../assets/vision.png';
import servicioImagen from '../../assets/imaServicios.png'
import ubicacionTopo from '../../assets/mundi2.png'
import lugarTopo from '../../assets/ubicacion.png'
import nosotrosTopo from '../../assets/p2.png'

export default function HomePage() {
  return (
    <>
      {/* 1. HERO SECTION (INICIO) */}
      <section
        id="inicio" // <-- ID PARA EL ENLACE DEL NAVBAR
        className="hero-section text-white d-flex align-items-center py-5 pb-5"
        style={{
          minHeight: '91vh',
          backgroundImage: `url(${imagenTopo})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'

        }} // Damos altura al "hero"
      >
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }} // Capa oscura semitransparente
        ></div>
        <div className="container position-relative" style={{ zIndex: 1 }}> {/* Añadimos position-relative y zIndex */}
          <div className="row align-items-center g-5 py-5">
            <div className="col-lg-6">
              <h1 className="display-4 fw-bold">Precisión y Calidad en Cada Plano</h1>
              <p className="lead my-4">Expertos en topografía, diseño e impresión de planos. Brindamos soluciones exactas para tus proyectos de ingeniería y construcción.</p>
              <div className="d-grid gap-2 d-md-flex">
                <a href="#servicios" className="btn btn-unitec-success rounded-0 btn-lg px-4 me-md-2">Nuestros Servicios</a>
                <a href="#contacto" className="btn btn-outline-light rounded-0 btn-lg px-4">Contáctanos</a>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/** segunda parte de la pagina */}

      <section
        id="nosotros"
        className="d-flex align-items-stretch" // <-- d-flex align-items-stretch para que las columnas se estiren
        style={{ minHeight: '95vh' }}
      >
        <div className="container-fluid g-0"> {/* Usamos container-fluid y g-0 para quitar márgenes y paddings */}
          <div className="row g-0 flex-grow-1"> {/* g-0 para quitar el espacio entre columnas, flex-grow-1 para que ocupe la altura */}

            {/* --- COLUMNA IZQUIERDA (SOBRE NOSOTROS con fondo gris) --- */}
            <div className="col-lg-6 d-flex align-items-center bg-unitec-gris-claro"
 style={{
                  backgroundImage: `url(${nosotrosTopo})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  padding: '5rem' // Padding para el contenido dentro de la tarjeta
                }}
            >
              <div className='p-5'>
                <h2 className="  display-4 fw-bold mb-4">SOBRE <br></br>NOSOTROS</h2>
                <p className="lead fw-medium" style={{ fontSize: '1.2rem' }}>
                  En UNITEC Topografía somos especialistas en diseño e impresión de planos topográficos, brindando soluciones rápidas, precisas y profesionales para proyectos urbanos y rurales.
                  Ubicados en Arequipa, Majes - El Pedregal, ofrecemos servicios de alta calidad para ingenieros, arquitectos y empresas que requieren planos confiables y listos para ejecución.
                  Precisión, rapidez y atención personalizada: eso nos define.
                </p>
              </div>
            </div>

            {/* --- COLUMNA DERECHA (MISIÓN Y VISIÓN - cada una 50% de la altura) --- */}
            <div className="col-lg-6 d-flex flex-column"> {/* <-- d-flex flex-column para apilar Misión y Visión */}

              {/* Misión (50% de la altura de la columna derecha) */}
              <div
                className="position-relative overflow-hidden text-white flex-grow-1" // flex-grow-1 para que ocupe el espacio
                style={{
                  backgroundImage: `url(${misionTopo})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  padding: '5rem' // Padding para el contenido dentro de la tarjeta
                }}
              >
                {/* Overlay oscuro para legibilidad del texto */}
                <div
                  className="position-absolute top-0 start-0 w-100 h-100"
                  style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', zIndex: 0 }}
                ></div>

                <div className="position-relative" style={{ zIndex: 1 }}>
                  <h2 className='fw-bold mb-0 pb-4'>Mision</h2>
                  <p className=" lead mb-0 fs-5 pb-2">
                    Nuestra misión es contribuir al desarrollo y la planificación urbana y
                    rural de la región, facilitando decisiones informadas con información
                    precisa del terreno. Construimos relaciones sólidas basadas en confianza
                    y transparencia.
                  </p>
                </div>
              </div>

              {/* Visión (el otro 50% de la altura de la columna derecha) */}
              <div
                className="position-relative overflow-hidden text-white flex-grow-1" // flex-grow-1 para que ocupe el espacio
                style={{
                  backgroundImage: `url(${visonTopo})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  padding: '6rem' // Padding para el contenido dentro de la tarjeta
                }}
              >
                {/* Overlay oscuro para legibilidad del texto */}
                <div
                  className="position-absolute top-0 start-0 w-100 h-100"
                  style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', zIndex: 0 }}
                ></div>

                <div className="position-relative" style={{ zIndex: 1 }}>
                  <h2 className="fw-bold mb-0 pb-4">Visión</h2>
                  <p className="lead mb-0 fs-5">
                    Buscamos convertirnos en líderes en innovación tecnológica en
                    topografía y diseño de planos, ofreciendo soluciones integrales
                    y eficientes a nuestros clientes y superando sus expectativas.
                  </p>
                </div>
              </div>

            </div> {/* Fin Columna Derecha */}

          </div> {/* Fin Row */}
        </div> {/* Fin Container-fluid */}
      </section>

      {/* 3. SERVICES SECTION (3 Cards) */}
      <section
        id="servicios"
        className="mt-0 py-3  position-relative"
        style={{
          minHeight: '95vh',
          backgroundImage: `url(${servicioImagen})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          //backgroundAttachment: 'fixed' // (Lo dejé comentado como lo tenías)
        }}
      >

        {/* Capa Oscura (Overlay) */}
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}
        ></div>

        {/* Contenedor de contenido (encima del overlay) */}
        <div className="container-fluid position-relative p-5" style={{ zIndex: 1 }}>

          <h2 className="text-center fw-bold display-4 fw-bold mb-5 text-white">NUESTROS SERVICIOS</h2>

          <div className="row g-5 justify-content-center mt-2">

            {/* Servicio 1: Impresión de Planos */}
            <div className="col-lg-4 col-md-6">
              {/* --- CAMBIO 2 ---
          Añadí "h-100", "shadow", "border-0" para que sea IDÉNTICA a las otras.
          Quité "rounded-3" (que no estaba) para que sea RECTANGULAR.
        */}
              <div className="card h-100 shadow border-0 text-center" style={{
                backgroundColor: 'rgba(189, 189, 186, 0.8)' // <-- Gris claro al 80% de opacidad
              }}>
                {/* (Corregí tu div interno para que use "card-body") */}
                <div className="card-body p-4">
                  <i className="bi bi-printer-fill fs-1 text-dark-unitec mb-3"></i>
                  <h2 className="card-title fw-bold">IMPRESION DE PLANOS</h2>
                  <p className="card-text lead mb-0 fs-5 mb-2">Imprimimos y realizamos copias de todo tipo
                    de planos en todos los formatos, desde A0 hasta A4, en color o blanco y negro.
                    Este servicio se brinda de manera presencial en nuestro local.</p>
                  {/*<a href="#contacto" className="btn btn-unitec-success btn-lg px-4 ">Contáctanos</a>*/}
                </div>
              </div>
            </div>

            {/* Servicio 2: Citas (ESTE SÍ REDIRIGE) */}
            <div className="col-lg-4 col-md-6">
              {/* --- CAMBIO 3 ---
          Quité "rounded-3" para que sea RECTANGULAR.
        */}
              <div className="card h-100 shadow border-0 text-center" style={{
                backgroundColor: 'rgba(189, 189, 186, 0.8)' // <-- Gris claro al 80% de opacidad
              }}>
                <div className="card-body p-4 d-flex flex-column">
                  <i className="bi bi-calendar-check-fill fs-1 text-dark-unitec mb-3"></i>
                  <h3 className="card-title fw-bold">CITAS A CAMPO</h3>
                  <p className="card-text lead mb-2 fs-5 pb-3">¿Necesitas un levantamiento o una
                    visita técnica? Propón una fecha para tu cita. Se realizan trabajos en todo el Perú</p>
                  <Link to="/solicitar-cita"
                    type="submit"
                    className="btn btn-unitec-success btn-lg rounded-0  mt-3 p-2"
                    style={{ letterSpacing: '1px' }}
                  >
                    Solicitar Cita
                  </Link>
                </div>
              </div>
            </div>

            {/* Servicio 3: Pedidos Especiales (ESTE SÍ REDIRIGE) */}
            <div className="col-lg-4 col-md-6">
              {/* --- CAMBIO 4 ---
          Quité "rounded-3" para que sea RECTANGULAR.
        */}
              <div className="card h-100 shadow border-0 text-center " style={{
                backgroundColor: 'rgba(189, 189, 186, 0.8)' // <-- Gris claro al 80% de opacidad
              }}>
                <div className="card-body p-4 d-flex flex-column">
                  <i className="bi bi-file-earmark-ruled-fill fs-1 text-dark-unitec mb-3"></i>
                  <h3 className="card-title fw-bold">PEDIDOS ESPECIALES</h3>
                  <p className="card-text lead mb-2 fs-5">Solicita planos específicos como de
                    planos de ubicación, perimétricos, lotización, autoavalúo o memorias descriptivas
                    y otendras una fecha para recogerlos.</p>
                  <Link to="/solicitar-pedido-especial"
                    type="submit"
                    className="btn btn-unitec-success btn-lg rounded-0  p-2"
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

      {/* 4. CONTACT US SECTION */}
      {/* --- 4. SECCIÓN UBICACIÓN (CONTACTO) --- */}
      {/* --- 4. SECCIÓN UBICACIÓN (CONTACTO) --- */}
      <section
        id="contacto"
        className="py-5 position-relative"
        style={{
          minHeight: '92vh',
          backgroundImage: `url(${ubicacionTopo})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >

        {/* Overlay oscuro */}
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}
        ></div>

        {/* Contenedor principal de la sección */}
        <div className="container position-relative " style={{ zIndex: 1, maxWidth: '960px' }}>

          {/* Título de la sección */}
          <h2 className="text-center display-4 fw-bold mb-4 text-white pb-2">UBICACIÓN</h2>

          {/* --- TARJETA PRINCIPAL (AHORA CON DIVISIONES MÁS ESPECÍFICAS) --- */}
          <div className="card shadow-lg border-0 d-flex flex-row" // <-- Añadimos d-flex flex-row aquí
            style={{
              backgroundColor: 'rgba(189, 189, 186, 0.8)', // Fondo transparente
              minHeight: '400px' // Altura mínima para que la imagen no se vea muy aplastada
            }}>

            {/* --- COLUMNA 1: INFORMACIÓN (MITAD IZQUIERDA) --- */}
            {/* Le ponemos padding solo a la columna de texto, no al card-body completo */}
            <div className="col-md-6 ps-5 pt-4">
              <p className="mb-2 fw-bold">Direcion :</p>
              <p className="mb-2"><i className="bi bi-geo-alt-fill me-2"></i>Dirección: Calle Falsa 123, Arequipa, Perú</p>
              <p className="mb-2"><i className="bi bi-telephone-fill me-2"></i>Teléfono: +51 987 654 321</p>
              <p className="mb-2"><i className="bi bi-envelope-fill me-2"></i>Email: info@unitec.com</p>
              <p className="mb-2 fw-bold">Horario de atención :</p>
              <p className="mb-2"><i className="bi bi-clock-fill me-2"></i>Lunes a Viernes: 9:00 a 18:00</p>
              <p className="mb-2"><i className="bi bi-clock-fill me-2 invisible"></i>Sábados: 9:00 a 13:00</p>
              <p className="mb-2 fw-bold">Atendemos en:</p>
              <p className="mb-2"><i className="bi bi-map-fill me-2"></i>Majes / Caylloma / Arequipa</p>
              <p className="mb-2"><i className="bi bi-map-fill me-2 invisible"></i>Todo Arequipa</p>
              <p className="mb-2"><i className="bi bi-map-fill me-2 invisible"></i>Todo el Perú</p>

              {/* Frase final */}
              <p className="text-muted fst-italic mt-0">
                “Estamos ubicados estratégicamente para brindarte un servicio rápido, confiable y siempre cerca de ti.”
              </p>

            </div>

            {/* --- COLUMNA 2: IMAGEN (MITAD DERECHA, OCUPANDO TODO EL ESPACIO) --- */}
            {/* Ocupa el 50% y está sin padding interno para pegarse a los bordes */}
            <div className="col-md-6 d-flex align-items-stretch p-0"> {/* <-- Añadimos d-flex align-items-stretch y p-0 */}
              <a
                href="https://maps.app.goo.gl/k1ensj6hjjZpXggr9" // <-- CAMBIA ESTA URL por tu enlace
                target="_blank"                     // <-- Hace que se abra en una pestaña nueva
                rel="noopener noreferrer"             // <-- Seguridad para enlaces externos
                className="d-block w-100 h-100"     // <-- Clases para que el enlace ocupe todo el espacio

              ><img
                  src={lugarTopo} // <-- Asegúrate de importar esta imagen en HomePage.jsx
                  className="img-fluid " //w-100 h-100 object-fit-cover
                  style={{ height: '440px', width: '470px', objectFit: 'cover' }} // <-- img-fluid, w-100, h-100, object-fit-cover
                  alt="Oficina Unitec"
                /></a>

            </div>

          </div> {/* Fin de la tarjeta (card) */}

        </div> {/* Fin del container */}
      </section>
    </>
  );
}