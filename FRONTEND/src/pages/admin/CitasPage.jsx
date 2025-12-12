import React, { useState, useEffect, useRef } from 'react';
import toast, { Toaster } from 'react-hot-toast';

import { getAllCitas, createCita, updateCita, deleteCita, roleCita } from '../../services/citasService';
import { getAllUsers } from '../../services/userService';

// Formulario vacío para crear/editar
const emptyForm = {
  id: null,
  clientId: 0,
  clientName: "",
  clientEmail: "",
  clientPhone: "",
  location: "",
  details: "",
  requestedDate: "",
  price: 0,
  status: "IN_REVIEW"
};

// Formulario vacío para aprobación
const emptyApprovalForm = {
  price: 0,
  startDate: "",
  endDate: ""
};

export default function CitasPage() {
  const [citas, setCitas] = useState([]);
  const [clientes, setClientes] = useState([]); 

  // Referencias para el Modal Principal (Crear/Editar)
  const modalRef = useRef(null);
  const [modalInstance, setModalInstance] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [modalMode, setModalMode] = useState('create');

  // Referencias para el Nuevo Modal de Aprobación
  const approvalModalRef = useRef(null);
  const [approvalModalInstance, setApprovalModalInstance] = useState(null);
  const [approvalData, setApprovalData] = useState(emptyApprovalForm);
  const [selectedCitaId, setSelectedCitaId] = useState(null); // ID de la cita a aprobar

  useEffect(() => {
    // Inicializar ambos modales de Bootstrap
    if (window.bootstrap) {
      if (modalRef.current) {
        setModalInstance(new window.bootstrap.Modal(modalRef.current));
      }
      if (approvalModalRef.current) {
        setApprovalModalInstance(new window.bootstrap.Modal(approvalModalRef.current));
      }
    }
  }, []);

  // Cargar datos al iniciar
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [citasData, usersData] = await Promise.all([
        getAllCitas(),
        getAllUsers()
      ]);

      setCitas(citasData);

      const soloClientes = usersData.filter(u => u.role === 'USER' || u.roles?.some(r => r.name === 'ROLE_CLIENT'));
      setClientes(soloClientes);

    } catch (error) {
      console.error("Error cargando datos:", error);
      toast.error("Error al cargar la información.");
    }
  };

  const reloadCitas = async () => {
    try {
      const data = await getAllCitas();
      setCitas(data);
    } catch (error) {
      console.error(error);
    }
  };

  // --- HANDLERS FORMULARIO PRINCIPAL ---
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleClientChange = (e) => {
    const selectedId = parseInt(e.target.value);
    const selectedClient = clientes.find(c => c.id === selectedId);

    if (selectedClient) {
      setFormData(prev => ({
        ...prev,
        clientId: selectedClient.id,
        clientName: selectedClient.name,
        clientEmail: selectedClient.email,
        clientPhone: selectedClient.phone || ''
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        clientId: 0,
        clientName: "",
        clientEmail: "",
        clientPhone: ""
      }));
    }
  };

  const handleCreate = () => {
    setModalMode('create');
    setFormData(emptyForm);
    if (modalInstance) modalInstance.show();
  };

  const handleEdit = (cita) => {
    setModalMode('edit');
    let dateForInput = "";
    if (cita.requestedDate) {
      dateForInput = cita.requestedDate.substring(0, 16); 
    }
    setFormData({ ...cita, requestedDate: dateForInput });
    if (modalInstance) modalInstance.show();
  };

  // --- HANDLERS NUEVO MODAL DE APROBACIÓN ---

  const handleOpenApproval = (cita) => {
    setSelectedCitaId(cita.id);
    // Pre-llenamos el precio si ya existe, limpiamos fechas
    setApprovalData({
      price: cita.price || 0,
      startDate: '', // Se llena manualmente
      endDate: ''    // Se llena manualmente
    });
    if (approvalModalInstance) approvalModalInstance.show();
  };

  const handleApprovalChange = (e) => {
    const { name, value } = e.target;
    setApprovalData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveApproval = async (e) => {
    e.preventDefault();

    // Validar fechas
    if (!approvalData.startDate || !approvalData.endDate) {
      toast.error("Debes ingresar fecha de inicio y fin");
      return;
    }

    // Construir Payload para roleCita
    // La fecha debe ser ISO string
    const payload = {
      price: parseFloat(approvalData.price) || 0,
      startDate: new Date(approvalData.startDate).toISOString(),
      endDate: new Date(approvalData.endDate).toISOString(),
      status: "APPROVED" // Estático según requerimiento
    };

    toast.promise(roleCita(selectedCitaId, payload), {
      loading: 'Aprobando cita...',
      success: '¡Cita Aprobada!',
      error: 'Error al aprobar.'
    }).then(() => {
      reloadCitas();
      if (approvalModalInstance) approvalModalInstance.hide();
      setApprovalData(emptyApprovalForm);
    }).catch(err => console.error(err));
  };


  // --- DELETE & SAVE PRINCIPAL ---

  const handleDelete = (citaId) => {
    toast((t) => (
      <div className="d-flex flex-column gap-2">
        <span className="fw-bold text-dark">¿Rechazar esta cita?</span>
        <div className="d-flex justify-content-end gap-2">
          <button className="btn btn-sm btn-secondary" onClick={() => toast.dismiss(t.id)}>Cancelar</button>
          <button className="btn btn-sm btn-danger" onClick={() => { toast.dismiss(t.id); executeDelete(citaId); }}>Sí, eliminar</button>
        </div>
      </div>
    ), { duration: 5000, style: { border: '1px solid #333', padding: '16px', color: '#333' } });
  };

  const executeDelete = async (citaId) => {
    try {
      await deleteCita(citaId);
      toast.success("Cita Rechazar");
      reloadCitas();
    } catch (error) {
      console.error(error);
      toast.error("Error al Rechazar");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    let action;
    const isoDate = formData.requestedDate ? new Date(formData.requestedDate).toISOString() : null;

    if (modalMode === 'create') {
        const dataToCreate = {
            clientId: parseInt(formData.clientId) || 0,
            clientName: formData.clientName,
            clientEmail: formData.clientEmail,
            clientPhone: formData.clientPhone,
            location: formData.location,
            details: formData.details,
            requestedDate: isoDate,
            price: parseFloat(formData.price) || 0,
            status: formData.status || "IN_REVIEW"
        };
        action = createCita(dataToCreate);
    } else {
        const dataToUpdate = {
            clientName: formData.clientName,
            clientEmail: formData.clientEmail,
            clientPhone: formData.clientPhone,
            location: formData.location,
            details: formData.details
            // requestedDate omitido en EDIT para evitar error de validación futura
        };
        action = updateCita(formData.id, dataToUpdate);
    }

    toast.promise(action, {
      loading: 'Guardando...',
      success: '¡Cita guardada!',
      error: 'Error al guardar.'
    }).then(() => {
      reloadCitas();
      if (modalInstance) modalInstance.hide();
      setFormData(emptyForm);
    }).catch(err => {
      console.error(err);
    });
  };

  // --- HELPERS VISUALES ---

  const getEstadoBadge = (estado) => {
    switch (estado) {
      case 'IN_REVIEW': return 'bg-warning text-dark';
      case 'APPROVED': return 'bg-success text-white';
      case 'PAID': return 'bg-primary text-white';
      case 'COMPLETED': return 'bg-success text-white';
      case 'REJECTED': return 'bg-danger text-white';
      default: return 'bg-secondary text-white';
    }
  };
  const statusMap = {
    IN_REVIEW: 'EN PROGRESO',
    APPROVED: 'APROBADO',
    PAID: 'PAGADO',
    COMPLETED: 'COMPLETO',
    REJECTED: 'RECHAZADO'
  };

  const formatDate = (isoString) => {
    if (!isoString) return "-";
    try {
        return new Date(isoString).toLocaleString('es-ES', {
        month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
        });
    } catch (e) {
        return isoString;
    }
  };

  const cardStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease'
  };
  const transparentInputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white'
  };

  return (
    <>
      <Toaster position="top-right" />
      <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}>

        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-5 text-white">
          <div>
            <h1 className="h2 fw-bold ps-3 mb-1">Gestión de Citas</h1>
            <p className="text-white-50 ps-3 mb-0">Visualiza y administra las visitas a campo.</p>
          </div>
          <button className="btn btn-unitec-success me-3 shadow-sm" onClick={handleCreate}>
            <i className="bi bi-plus-lg me-2"></i>Agendar Cita
          </button>
        </div>

        {/* --- GRID DE CARTAS --- */}
        <div className="row g-4">
          {citas.map((cita) => (
            <div key={cita.id} className="col-12 col-md-6 col-xl-4">
              <div className="card h-100 text-white shadow-lg" style={cardStyle}>
                <div className="card-header border-secondary bg-transparent d-flex justify-content-between align-items-center py-3">
                  <div className="d-flex align-items-center">
                    <div className="rounded-circle bg-white bg-opacity-10 p-2 me-2">
                      <i className="bi bi-calendar-event fs-5"></i>
                    </div>
                    {/* Fecha solicitada (Creación) */}
                    <span className="fw-bold fs-5">{formatDate(cita.requestedDate)}</span>
                  </div>
                  <span className={`badge rounded-pill ${getEstadoBadge(cita.status)}`}>
                    {statusMap[cita.status] || cita.status}
                  </span>
                </div>

                <div className="card-body">
                  <h5 className="card-title fw-bold mb-1">{cita.clientName}</h5>
                  <p className="text-white-50 small mb-3">{cita.clientEmail}</p>

                  <div className="mb-2">
                    <i className="bi bi-geo-alt-fill text-unitec-accent me-2"></i>
                    <span className="small">{cita.location}</span>
                  </div>
                  <div className="mb-2">
                    <i className="bi bi-telephone-fill text-unitec-accent me-2"></i>
                    <span className="small">{cita.clientPhone}</span>
                  </div>
                  
                  {/* 👇 INFORMACIÓN EXTRA SOLO SI ESTÁ APROBADA */}
                  {cita.status === 'APPROVED' && (
                     <div className="mt-3 pt-2 border-top border-secondary bg-success bg-opacity-10 rounded p-2">
                        <div className="d-flex justify-content-between mb-1">
                            <small className="text-white-50">Inicio:</small>
                            <small className="fw-bold">{formatDate(cita.startDate)}</small>
                        </div>
                        <div className="d-flex justify-content-between">
                            <small className="text-white-50">Fin:</small>
                            <small className="fw-bold">{formatDate(cita.endDate)}</small>
                        </div>
                     </div>
                  )}

                  {/* PRECIO (Siempre visible si > 0, pero destacado si está aprobado) */}
                  {cita.price > 0 && (
                    <div className="mt-3 pt-3 border-top border-secondary">
                      <span className="text-white-50 small">Precio Estimado:</span>
                      <span className="float-end fw-bold text-success">S/ {cita.price.toFixed(2)}</span>
                    </div>
                  )}
                  
                  {cita.details && (
                    <div className="mt-3 p-2 rounded bg-black bg-opacity-25 small text-white-50 fst-italic">
                      "{cita.details}"
                    </div>
                  )}
                </div>

                <div className="card-footer bg-transparent border-secondary d-flex justify-content-between py-3">
                  <button className="btn btn-outline-light btn-sm flex-grow-1 me-2" onClick={() => handleEdit(cita)}>
                    <i className="bi bi-pencil-square me-1"></i> Editar
                  </button>
                  {/* 👇 BOTÓN ESTADO: Ahora abre el modal específico */}
                  <button className="btn btn-outline-primary btn-sm flex-grow-1 me-2" onClick={() => handleOpenApproval(cita)}>
                    <i className="bi bi-check-circle me-1"></i> Estado
                  </button>
                  <button className="btn btn-outline-danger btn-sm flex-grow-1" onClick={() => handleDelete(cita.id)}>
                    <i className="bi bi-trash me-1"></i> Rechazar
                  </button>
                </div>
              </div>
            </div>
          ))}
          {citas.length === 0 && (
            <div className="col-12 text-center py-5"><div className="text-white-50 fs-4">No hay citas programadas.</div></div>
          )}
        </div>
      </div>

      {/* --- MODAL 1: CREAR/EDITAR (Información General) --- */}
      <div className="modal fade" id="citaModal" tabIndex="-1" aria-hidden="true" ref={modalRef}>
        <div className="modal-dialog modal-lg">
          <div className="modal-content bg-dark text-white" style={{ backdropFilter: 'blur(10px)' }}>
            <form onSubmit={handleSave}>
              <div className="modal-header border-secondary">
                <h5 className="modal-title fw-bold">
                  {modalMode === 'create' ? 'Agendar Nueva Cita' : 'Editar Información Cita'}
                </h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body">
                {/* ... Campos del formulario original ... */}
                <div className="row">
                   <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Seleccionar Cliente</label>
                    <select
                      className="form-select bg-dark text-white border-secondary"
                      name="clientId" value={formData.clientId || ''} onChange={handleClientChange} style={transparentInputStyle}>
                      <option value="0" className="text-white">-- Nuevo / Manual --</option>
                      {clientes.map(c => <option key={c.id} value={c.id} className="text-white">{c.name}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Nombre Cliente</label>
                    <input type="text" className="form-control shadow-none" name="clientName" value={formData.clientName || ''} onChange={handleFormChange} style={transparentInputStyle} required />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Teléfono</label>
                    <input type="text" className="form-control shadow-none" name="clientPhone" value={formData.clientPhone || ''} onChange={handleFormChange} style={transparentInputStyle} />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Email</label>
                    <input type="email" className="form-control shadow-none" name="clientEmail" value={formData.clientEmail || ''} onChange={handleFormChange} style={transparentInputStyle} />
                  </div>
                </div>
                <hr className="border-secondary" />
                <div className="row">
                   <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Fecha Solicitada</label>
                    <input type="datetime-local" className="form-control shadow-none" name="requestedDate" value={formData.requestedDate || ''} onChange={handleFormChange} style={transparentInputStyle} required />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Ubicación</label>
                    <input type="text" className="form-control shadow-none" name="location" value={formData.location || ''} onChange={handleFormChange} style={transparentInputStyle} required />
                  </div>
                  <div className="col-12 mb-3">
                    <label className="form-label text-white-50">Detalles</label>
                    <textarea className="form-control shadow-none" name="details" value={formData.details || ''} onChange={handleFormChange} style={transparentInputStyle} rows="2"></textarea>
                  </div>
                </div>
              </div>
              <div className="modal-footer border-secondary">
                <button type="button" className="btn btn-outline-light" data-bs-dismiss="modal">Cerrar</button>
                <button type="submit" className="btn btn-unitec-cta">Guardar Cambios</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* --- MODAL 2: APROBACIÓN (Nuevo Modal Específico) --- */}
      <div className="modal fade" id="approvalModal" tabIndex="-1" aria-hidden="true" ref={approvalModalRef}>
        <div className="modal-dialog">
          <div className="modal-content bg-dark text-white shadow-lg border border-success">
            <form onSubmit={handleSaveApproval}>
              <div className="modal-header border-secondary bg-success bg-opacity-25">
                <h5 className="modal-title fw-bold text-success">
                   <i className="bi bi-check-circle-fill me-2"></i>Aprobar Cita
                </h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>

              <div className="modal-body">
                <p className="text-white-50 mb-4 small">
                  Define el precio final y las fechas oficiales de ejecución para aprobar esta visita.
                </p>

                <div className="mb-3">
                  <label className="form-label text-white-50">Precio Final (S/)</label>
                  <input 
                    type="number" 
                    className="form-control shadow-none fw-bold text-success" 
                    name="price" 
                    value={approvalData.price || ''} 
                    onChange={handleApprovalChange} 
                    style={transparentInputStyle} 
                    step="0.01" min="0" required 
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label text-white-50">Fecha de Inicio (Ejecución)</label>
                  <input 
                    type="datetime-local" 
                    className="form-control shadow-none" 
                    name="startDate" 
                    value={approvalData.startDate || ''} 
                    onChange={handleApprovalChange} 
                    style={transparentInputStyle} 
                    required 
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label text-white-50">Fecha de Fin (Ejecución)</label>
                  <input 
                    type="datetime-local" 
                    className="form-control shadow-none" 
                    name="endDate" 
                    value={approvalData.endDate || ''} 
                    onChange={handleApprovalChange} 
                    style={transparentInputStyle} 
                    required 
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label text-white-50">Estado</label>
                  <input 
                    type="text" 
                    className="form-control shadow-none bg-success text-white border-0 fw-bold" 
                    value="APROBADO" 
                    readOnly 
                  />
                </div>
              </div>

              <div className="modal-footer border-secondary">
                <button type="button" className="btn btn-outline-light" data-bs-dismiss="modal">Cancelar</button>
                <button type="submit" className="btn btn-success fw-bold">Confirmar Aprobación</button>
              </div>
            </form>
          </div>
        </div>
      </div>

    </>
  );
}