import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import imagenTopo from '../../assets/servicioplano.png'; // Fondo de la sección
import ubiServi from '../../assets/ubicacion.png'; // Imagen lateral (puedes cambiarla)

export default function CitaClientePage() {
  const navigate = useNavigate();
  
  // 1. ESTADO (tomado de tu formulario de Citas)
  const [formData, setFormData] = useState({
    nombres: '',
    celular: '',
    email: '',
    fecha: '',
    hora: '',
    ubicacion: ''
  });

  // 2. LÓGICA (tomada de tu formulario de Citas)
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Datos de la propuesta de cita:", formData);
    alert("¡Propuesta de cita enviada! Gracias. Te contactaremos pronto para confirmar.");
    navigate('/'); 
  };

  // 3. ESTILOS (tomados de tu formulario de Pedidos)
  const inputStyle = {
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '1px solid rgba(255, 255, 255, 0.5)', // Línea blanca sutil
    borderRadius: 0,
    color: 'white',
    padding: '8px 0',
  };

  const labelStyle = {
    color: 'rgba(255, 255, 255, 0.7)', // Texto gris claro
    textTransform: 'uppercase',
    fontSize: '0.8rem',
    letterSpacing: '1px',
    marginBottom: '1px'
  };

  return (
    <section
      className="min-vh-100 d-flex align-items-center justify-content-center position-relative "
      style={{
        paddingTop: '10px', 
        paddingBottom: '60px', 
        backgroundImage: `url(${imaCita})`, // Fondo de sección
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Capa oscura (opcional, si la imagen de fondo no es la misma) */}
      {/* <div 
        className="position-absolute top-0 start-0 w-100 h-100" 
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
      ></div> */}

      <div className="container position-relative" style={{ zIndex: 1 }}>

        {/* --- TARJETA DIVIDIDA --- */}
        <div className="card border-0 shadow-lg overflow-hidden rounded-0 bg-transparent">
          <div className="row g-0">

            {/* 1. COLUMNA IZQUIERDA: FORMULARIO */}
            <div 
              className="col-lg-7 p-5"
              style={{ backgroundColor: 'rgba(33, 37, 41, 0.70)' }} // Fondo oscuro transparente
            >
              <h2 className="text-white fw-bold mb-1">PROPÓN TU CITA A CAMPO</h2>
              <p className="text-white-50 ">Envía una propuesta de fecha para una cita.</p>

              <form onSubmit={handleSubmit}>
                <div className="row g-3">

                  {/* --- CAMPOS DEL FORMULARIO DE CITAS --- */}
                  
                  <div className="col-12">
                    <input 
                      type="text" 
                      name="nombres"
                      style={inputStyle}
                      className="form-control shadow-none"
                      onChange={handleChange}
                      placeholder="NOMBRES COMPLETOS" 
                      required 
                    />
                  </div>

                  <div className="col-md-6">
                    <input 
                      type="tel" 
                      name="celular"
                      style={inputStyle}
                      className="form-control shadow-none"
                      onChange={handleChange}
                      placeholder="CELULAR" 
                      required 
                    />
                  </div>

                  <div className="col-md-6">
                    <input 
                      type="email" 
                      name="email"
                      style={inputStyle}
                      className="form-control shadow-none"
                      onChange={handleChange}
                      placeholder="EMAIL" 
                      required 
                    />
                  </div>

                  <div className="col-md-6">
                    <label style={labelStyle}>FECHA DE CITA</label>
                    <input 
                      type="date" 
                      name="fecha"
                      style={inputStyle}
                      className="form-control shadow-none"
                      onChange={handleChange}
                      required 
                    />
                  </div>

                  <div className="col-md-6">
                    <label style={labelStyle}>HORA DE CITA</label>
                    <input 
                      type="time" 
                      name="hora"
                      style={inputStyle}
                      className="form-control shadow-none"
                      onChange={handleChange}
                      required 
                    />
                  </div>

                  <div className="col-12">
                    <input 
                      type="text" 
                      name="ubicacion"
                      style={inputStyle}
                      className="form-control shadow-none"
                      onChange={handleChange}
                      placeholder="UBICACIÓN / DIRECCIÓN" 
                    />
                  </div>
                  
                  {/* Botón */}
                  <div className="col-12 mt-4 pt-2">
                    <button
                      type="submit"
                      className="btn btn-light w-100 rounded-0 fw-bold py-3"
                      style={{ letterSpacing: '1px' }}
                    >
                      ENVIAR PROPUESTA
                    </button>
                  </div>

                </div>
              </form>
            </div>

            {/* 2. COLUMNA DERECHA: IMAGEN */}
            <div className="col-lg-5 d-none d-lg-block">
              <img
                src={ubiServi} // Imagen lateral
                alt="Topografía"
                className="w-100 h-100 object-fit-cover"
              />
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}