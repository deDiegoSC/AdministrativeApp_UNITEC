import React, { useEffect, useState, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { verifyEmail } from '../../services/userService';
import logo from '../../assets/logo-naranja.png';
import fondoNav from '../../assets/fondo-nav.png';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  // 'verifying' | 'success' | 'error'
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('Estamos validando tu enlace de verificación...');
  const hasCalledRef = useRef(false);

  useEffect(() => {
    // Evita doble llamada en React StrictMode (que invalidaría el token en el segundo llamado)
    if (hasCalledRef.current) return;
    hasCalledRef.current = true;

    if (!token) {
      setStatus('error');
      setMessage('No se proporcionó un token de verificación válido en la URL.');
      return;
    }

    verifyEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res?.message || '¡Tu correo electrónico ha sido verificado exitosamente!');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(
          err.response?.data?.message ||
            'El enlace de verificación es inválido o ha expirado.'
        );
      });
  }, [token]);

  return (
    <section
      className="min-vh-100 d-flex align-items-center justify-content-center position-relative"
      style={{
        backgroundImage: `url(${fondoNav})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}
      ></div>

      <div className="container position-relative" style={{ zIndex: 1, maxWidth: '520px' }}>
        <div
          className="card border-0 shadow-lg overflow-hidden rounded-0"
          style={{ backgroundColor: 'rgba(33, 37, 41, 0.95)', backdropFilter: 'blur(10px)' }}
        >
          <div className="card-body p-5 text-center">
            <div className="mb-4">
              <Link to="/">
                <img src={logo} alt="Logo Unitec" style={{ maxHeight: '100px' }} />
              </Link>
            </div>

            {status === 'verifying' && (
              <>
                <div className="spinner-border text-warning mb-4" style={{ width: '3.5rem', height: '3.5rem' }} role="status">
                  <span className="visually-hidden">Verificando...</span>
                </div>
                <h3 className="text-white fw-bold mb-3">Verificando tu correo...</h3>
                <p className="text-white-50 mb-0">{message}</p>
              </>
            )}

            {status === 'success' && (
              <>
                <i className="bi bi-check-circle-fill text-success mb-3 d-block" style={{ fontSize: '4.5rem' }}></i>
                <h3 className="text-white fw-bold mb-3">¡Correo Verificado!</h3>
                <p className="text-white-50 mb-4">{message}</p>
                <p className="text-white-50 small mb-4">
                  Tu cuenta en UNITEC Topografía ya está activa. Ahora puedes iniciar sesión y gestionar tus servicios.
                </p>
                <Link to="/login" className="btn btn-warning w-100 fw-bold py-3 rounded-0">
                  INICIAR SESIÓN
                </Link>
              </>
            )}

            {status === 'error' && (
              <>
                <i className="bi bi-x-circle-fill text-danger mb-3 d-block" style={{ fontSize: '4.5rem' }}></i>
                <h3 className="text-white fw-bold mb-3">Error de Verificación</h3>
                <p className="text-white-50 mb-4">{message}</p>
                <div className="d-grid gap-3">
                  <Link to="/resend-verification" className="btn btn-warning fw-bold py-3 rounded-0">
                    SOLICITAR NUEVO ENLACE
                  </Link>
                  <Link to="/login" className="btn btn-outline-light fw-bold py-2 rounded-0">
                    Volver al Login
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
