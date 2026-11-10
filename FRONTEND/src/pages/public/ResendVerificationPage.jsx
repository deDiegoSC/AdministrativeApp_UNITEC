import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { resendVerificationEmail } from '../../services/userService';
import toast from 'react-hot-toast';
import logo from '../../assets/logo-naranja.png';
import fondoNav from '../../assets/fondo-nav.png';

export default function ResendVerificationPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    toast.promise(
      resendVerificationEmail(email),
      {
        loading: 'Reenviando email...',
        success: '¡Email de verificación reenviado! Revisa tu bandeja de entrada.',
        error: (err) => err.response?.data?.message || 'Error al reenviar email'
      }
    ).then(() => {
      setSent(true);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  };

  return (
    <section
      className="min-vh-100 d-flex align-items-center justify-content-center"
      style={{
        backgroundImage: `url(${fondoNav})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      <div className="position-absolute top-0 start-0 w-100 h-100" style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}></div>

      <div className="container position-relative" style={{ zIndex: 1, maxWidth: '500px' }}>
        <div className="card border-0 shadow-lg overflow-hidden rounded-0" style={{ backgroundColor: 'rgba(33, 37, 41, 0.95)' }}>
          <div className="card-body p-5">
            
            <div className="text-center mb-4">
              <img src={logo} alt="Logo Unitec" style={{ maxHeight: '100px' }} />
            </div>

            {!sent ? (
              <>
                <h3 className="text-white fw-bold mb-3 text-center">Reenviar Verificación</h3>
                <p className="text-white-50 text-center mb-4">
                  Ingresa tu correo electrónico y te enviaremos un nuevo link de verificación.
                </p>

                <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                    <label className="text-white-50 text-uppercase small mb-2">Email</label>
                    <input
                      type="email"
                      className="form-control bg-transparent text-white border-bottom border-secondary rounded-0 shadow-none"
                      style={{ borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-warning w-100 fw-bold py-3 rounded-0"
                    disabled={loading}
                  >
                    {loading ? 'Enviando...' : 'Reenviar Email'}
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center">
                <i className="bi bi-envelope-check-fill text-warning mb-3" style={{ fontSize: '4rem' }}></i>
                <h4 className="text-white mb-3">¡Email Enviado!</h4>
                <p className="text-white-50 mb-4">
                  Revisa tu bandeja de entrada y haz clic en el link de verificación.
                </p>
                <Link to="/login" className="btn btn-warning fw-bold px-5 py-2">
                  Ir al Login
                </Link>
              </div>
            )}

            <div className="text-center mt-4">
              <Link to="/login" className="text-white-50 text-decoration-none small">
                ← Volver al Login
              </Link>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
