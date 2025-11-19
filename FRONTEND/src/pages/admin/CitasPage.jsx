import React, { useState, useEffect, useRef } from 'react';

const initialCitas = [
  {
    id: 1,
    clientId: 1,
    clientName: "Juan Pérez",
    clientEmail: "[email protected]",
    clientPhone: "+50312345678",
    location: "San Pedro Sula, Honduras",
    details: "Necesito reparación de aire acondicionado",
    requestedDate: "2025-11-25T10:00", // Formato ISO para datetime-local
    startDate: null,
    endDate: null,
    price: 0,
    status: "IN_REVIEW",
    paymentCode: null
  },
  {
    id: 2,
    clientId: 2,
    clientName: "Juan Pérez",
    clientEmail: "[email protected]",
    clientPhone: "+50312345678",
    location: "San Pedro Sula, Honduras",
    details: "Necesito reparación de aire acondicionado",
    requestedDate: "2025-11-25T10:00", // Formato ISO para datetime-local
    startDate: null,
    endDate: null,
    price: 200,
    status: "IN_REVIEW",
    paymentCode: null
  }
];

const emptyForm = {
  id: null,
  clientId: null,
  clientName: "",
  clientEmail: "",
  clientPhone: "",
  location: "",
  details: "",
  requestedDate: "",
  price: 0,
  status: "IN_REVIEW"
};
export default function CitasPage() {
  const [citas, setCitas] = useState(initialCitas);
  const modalRef = useRef(null);
  const [modalInstance, setModalInstance] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [modalMode, setModalMode] = useState('create');

  useEffect(() => {
    if (modalRef.current) {
      const modal = new window.bootstrap.Modal(modalRef.current);
      setModalInstance(modal);
    }
  }, []);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreate = () => {
    setModalMode('create');
    setFormData(emptyForm);
    if (modalInstance) modalInstance.show();
  };

  const handleEdit = (citaId) => {
    const cita = citas.find(c => c.id === citaId);
    if (cita && modalInstance) {
      setModalMode('edit');
      setFormData(cita);
      modalInstance.show();
    }
  };

  const handleDelete = (citaId) => {
    if (window.confirm("¿Estás seguro de que deseas eliminar esta cita?")) {
      setCitas(citas.filter(c => c.id !== citaId));
    }
  };

  const handleSave = (e) => {
    e.preventDefault();

    const dataToSave = {
      ...formData,
      price: parseFloat(formData.price) || 0,
      clientId: formData.clientId || Math.floor(Math.random() * 1000)
    };

    if (modalMode === 'create') {
      const newCita = {
        ...dataToSave,
        id: new Date().getTime()
      };
      setCitas([...citas, newCita]);
    } else if (modalMode === 'edit') {
      setCitas(citas.map(c => c.id === formData.id ? dataToSave : c));
    }

    if (modalInstance) modalInstance.hide();
    setFormData(emptyForm);
  };

  const getEstadoBadge = (estado) => {
    switch (estado) {
      case 'IN_REVIEW': return 'bg-warning text-dark';
      case 'CONFIRMED': return 'bg-success text-white';
      case 'COMPLETED': return 'bg-primary text-white';
      case 'CANCELLED': return 'bg-danger text-white';
      default: return 'bg-light text-dark';
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return "-";
    return new Date(isoString).toLocaleString('es-ES', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  // ESTILO TRANSPARENTE PARA INPUTS
  const transparentInputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white'
  };

  return (
    <>
      <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}>
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4 text-white">
          <h1 className="h2 fw-bold ps-3">Gestión de Citas</h1>
          <button className="btn btn-unitec-success me-3" onClick={handleCreate}>
            Agendar Nueva Cita
          </button>
        </div>

        {/* Tabla Transparente */}
        <div className="card shadow-lg border-0 bg-transparent" style={{ backdropFilter: 'blur(5px)' }}>
          <div className="card-body">
            <table className="table table-hover align-middle fs-5"
              style={{
                '--bs-table-bg': 'transparent',
                '--bs-table-hover-bg': 'rgba(255, 255, 255, 0.4)',
                '--bs-table-border-color': 'rgba(255, 255, 255, 0.54)',
                '--bs-table-color': 'white'
              }}>
              <thead style={{ backgroundColor: 'rgba(255, 255, 255, 0.5)' }}>
                <tr>
                  <th className="text-white fw-bold fs-4" style={{ width: '50px' }}>ID</th>
                  <th className="text-white fw-bold">Cliente</th>
                  <th className="text-white">Fecha Solicitada</th>
                  <th className="text-white">Ubicación</th>
                  <th className="text-white">Estado</th>
                  <th className="text-center text-white fw-bold" style={{ width: '60px' }}>Editar</th>
                  <th className="text-center text-white fw-bold" style={{ width: '60px' }}>Eliminar</th>
                </tr>
              </thead>
              <tbody className='fw-light fs-5'>
                {citas.map((cita) => (
                  <tr key={cita.id}>
                    {/* --- DATO ID AÑADIDO --- */}
                    <td className="fw-bold">{cita.id}</td>

                    <td>
                      {cita.clientName}
                      <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>{cita.clientEmail}</div>
                    </td>
                    <td>{formatDate(cita.requestedDate)}</td>
                    <td>{cita.location}</td>
                    <td><span className={`badge ${getEstadoBadge(cita.status)}`}>{cita.status}</span></td>
                    <td className="text-center">
                      <button className="btn btn-outline-light btn-sm" onClick={() => handleEdit(cita.id)}>
                        <i className="bi bi-pencil-square"></i>
                      </button>
                    </td>
                    <td className="text-center">
                      <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(cita.id)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {/* Modal Glassmorphism */}
      <div className="modal fade" id="citaModal" tabIndex="-1" aria-hidden="true" ref={modalRef}>
        <div className="modal-dialog">
          <div className="modal-content bg-dark text-white">
            <form onSubmit={handleSave}>
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {modalMode === 'create' ? 'Crear Cita' : 'Editar Cita'}
                </h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>

              <div className="modal-body">

                {/* Mostrar ID en modo edición */}
                {modalMode === 'edit' && (
                  <div className="mb-3">
                    <label className="form-label text-white-50">ID Cita</label>
                    <input type="text" className="form-control shadow-none" value={formData.id} disabled readOnly style={{ ...transparentInputStyle, opacity: 0.5 }} />
                  </div>
                )}

                <h6 className="text-unitec-accent mb-3 text-uppercase fw-bold">Datos del Cliente</h6>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Nombre Cliente</label>
                    <input type="text" className="form-control shadow-none" name="clientName" value={formData.clientName} onChange={handleFormChange} style={transparentInputStyle} required />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Teléfono</label>
                    <input type="text" className="form-control shadow-none" name="clientPhone" value={formData.clientPhone} onChange={handleFormChange} style={transparentInputStyle} />
                  </div>
                  <div className="col-12 mb-3">
                    <label className="form-label text-white-50">Email</label>
                    <input type="email" className="form-control shadow-none" name="clientEmail" value={formData.clientEmail} onChange={handleFormChange} style={transparentInputStyle} required />
                  </div>
                </div>

                <hr className="border-secondary" />

                <h6 className="text-unitec-accent mb-3 text-uppercase fw-bold">Detalles del Servicio</h6>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Fecha y Hora Solicitada</label>
                    <input type="datetime-local" className="form-control shadow-none" name="requestedDate" value={formData.requestedDate} onChange={handleFormChange} style={transparentInputStyle} required />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Estado</label>
                    <select className="form-select shadow-none" name="status" value={formData.status} onChange={handleFormChange} style={transparentInputStyle}>
                      <option value="IN_REVIEW" className="text-dark">En Revisión</option>
                      <option value="CONFIRMED" className="text-dark">Confirmado</option>
                      <option value="COMPLETED" className="text-dark">Completado</option>
                      <option value="CANCELLED" className="text-dark">Cancelado</option>
                    </select>
                  </div>
                  <div className="col-12 mb-3">
                    <label className="form-label text-white-50">Ubicación</label>
                    <input type="text" className="form-control shadow-none" name="location" value={formData.location} onChange={handleFormChange} style={transparentInputStyle} required />
                  </div>
                  <div className="col-12 mb-3">
                    <label className="form-label text-white-50">Detalles / Descripción</label>
                    <textarea className="form-control shadow-none" name="details" value={formData.details} onChange={handleFormChange} style={transparentInputStyle} rows="2"></textarea>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Precio Estimado (S/)</label>
                    <input type="number" className="form-control shadow-none" name="price" value={formData.price} onChange={handleFormChange} style={transparentInputStyle} step="0.01" min="0" />
                  </div>
                </div>

              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline-light" data-bs-dismiss="modal">Cerrar</button>
                <button type="submit" className="btn btn-unitec-cta">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}