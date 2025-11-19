import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import imagenTopo from '../../assets/topo.png'; // La imagen para el fondo y el lado derecho
import ubiServi from '../../assets/ubicacion.png'
import imaServiPlano from '../../assets/servicioplano2.png'
// --- DATOS ---
const tiposDePlano = [
  { id: 1, nombre: 'Plano de Ubicación', precio: 30.00, tiempo: 1 },
  { id: 2, nombre: 'Plano Perimétrico', precio: 50.00, tiempo: 2 },
  { id: 3, nombre: 'Plano de Lotización', precio: 150.00, tiempo: 5 },
  { id: 4, nombre: 'Plano Topográfico', precio: 250.00, tiempo: 7 },
];

export default function PedidoEspecialClientePage() {
  const navigate = useNavigate();
  const [selectedPlanoId, setSelectedPlanoId] = useState(tiposDePlano[0].id);
  const [formData, setFormData] = useState({
    direccion: '',
    nombreDueño: '',
    ubicacion: ''
  });

  // --- LÓGICA ---
  const selectedPlano = useMemo(() => {
    return tiposDePlano.find(p => p.id === parseInt(selectedPlanoId));
  }, [selectedPlanoId]);

  const fechaEstimada = useMemo(() => {
    const hoy = new Date();
    const dias = selectedPlano.tiempo;
    hoy.setDate(hoy.getDate() + dias);
    return hoy.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }, [selectedPlano]);

  const handlePlanoChange = (e) => setSelectedPlanoId(e.target.value);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const pedidoFinal = { plano: selectedPlano, ...formData, fechaEntregaEstimada: fechaEstimada };
    console.log("Pedido:", pedidoFinal);
    alert("¡Pedido realizado con éxito!");
    navigate('/');
  };

  // --- ESTILOS MINIMALISTAS (Estilo "Dark/Gray") ---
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
    <>
      <section
        className="min-vh-100 d-flex align-items-center justify-content-center position-relative "
        style={{
          // 3. Ajusta este número para subir o bajar el formulario
          paddingTop: '10px',
          paddingBottom: '60px',

          // Tus estilos de fondo siguen igual:
          backgroundImage: `url(${imaServiPlano})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Overlay de Fondo General */}


        <div className="container position-relative" style={{
          zIndex: 1

        }}>

          {/* --- TARJETA DIVIDIDA --- */}
          <div className="card border-0 shadow-lg overflow-hidden rounded-0 bg-transparent"
          > {/* rounded-0 para esquinas rectas */}
            <div className="row g-0">

              {/* 1. COLUMNA IZQUIERDA: FORMULARIO (Fondo Gris Transparente/Oscuro) */}
              <div
                className="col-lg-7 p-5"
                style={{ backgroundColor: 'rgba(33, 37, 41, 0.70' }} // Fondo oscuro sólido o usa 'rgba(33, 37, 41, 0.95)' para transparencia
              >
                <h2 className="text-white fw-bold mb-1">SOLICITUD DE PEDIDO</h2>
                <p className="text-white-50 ">Completa los datos para tu plano personalizado.</p>

                <form onSubmit={handleSubmit}>
                  <div className="row g-3">

                    {/* Select Tipo de Plano */}
                    <div className="col-12">
                      <label style={labelStyle}>TIPO DE PLANO</label>
                      <select
                        className="form-select bg-transparent text-white border-0 border-bottom rounded-0 shadow-none ps-0"
                        style={{ ...inputStyle, cursor: 'pointer' }}
                        value={selectedPlanoId}
                        onChange={handlePlanoChange}
                      >
                        {tiposDePlano.map(plano => (
                          <option key={plano.id} value={plano.id} style={{ color: 'black' }}>
                            {plano.nombre}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Datos Calculados */}
                    <div className="col-md-6">
                      <label style={labelStyle}>PRECIO</label>
                      <div className="fs-4 text-white fw-light">{selectedPlano.precio.toFixed(2)} SOLES</div>
                    </div>
                    <div className="col-md-6">
                      <label style={labelStyle}>ENTREGA ESTIMADA</label>
                      <div className="fs-4 text-white fw-light">{fechaEstimada}</div>
                    </div>

                    {/* Inputs de Texto */}
                    <div className="col-12">

                      <input type="text"
                        name="direccion"
                        style={inputStyle}
                        className="form-control shadow-none"
                        onChange={handleFormChange}
                        placeholder="DIRECCIÓN DEL PLANO"
                        required />
                    </div>

                    <div className="col-12">
                      <input type="text"
                        name="direccion"
                        style={inputStyle}
                        className="form-control shadow-none"
                        onChange={handleFormChange}
                        placeholder="NOMBRE DEL DUEÑO"
                        required />                  </div>

                    <div className="col-12">
                      <input type="text"
                        name="direccion"
                        style={inputStyle}
                        className="form-control shadow-none"
                        onChange={handleFormChange}
                        placeholder="UBICACIÓN / COORDENADAS (OPCIONAL)"
                        required />                  </div>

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

              {/* 2. COLUMNA DERECHA: IMAGEN (Ocupa todo el espacio) */}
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