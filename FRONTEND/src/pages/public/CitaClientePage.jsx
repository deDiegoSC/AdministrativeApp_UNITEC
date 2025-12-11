import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { createCita } from '../../services/citasService';

// 👇 1. IMPORTAMOS EL SERVICIO
import { getUserEmail } from '../../services/userService';

import imagenTopo from '../../assets/topo.png'; 
import ubiServi from '../../assets/ubicacion.png'; 

export default function CitaClientePage() {
  const navigate = useNavigate();
  
  // Estado para el formulario (campos editables)
  const [formData, setFormData] = useState({
    fecha: '',
    hora: '',
    ubicacion: '',
    details: ''
  });
  
  // Estado para datos del usuario (Solo lectura, traídos del backend)
  const [userData, setUserData] = useState({
    name: 'Cargando...',
    email: '',
    phone: '',
    id: null
  });

  const [isLoadingUser, setIsLoadingUser] = useState(true);

  // 2. EFECTO: Cargar datos FRESCOS al entrar
  useEffect(() => {
    const fetchUserData = async () => {
      // a. Obtenemos el email guardado en el login
      const storedUser = localStorage.getItem('user');
      
      if (!storedUser) {
        toast.error("Debes iniciar sesión.");
        navigate('/login');
        return;
      }

      const parsedUser = JSON.parse(storedUser);
      const emailToSearch = parsedUser.email;

      try {
        // b. PEDIMOS LOS DATOS ACTUALIZADOS AL BACKEND
        const userFromApi = await getUserEmail(emailToSearch);
        
        // c. Guardamos los datos reales en el estado
        setUserData({
          id: userFromApi.id,
          name: userFromApi.name,
          email: userFromApi.email,
          phone: userFromApi.phone || 'No registrado'
        });
      } catch (error) {
        console.error("Error al obtener datos del usuario:", error);
        toast.error("No se pudo cargar tu información. Intenta recargar.");
      } finally {
        setIsLoadingUser(false);
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userData.id) {
      toast.error("No se identificó al usuario. Recarga la página.");
      return;
    }

    const dataToSend = {
      // Datos del formulario
      location: formData.ubicacion,
      details: formData.details,
      requestedDate: `${formData.fecha}T${formData.hora}`, 
      
      // Datos frescos del usuario (ID es lo más importante)
      clientId: userData.id, 
      
      // Estos son informativos para el backend (si los pide el DTO)
      clientName: userData.name,
      clientEmail: userData.email,
      clientPhone: userData.phone, 

      price: 0,
      status: 'IN_REVIEW'
    };

    toast.promise(
      createCita(dataToSend),
      {
        loading: 'Enviando solicitud...',
        success: '¡Propuesta enviada! Te contactaremos pronto.',
        error: (err) => `Error: ${err.response?.data?.message || 'Error al enviar'}`,
      }
    ).then(() => {
      navigate('/'); 
    }).catch(err => console.error(err));
  };

  // --- ESTILOS ---
  const inputStyle = {
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '1px solid rgba(255, 255, 255, 0.5)',
    borderRadius: 0,
    color: 'white',
    padding: '8px 0',
  };

  const readOnlyInputStyle = {
    ...inputStyle,
    opacity: 0.7, 
    cursor: 'default',
    borderBottom: '1px dotted rgba(255, 255, 255, 0.3)',
    color: '#ddd' // Un poco más gris para diferenciar
  };

  const labelStyle = {
    color: 'rgba(255, 255, 255, 0.7)',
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
        backgroundImage: `url(${imagenTopo})`, 
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="container position-relative" style={{ zIndex: 1 }}>

        {/* --- TARJETA DIVIDIDA --- */}
        <div className="card border-0 shadow-lg overflow-hidden rounded-0 bg-transparent">
          <div className="row g-0">

            {/* 1. COLUMNA IZQUIERDA: FORMULARIO */}
            <div 
              className="col-lg-7 p-5"
              style={{ backgroundColor: 'rgba(33, 37, 41, 0.70)' }} 
            >
              <h2 className="text-white fw-bold mb-1">PROPÓN TU CITA A CAMPO</h2>
              <p className="text-white-50 mb-4">Ingresa la fecha y ubicación. Nosotros te contactaremos.</p>

              {/* Spinner de carga si aún no tenemos los datos del usuario */}
              {isLoadingUser ? (
                <div className="text-center py-5 text-white-50">
                  <div className="spinner-border mb-2" role="status"></div>
                  <p>Cargando tus datos...</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="row g-4">

                    {/* --- DATOS DEL USUARIO (Traídos de la API) --- */}
                    <div className="col-12">
                       <label style={labelStyle}>TU NOMBRE</label>
                       <input 
                         type="text" 
                         value={userData.name} 
                         style={readOnlyInputStyle} 
                         className="form-control shadow-none" 
                         readOnly 
                         disabled
                       />
                    </div>

                    <div className="col-md-6">
                       <label style={labelStyle}>TU TELÉFONO</label>
                       <input 
                         type="text" 
                         value={userData.phone} 
                         style={readOnlyInputStyle} 
                         className="form-control shadow-none" 
                         readOnly 
                         disabled
                       />
                    </div>

                    <div className="col-md-6">
                       <label style={labelStyle}>TU EMAIL</label>
                       <input 
                         type="text" 
                         value={userData.email} 
                         style={readOnlyInputStyle} 
                         className="form-control shadow-none" 
                         readOnly 
                         disabled
                       />
                    </div>
                    
                    <div className="col-12"><hr className="border-secondary my-2 opacity-50"/></div>

                    {/* --- CAMPOS EDITABLES --- */}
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
                      <label style={labelStyle}>UBICACIÓN / DIRECCIÓN</label>
                      <input 
                        type="text" 
                        name="ubicacion"
                        style={inputStyle}
                        className="form-control shadow-none"
                        onChange={handleChange}
                        placeholder="Ej. Av. Principal 123, Arequipa" 
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label style={labelStyle}>DETALLES ADICIONALES</label>
                      <textarea 
                        name="details"
                        style={inputStyle}
                        className="form-control shadow-none"
                        onChange={handleChange}
                        rows="2"
                        placeholder="Describe brevemente el servicio..." 
                      ></textarea>
                    </div>
                    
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
              )}
            </div>

            {/* 2. COLUMNA DERECHA: IMAGEN */}
            <div className="col-lg-5 d-none d-lg-block">
              <img
                src={ubiServi} 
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