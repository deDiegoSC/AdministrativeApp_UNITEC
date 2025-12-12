import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

// Servicios
import { getAllOrders } from '../../services/orderService'; // Para obtener los PLANOS
import { getUserEmail } from '../../services/userService';   // Para obtener datos del CLIENTE
import { createOrdersRequests } from '../../services/orderRequestsService'; // Para CREAR el pedido

import ubiServi from '../../assets/ubicacion.png';
import imaServiPlano from '../../assets/servicioplano2.png';

export default function PedidoEspecialClientePage() {
  const navigate = useNavigate();

  // --- ESTADOS ---
  const [planos, setPlanos] = useState([]); // Lista de planos traída del backend
  const [userData, setUserData] = useState(null); // Datos del usuario logueado

  const [formData, setFormData] = useState({
    idOrder: '', // ID del plano seleccionado
    direction: '',
    ownerName: '',
    ubication: '',
    price: 0,// Precio del plano seleccionado
    paymentCode: ''
  });

  const [fechaEstimada, setFechaEstimada] = useState('-');

  // --- EFECTOS (Carga de Datos) ---

  // 1. Cargar la lista de Planos al iniciar
  useEffect(() => {
    const fetchPlanos = async () => {
      try {
        const data = await getAllOrders();
        setPlanos(data);
        // Si hay planos, seleccionar el primero por defecto
        if (data.length > 0) {
          setFormData(prev => ({
            ...prev,
            idOrder: data[0].id,
            price: data[0].price || 0
          }));
        }
      } catch (error) {
        console.error("Error cargando planos:", error);
        toast.error("No se pudieron cargar los tipos de planos.");
      }
    };
    fetchPlanos();
  }, []);

  // 2. Cargar datos del Usuario logueado
  useEffect(() => {
    const fetchUserData = async () => {
      const storedUser = localStorage.getItem('user');
      if (!storedUser) {
        toast.error("Debes iniciar sesión.");
        navigate('/login');
        return;
      }

      const parsedUser = JSON.parse(storedUser);
      try {
        const userFromApi = await getUserEmail(parsedUser.email);
        setUserData(userFromApi);
      } catch (error) {
        console.error("Error cargando usuario:", error);
      }
    };
    fetchUserData();
  }, [navigate]);

  // 3. Calcular Fecha Estimada cuando cambia el plano seleccionado
  useEffect(() => {
    if (formData.idOrder && planos.length > 0) {
      const selectedPlan = planos.find(p => p.id === parseInt(formData.idOrder));
      if (selectedPlan) {
        const hoy = new Date();
        // Asumimos que el plano tiene un campo 'duration' o 'tiempo' (ajusta según tu backend)
        const dias = selectedPlan.duration || selectedPlan.tiempo || 1;
        hoy.setDate(hoy.getDate() + dias);
        setFechaEstimada(hoy.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }));
      }
    }
  }, [formData.idOrder, planos]);


  // --- MANEJADORES ---

  const handlePlanChange = (e) => {
    const selectedId = parseInt(e.target.value);
    const selectedPlan = planos.find(p => p.id === selectedId);

    if (selectedPlan) {
      setFormData(prev => ({
        ...prev,
        idOrder: selectedId,
        price: selectedPlan.price || 0
      }));
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!userData || !userData.id) {
      toast.error("Error de usuario. Por favor recarga la página.");
      return;
    }

    // Preparamos el objeto final para el backend
    const dataToSend = {
      clientId: userData.id,
      idOrder: parseInt(formData.idOrder),

      ownerName: formData.ownerName,
      direction: formData.direction,
      ubication: formData.ubication,

      paymentCode: formData.paymentCode || "000",
      status: "IN_REVIEW",
      requestDate: new Date().toISOString().split('T')[0],

      price: parseFloat(formData.price),
      estimatedDeliveryDate: new Date().toISOString().split('T')[0]
    };


    console.log("Enviando Pedido:", dataToSend);

    toast.promise(
      createOrdersRequests(dataToSend),
      {
        loading: 'Enviando pedido...',
        success: '¡Pedido realizado con éxito!',
        error: (err) => `Error: ${err.response?.data?.message || 'No se pudo enviar el pedido'}`
      }
    ).then(() => {
      navigate('/');
    }).catch(err => console.error(err));
  };

  // --- ESTILOS MINIMALISTAS ---
  const inputStyle = {
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '1px solid rgba(255, 255, 255, 0.5)',
    borderRadius: 0,
    color: 'white',
    padding: '8px 0',
  };

  const labelStyle = {
    color: 'rgba(255, 255, 255, 0.7)',
    textTransform: 'uppercase',
    fontSize: '0.8rem',
    letterSpacing: '1px',
    marginBottom: '1px'
  };

  return (
    <>
      <section
        className="min-vh-100 d-flex align-items-center justify-content-center position-relative "
        style={{
          paddingTop: '10px',
          paddingBottom: '60px',
          backgroundImage: `url(${imaServiPlano})`,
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
                <h2 className="text-white fw-bold mb-1">SOLICITUD DE PEDIDO</h2>
                <p className="text-white-50 ">
                  Hola <span className='text-white fw-bold'>{userData?.name}</span>, completa los datos para tu plano.
                </p>

                <form onSubmit={handleSubmit}>
                  <div className="row g-3">

                    {/* Select Tipo de Plano */}
                    <div className="col-12">
                      <label style={labelStyle}>TIPO DE PLANO</label>
                      <select
                        className="form-select bg-transparent text-white border-0 border-bottom rounded-0 shadow-none ps-0"
                        style={{ ...inputStyle, cursor: 'pointer' }}
                        value={formData.idOrder}
                        onChange={handlePlanChange}
                      >
                        {planos.map(plano => (
                          <option key={plano.id} value={plano.id} style={{ color: 'black' }}>
                            {plano.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Datos Calculados */}
                    <div className="col-md-6">
                      <label style={labelStyle}>PRECIO</label>
                      <div className="fs-4 text-white fw-light">
                        {formData.price > 0 ? formData.price.toFixed(2) : '0.00'} SOLES
                      </div>
                    </div>
                    <div className="col-md-6">
                      <label style={labelStyle}>ENTREGA ESTIMADA</label>
                      <div className="fs-4 text-white fw-light">{fechaEstimada}</div>
                    </div>

                    {/* Inputs de Texto */}
                    <hr className="border-light opacity-50 my-3" />
                    <div className='row'>
                      <div className="col-md-6">
                        <input
                          type="text"
                          name="ownerName"
                          style={inputStyle}
                          className="form-control shadow-none"
                          onChange={handleFormChange}
                          placeholder="NOMBRE DEL DUEÑO"
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <input
                          type="text"
                          name="paymentCode"
                          style={inputStyle}
                          className="form-control shadow-none"
                          onChange={handleFormChange}
                          placeholder="CÓD. DE PAGO"
                        />
                      </div>
                    </div>
                    <div className="col-12">
                      {/* Campo Dirección */}
                      <input
                        type="text"
                        name="direction"
                        style={inputStyle}
                        className="form-control shadow-none"
                        onChange={handleFormChange}
                        placeholder="DIRECCIÓN DEL PLANO"
                        required
                      />
                    </div>

                    <div className="col-12">
                      {/* Campo Ubicación */}
                      <input
                        type="text"
                        name="ubication"
                        style={inputStyle}
                        className="form-control shadow-none"
                        onChange={handleFormChange}
                        placeholder="UBICACIÓN / COORDENADAS"
                        required
                      />
                    </div>

                    {/* Botón */}
                    <div className="col-12 mt-4 pt-2">
                      <button
                        type="submit"
                        className="btn btn-light w-100 rounded-0 fw-bold py-3"
                        style={{ letterSpacing: '1px' }}
                      >
                        REALIZAR PEDIDO
                      </button>
                    </div>

                  </div>
                </form>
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
    </>
  );
}