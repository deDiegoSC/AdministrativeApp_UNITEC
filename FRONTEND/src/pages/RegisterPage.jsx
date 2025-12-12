import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserPublic } from '../services/userService';
import imagenFondo from '../assets/topo.png'; // Misma imagen o diferente
import imagenFromulario from '../assets/fondo-nav.png'
import toast from 'react-hot-toast';
import logo from '../assets/logo-naranja.png'
import img1 from '../assets/fondo-2.png'
import img2 from '../assets/servicioplano.png'
import img3 from '../assets/servicioplano2.png'
import img4 from '../assets/animacion.png'

export default function RegisterPage() {
   const [formData, setFormData] = useState({
    name: '',
    dni: '',
    email: '',
    phone: '',
    password: '',
    // El rol se añade al enviar
  });
  const navigate = useNavigate();

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Preparamos los datos para el backend
    const dataToSend = {
      ...formData,
      role: 'USER', // Rol fijo para registros públicos
    };

    // Usamos Toast Promise para la experiencia de usuario
    toast.promise(
      createUserPublic(dataToSend),
      {
        loading: 'Creando cuenta...',
        success: '¡Cuenta creada! Por favor inicia sesión.',
        error: (err) => `Error: ${err.response?.data?.message || 'Error al registrar'}`,
      }
    ).then(() => {
      navigate('/login');
    }).catch(err => console.error(err));
  };

  // --- ESTILOS ---
  const inputStyle = {
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '1px solid rgba(255, 255, 255, 0.5)',
    borderRadius: 0,
    color: 'white',
    padding: '10px 0',
  };

  const labelStyle = {
    color: 'rgba(255, 255, 255, 0.7)',
    textTransform: 'uppercase',
    fontSize: '0.8rem',
    letterSpacing: '1px',
    marginBottom: '5px'
  };

  return (
    <section
      className="min-vh-100 d-flex align-items-center justify-content-center position-relative login-animated-bg"
      style={{
        '--img1': `url(${img1})`,
        '--img2': `url(${img2})`,
        '--img3': `url(${img3})`,
        '--img4': `url(${img4})`, // <-- La nueva variable

        paddingTop: '40px',
        paddingBottom: '40px'
      }}
    >
      <div className="position-absolute top-0 start-0 w-100 h-100" style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}></div>

      <div className="container position-relative" style={{ zIndex: 1, maxWidth: '1000px' }}>
        <div className="card border-0 shadow-lg overflow-hidden rounded-0 bg-transparent">
          <div className="row g-0">

            {/* 2. COLUMNA DERECHA: IMAGEN/BRANDING */}
            <div className="col-lg-6 d-none d-lg-flex align-items-center justify-content-center position-relative">
              <img src={imagenFromulario} className="position-absolute w-100 h-100 object-fit-cover" alt="Fondo" style={{ filter: 'brightness(0.6)' }} />
              <div className="position-relative text-center text-white p-4">
                <Link to="/" className="text-decoration-none text-white">
                  <img
                    src={logo}
                    alt="Logo Unitec"
                    className="mb-2" // Margen inferior
                    style={{ maxHeight: '200px', width: 'auto' }} // Ajusta el tamaño
                  />
                  <h2 className="fw-bold">ÚNETE A UNITEC</h2>
                </Link>
                <p className="mt-2">Accede a servicios de topografía de alta precisión y gestiona tus proyectos eficientemente.</p>
              </div>
            </div>



            {/* 1. COLUMNA IZQUIERDA: FORMULARIO */}
            <div
              className="col-lg-6 p-5"
              style={{ backgroundColor: 'rgba(33, 37, 41, 0.85)', backdropFilter: 'blur(10px)' }}
            >
              <h3 className="text-white fw-bold mb-1">CREAR CUENTA</h3>
              <p className="text-white-50 mb-4">Únete a nosotros para gestionar tus pedidos.</p>

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-12">
                    <label style={labelStyle}>NOMBRE O RAZÓN SOCIAL</label>
                    <input type="text" name="name"
                      style={inputStyle}
                      className="form-control shadow-none"
                      onChange={handleFormChange} required />
                  </div>
                  <div className='row pt-3'>
                    <div className="col-md-6">
                      <label style={labelStyle}>DNI / RUC</label>
                      <input type="text" name="dni"
                        style={inputStyle}
                        className="form-control shadow-none"
                        onChange={handleFormChange} required />
                    </div>
                    <div className="col-md-6">
                      <label style={labelStyle}>CELULAR</label>
                      <input type="text" name="phone"
                        style={inputStyle}
                        className="form-control shadow-none"
                        onChange={handleFormChange} required />
                    </div>
                  </div>
                  <div className="col-12">
                    <label style={labelStyle}>EMAIL</label>
                    <input type="email" name="email"
                      style={inputStyle}
                      className="form-control shadow-none"
                      onChange={handleFormChange} required />
                  </div>
                  <div className="col-12">
                    <label style={labelStyle}>CONTRASEÑA</label>
                    <input type="password"
                      name="password" style={inputStyle}
                      className="form-control shadow-none"
                      onChange={handleFormChange} required />
                  </div>

                  <div className="col-12 mt-4">
                    <button type="submit" className="btn btn-light w-100 rounded-0 fw-bold py-3" style={{ letterSpacing: '1px' }}>
                      REGISTRARSE
                    </button>
                  </div>
                </div>
              </form>

              <div className="text-center mt-4">
                <p className="text-white-50 mb-0" style={{ fontSize: '0.9rem' }}>
                  ¿Ya tienes una cuenta? <Link to="/login" className="text-white fw-bold text-decoration-none">Inicia Sesión</Link>
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}