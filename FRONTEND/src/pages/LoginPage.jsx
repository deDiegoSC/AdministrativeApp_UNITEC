import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

import imagenFormulario from '../assets/fondo-nav.png';
import logo from '../assets/logo-naranja.png';
import img1 from '../assets/fondo-2.png';
import img2 from '../assets/servicioplano.png';
import img3 from '../assets/servicioplano2.png';
import img4 from '../assets/animacion.png';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [unverifiedEmail, setUnverifiedEmail] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUnverifiedEmail(false);

    try {
      // Llamamos al login y esperamos el rol de respuesta
      const userRole = await login(email, password);

      toast.success('¡Bienvenido!');

      // REDIRECCIÓN SEGÚN ROL
      if (userRole === 'ROLE_ADMIN' || userRole === 'ROLE_BOSS' || userRole === 'ADMIN' || userRole === 'BOSS') {
        navigate('/admin/dashboard'); // Al ERP
      } else {
        navigate('/'); // Al Home (Cliente)
      }
    } catch (error) {
      console.error(error);
      const status = error.response?.status;
      const code = error.response?.data?.code;
      const backendMessage = error.response?.data?.message;

      if (status === 403 || code === 'EMAIL_NOT_VERIFIED' || (backendMessage && backendMessage.toLowerCase().includes('verificar'))) {
        setUnverifiedEmail(true);
        toast.error(backendMessage || 'Debes verificar tu correo electrónico antes de iniciar sesión.');
      } else {
        toast.error(backendMessage || 'Credenciales incorrectas o error de conexión');
      }
    }
  };

  // --- ESTILOS REUTILIZABLES ---
  const styles = {
    input: {
      backgroundColor: 'transparent',
      border: 'none',
      borderBottom: '1px solid rgba(255, 255, 255, 0.5)',
      borderRadius: 0,
      color: 'white',
      padding: '10px 0',
    },
    label: {
      color: 'rgba(255, 255, 255, 0.7)',
      textTransform: 'uppercase',
      fontSize: '0.8rem',
      letterSpacing: '1px',
      marginBottom: '5px',
    },
    overlay: {
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },
    formColumn: {
      backgroundColor: 'rgba(33, 37, 41, 0.50)',
      backdropFilter: 'blur(10px)',
    },
  };

  return (
    <section
      className="min-vh-100 d-flex align-items-center justify-content-center position-relative login-animated-bg"
      style={{
        '--img1': `url(${img1})`,
        '--img2': `url(${img2})`,
        '--img3': `url(${img3})`,
        '--img4': `url(${img4})`,
        padding: '40px 0',
      }}
    >
      {/* Overlay Oscuro */}
      <div className="position-absolute top-0 start-0 w-100 h-100" style={styles.overlay}></div>

      <div className="container position-relative" style={{ zIndex: 1, maxWidth: '900px' }}>
        <div className="card border-0 shadow-lg overflow-hidden rounded-0 bg-transparent">
          <div className="row g-0">
            {/* --- COLUMNA DERECHA (BRANDING) --- */}
            <div className="col-lg-6 d-none d-lg-flex align-items-center justify-content-center position-relative">
              <img
                src={imagenFormulario}
                className="position-absolute w-100 h-100 object-fit-cover"
                alt="Fondo"
                style={{ filter: 'brightness(0.7)' }}
              />

              <div className="position-relative text-center text-white p-5">
                <Link to="/" className="text-decoration-none text-white">
                  <img
                    src={logo}
                    alt="Logo Unitec"
                    className="mb-2"
                    style={{ maxHeight: '200px', width: 'auto' }}
                  />
                  <h2 className="display-5 fw-bold mb-3">UNITEC TOPOGRAFÍA</h2>
                </Link>

                <p className="lead">Simplifica tu trabajo, optimiza tu tiempo con nuestros servicios profesionales.</p>

                <div className="mt-4" style={{ width: '50px', height: '4px', backgroundColor: '#fff', margin: '0 auto' }}></div>
              </div>
            </div>

            {/* --- COLUMNA IZQUIERDA (FORMULARIO) --- */}
            <div className="col-lg-6 p-5 d-flex flex-column justify-content-center" style={styles.formColumn}>
              <div className="mb-4">
                <h3 className="text-white fw-bold mb-1">BIENVENIDO</h3>
                <p className="text-white-50">Inicia sesión para continuar.</p>
              </div>

              {unverifiedEmail && (
                <div className="alert alert-warning rounded-0 border-0 mb-4" role="alert">
                  <div className="fw-bold mb-1">Correo pendiente de verificación</div>
                  <div className="small mb-2">
                    Revisa tu bandeja de entrada o solicita un nuevo enlace de activación.
                  </div>
                  <Link to="/resend-verification" className="btn btn-sm btn-dark rounded-0 fw-bold">
                    Reenviar correo de verificación
                  </Link>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* EMAIL */}
                <div className="mb-4">
                  <label style={styles.label}>EMAIL</label>
                  <input
                    type="email"
                    className="form-control shadow-none"
                    style={styles.input}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                {/* PASSWORD */}
                <div className="mb-4">
                  <label style={styles.label}>CONTRASEÑA</label>
                  <input
                    type="password"
                    className="form-control shadow-none"
                    style={styles.input}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="d-grid mt-5">
                  <button
                    type="submit"
                    className="btn btn-light w-100 rounded-0 fw-bold py-3"
                    style={{ letterSpacing: '1px' }}
                  >
                    INGRESAR
                  </button>
                </div>
              </form>

              <div className="text-center mt-4">
                <p className="text-white-50 mb-2" style={{ fontSize: '0.9rem' }}>
                  ¿No tienes una cuenta?{' '}
                  <Link to="/register" className="text-white fw-bold text-decoration-none">
                    Regístrate aquí
                  </Link>
                </p>
                <p className="text-white-50 mb-0" style={{ fontSize: '0.85rem' }}>
                  ¿No recibiste el correo de activación?{' '}
                  <Link to="/resend-verification" className="text-warning fw-bold text-decoration-none">
                    Reenviar verificación
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
