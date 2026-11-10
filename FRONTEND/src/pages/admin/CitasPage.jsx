import React, { useState, useEffect, useRef, useMemo } from 'react';
import toast, { Toaster } from 'react-hot-toast';

import { getAllCitas, createCita, updateCita, deleteCita, roleCita, payCita } from '../../services/citasService';
import { getAllUsers } from '../../services/userService';

// Prioridad de ordenamiento solicitada:
// 1. En progreso (IN_REVIEW), 2. Aprobado (APPROVED), 3. Pagado (PAID), 4. Completado (COMPLETED), 5. Rechazado (REJECTED)
const STATUS_ORDER = {
  IN_REVIEW: 1,
  APPROVED: 2,
  PAID: 3,
  COMPLETED: 4,
  REJECTED: 5
};

const sortCitasByPriority = (list) => {
  return [...list].sort((a, b) => {
    const orderA = STATUS_ORDER[a.status] || 99;
    const orderB = STATUS_ORDER[b.status] || 99;
    if (orderA !== orderB) return orderA - orderB;
    return new Date(b.requestedDate || 0) - new Date(a.requestedDate || 0);
  });
};

// Formularios vacíos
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
  status: "IN_REVIEW",
  paymentCode: ""
};

const emptyApprovalForm = {
  price: 0,
  startDate: "",
  endDate: ""
};

export default function CitasPage() {
  const [citas, setCitas] = useState([]);
  const [allCitasCount, setAllCitasCount] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [loadingCitas, setLoadingCitas] = useState(false);

  // --- ESTADOS DE FILTROS ---
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFilterMode, setDateFilterMode] = useState('ALL'); // 'ALL' | 'SINGLE' | 'RANGE'
  const [singleDate, setSingleDate] = useState('');
  const [rangeStart, setRangeStart] = useState('');
  const [rangeEnd, setRangeEnd] = useState('');

  // --- REFERENCIAS DE MODALES ---
  const modalRef = useRef(null);
  const [modalInstance, setModalInstance] = useState(null);
  
  const approvalModalRef = useRef(null);
  const [approvalModalInstance, setApprovalModalInstance] = useState(null);

  const statusUpdateModalRef = useRef(null);
  const [statusUpdateModalInstance, setStatusUpdateModalInstance] = useState(null);

  const paymentCodeModalRef = useRef(null);
  const [paymentCodeModalInstance, setPaymentCodeModalInstance] = useState(null);

  // --- ESTADOS LOCALES ---
  const [formData, setFormData] = useState(emptyForm);
  const [modalMode, setModalMode] = useState('create');
  
  const [approvalData, setApprovalData] = useState(emptyApprovalForm);
  const [statusUpdateData, setStatusUpdateData] = useState({ status: 'PAID' });
  const [paymentCodeData, setPaymentCodeData] = useState({ paymentCode: '' });

  const [selectedCitaId, setSelectedCitaId] = useState(null);
  const [openDetalleCitaId, setOpenDetalleCitaId] = useState(null);

  const toggleDetalleCita = (id) => {
    setOpenDetalleCitaId(prev => (prev === id ? null : id));
  };

  useEffect(() => {
    if (window.bootstrap) {
      if (modalRef.current) setModalInstance(new window.bootstrap.Modal(modalRef.current));
      if (approvalModalRef.current) setApprovalModalInstance(new window.bootstrap.Modal(approvalModalRef.current));
      if (statusUpdateModalRef.current) setStatusUpdateModalInstance(new window.bootstrap.Modal(statusUpdateModalRef.current));
      if (paymentCodeModalRef.current) setPaymentCodeModalInstance(new window.bootstrap.Modal(paymentCodeModalRef.current));
    }
  }, []);

  useEffect(() => { loadData(); }, []);

  // Construye los parámetros ISO para cita-service según los filtros activos
  const buildFilterParams = (overrideStatus = statusFilter, overrideMode = dateFilterMode, overrideSingle = singleDate, overrideStart = rangeStart, overrideEnd = rangeEnd) => {
    const params = {};
    if (overrideStatus && overrideStatus !== 'ALL') {
      params.status = overrideStatus;
    }
    if (overrideMode === 'SINGLE' && overrideSingle) {
      params.startDate = `${overrideSingle}T00:00:00`;
      params.endDate = `${overrideSingle}T23:59:59`;
    } else if (overrideMode === 'RANGE') {
      if (overrideStart) params.startDate = `${overrideStart}T00:00:00`;
      if (overrideEnd) params.endDate = `${overrideEnd}T23:59:59`;
    }
    return params;
  };

  const loadData = async () => {
    setLoadingCitas(true);
    try {
      const [citasData, usersData] = await Promise.all([
        getAllCitas(),
        getAllUsers()
      ]);
      const sorted = sortCitasByPriority(citasData);
      setCitas(sorted);
      setAllCitasCount(sorted);
      const soloClientes = usersData.filter(u => u.role === 'USER' || u.roles?.some(r => r.name === 'ROLE_CLIENT'));
      setClientes(soloClientes);
    } catch (error) {
      console.error(error);
      toast.error("Error al cargar datos.");
    } finally {
      setLoadingCitas(false);
    }
  };

  const reloadCitas = async (customParams = null) => {
    setLoadingCitas(true);
    try {
      const params = customParams !== null ? customParams : buildFilterParams();
      const [filteredData, allData] = await Promise.all([
        getAllCitas(params),
        Object.keys(params).length > 0 ? getAllCitas() : Promise.resolve(null)
      ]);
      const sortedFiltered = sortCitasByPriority(filteredData);
      setCitas(sortedFiltered);
      setAllCitasCount(allData ? sortCitasByPriority(allData) : sortedFiltered);
    } catch (error) {
      console.error(error);
      toast.error("Error al filtrar las citas.");
    } finally {
      setLoadingCitas(false);
    }
  };

  // Dispara consulta al backend cuando cambian los filtros
  useEffect(() => {
    const params = buildFilterParams();
    reloadCitas(params);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, dateFilterMode, singleDate, rangeStart, rangeEnd]);

  const handleClearFilters = () => {
    setStatusFilter('ALL');
    setDateFilterMode('ALL');
    setSingleDate('');
    setRangeStart('');
    setRangeEnd('');
  };

  // Contadores por estado para las píldoras de filtro
  const statusCounts = useMemo(() => {
    return {
      ALL: allCitasCount.length,
      IN_REVIEW: allCitasCount.filter(c => c.status === 'IN_REVIEW').length,
      APPROVED: allCitasCount.filter(c => c.status === 'APPROVED').length,
      PAID: allCitasCount.filter(c => c.status === 'PAID').length,
      COMPLETED: allCitasCount.filter(c => c.status === 'COMPLETED').length,
      REJECTED: allCitasCount.filter(c => c.status === 'REJECTED').length,
    };
  }, [allCitasCount]);

  // --- HANDLERS: INFO GENERAL ---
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
      setFormData(prev => ({ ...prev, clientId: 0, clientName: "", clientEmail: "", clientPhone: "" }));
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

  // --- HANDLER: BOTÓN DE ESTADO ---
  const handleStatusButtonClick = (cita) => {
    setSelectedCitaId(cita.id);
    
    if (cita.status === 'IN_REVIEW') {
      setApprovalData({ price: cita.price || 0, startDate: '', endDate: '' });
      if (approvalModalInstance) approvalModalInstance.show();
    } else {
      const nextStatus = cita.status === 'APPROVED' ? 'PAID' : (cita.status === 'COMPLETED' ? 'PAID' : 'COMPLETED');
      setStatusUpdateData({ status: nextStatus });
      if (statusUpdateModalInstance) statusUpdateModalInstance.show();
    }
  };

  // --- HANDLERS: APROBACIÓN ---
  const handleApprovalChange = (e) => {
    const { name, value } = e.target;
    setApprovalData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveApproval = async (e) => {
    e.preventDefault();
    if (!approvalData.startDate || !approvalData.endDate) {
      toast.error("Ingresa fechas de inicio y fin");
      return;
    }
    const payload = {
      price: parseFloat(approvalData.price) || 0,
      startDate: new Date(approvalData.startDate).toISOString(),
      endDate: new Date(approvalData.endDate).toISOString(),
      status: "APPROVED"
    };
    toast.promise(roleCita(selectedCitaId, payload), {
      loading: 'Aprobando...',
      success: '¡Cita Aprobada!',
      error: (err) => err.response?.data?.message || 'Error al aprobar.'
    }).then(() => {
      reloadCitas();
      if (approvalModalInstance) approvalModalInstance.hide();
    });
  };

  // --- HANDLERS: ACTUALIZAR ESTADO ---
  const handleSaveStatusUpdate = async (e) => {
    e.preventDefault();
    const payload = {
        status: statusUpdateData.status
    };
    toast.promise(roleCita(selectedCitaId, payload), {
      loading: 'Actualizando estado...',
      success: '¡Estado actualizado!',
      error: (err) => err.response?.data?.message || 'Error al actualizar.'
    }).then(() => {
      reloadCitas();
      if (statusUpdateModalInstance) statusUpdateModalInstance.hide();
    });
  };

  // --- HANDLERS: CÓDIGO DE PAGO ---
  const handleOpenPaymentCode = (cita) => {
    setSelectedCitaId(cita.id);
    setPaymentCodeData({ paymentCode: cita.paymentCode || '' });
    if (paymentCodeModalInstance) paymentCodeModalInstance.show();
  };

  const handleSavePaymentCode = async (e) => {
    e.preventDefault();
    const payload = {
        paymentCode: paymentCodeData.paymentCode
    };
    toast.promise(payCita(selectedCitaId, payload), {
      loading: 'Guardando código...',
      success: '¡Código guardado!',
      error: 'Error al guardar código.'
    }).then(() => {
        reloadCitas();
        if (paymentCodeModalInstance) paymentCodeModalInstance.hide();
    });
  };

  // --- DELETE & SAVE PRINCIPAL ---
  const handleDelete = (citaId) => {
    toast((t) => (
      <div className="d-flex flex-column gap-2">
        <span className="fw-bold text-dark">¿Rechazar esta cita?</span>
        <div className="d-flex justify-content-end gap-2">
          <button className="btn btn-sm btn-secondary" onClick={() => toast.dismiss(t.id)}>Cancelar</button>
          <button className="btn btn-sm btn-danger" onClick={() => { toast.dismiss(t.id); executeDelete(citaId); }}>Sí, rechazar</button>
        </div>
      </div>
    ), { duration: 5000, style: { border: '1px solid #333', padding: '16px', color: '#333' } });
  };

  const executeDelete = async (citaId) => {
    try {
      await deleteCita(citaId);
      toast.success("Cita rechazada");
      reloadCitas();
    } catch (error) { console.error(error); toast.error("Error al rechazar"); }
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
    });
  };

  // --- HELPERS VISUALES ---
  const getEstadoBadge = (estado) => {
    switch (estado) {
      case 'IN_REVIEW': return 'bg-warning text-dark';
      case 'APPROVED': return 'bg-info text-dark';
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
    COMPLETED: 'COMPLETADO',
    REJECTED: 'RECHAZADO'
  };

  const formatDate = (isoString) => {
    if (!isoString) return "-";
    try {
      return new Date(isoString).toLocaleString('es-ES', {
        month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch (e) { return isoString; }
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

  const hasActiveFilters = statusFilter !== 'ALL' || dateFilterMode !== 'ALL';

  return (
    <>
      <Toaster position="top-right" />
      <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}>

        {/* Header */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 text-white">
          <div>
            <h1 className="h2 fw-bold ps-3 mb-1">Gestión de Citas</h1>
            <p className="text-white-50 ps-3 mb-0">
              Ordenadas por prioridad: En Progreso → Aprobado → Pagado → Completado → Rechazado
            </p>
          </div>
          <button className="btn btn-unitec-success me-3 shadow-sm" onClick={handleCreate}>
            <i className="bi bi-plus-lg me-2"></i>Agendar Cita
          </button>
        </div>

        {/* --- BARRA DE FILTROS (ESTADO Y FECHA / RANGO DE FECHAS) --- */}
        <div className="card text-white shadow-lg mb-4 mx-2" style={cardStyle}>
          <div className="card-body p-3 p-md-4">
            <div className="row g-3 align-items-end">
              
              {/* Filtro rápido por Estado (Píldoras) */}
              <div className="col-12">
                <label className="form-label text-white-50 small text-uppercase fw-bold mb-2">
                  <i className="bi bi-funnel-fill me-1 text-unitec-accent"></i>Filtrar por Estado
                </label>
                <div className="d-flex flex-wrap gap-2">
                  {[
                    { key: 'ALL', label: 'Todas', badge: 'bg-secondary' },
                    { key: 'IN_REVIEW', label: 'En Progreso', badge: 'bg-warning text-dark' },
                    { key: 'APPROVED', label: 'Aprobado', badge: 'bg-info text-dark' },
                    { key: 'PAID', label: 'Pagado', badge: 'bg-primary' },
                    { key: 'COMPLETED', label: 'Completado', badge: 'bg-success' },
                    { key: 'REJECTED', label: 'Rechazado', badge: 'bg-danger' },
                  ].map((item) => {
                    const active = statusFilter === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setStatusFilter(item.key)}
                        className={`btn btn-sm d-flex align-items-center gap-2 ${
                          active ? 'btn-light fw-bold text-dark shadow-sm' : 'btn-outline-light opacity-75'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className={`badge rounded-pill ${item.badge}`}>
                          {statusCounts[item.key] ?? 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Filtro por Fecha o Rango de Fechas */}
              <div className="col-12 col-md-4 col-lg-3">
                <label className="form-label text-white-50 small text-uppercase fw-bold mb-1">
                  <i className="bi bi-calendar3 me-1 text-unitec-accent"></i>Filtro de Fecha
                </label>
                <select
                  className="form-select form-select-sm bg-dark text-white border-secondary shadow-none"
                  value={dateFilterMode}
                  onChange={(e) => {
                    setDateFilterMode(e.target.value);
                    setSingleDate('');
                    setRangeStart('');
                    setRangeEnd('');
                  }}
                  style={transparentInputStyle}
                >
                  <option value="ALL" className="bg-dark text-white">Cualquier fecha</option>
                  <option value="SINGLE" className="bg-dark text-white">Por fecha específica</option>
                  <option value="RANGE" className="bg-dark text-white">Por rango de fechas</option>
                </select>
              </div>

              {dateFilterMode === 'SINGLE' && (
                <div className="col-12 col-md-4 col-lg-3">
                  <label className="form-label text-white-50 small mb-1">Seleccionar Día</label>
                  <input
                    type="date"
                    className="form-control form-control-sm shadow-none"
                    value={singleDate}
                    onChange={(e) => setSingleDate(e.target.value)}
                    style={transparentInputStyle}
                  />
                </div>
              )}

              {dateFilterMode === 'RANGE' && (
                <>
                  <div className="col-12 col-sm-6 col-md-3 col-lg-3">
                    <label className="form-label text-white-50 small mb-1">Desde</label>
                    <input
                      type="date"
                      className="form-control form-control-sm shadow-none"
                      value={rangeStart}
                      onChange={(e) => setRangeStart(e.target.value)}
                      style={transparentInputStyle}
                    />
                  </div>
                  <div className="col-12 col-sm-6 col-md-3 col-lg-3">
                    <label className="form-label text-white-50 small mb-1">Hasta</label>
                    <input
                      type="date"
                      className="form-control form-control-sm shadow-none"
                      value={rangeEnd}
                      min={rangeStart || undefined}
                      onChange={(e) => setRangeEnd(e.target.value)}
                      style={transparentInputStyle}
                    />
                  </div>
                </>
              )}

              {/* Resumen y botón Limpiar */}
              <div className="col-12 col-md d-flex justify-content-between justify-content-md-end align-items-center gap-3 ms-auto">
                <small className="text-white-50">
                  Mostrando <strong className="text-white">{citas.length}</strong> cita(s)
                </small>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-warning"
                    onClick={handleClearFilters}
                  >
                    <i className="bi bi-x-circle me-1"></i>Limpiar filtros
                  </button>
                )}
              </div>

            </div>
          </div>
        </div>

        {/* --- GRID DE CARTAS --- */}
        {loadingCitas ? (
          <div className="text-center py-5 text-white-50">
            <div className="spinner-border text-light mb-2" role="status"></div>
            <div>Cargando citas...</div>
          </div>
        ) : (
          <div className="row g-4">
            {citas.map((cita) => (
              <div key={cita.id} className="col-12 col-md-6 col-xl-4">
                <div className="card h-100 text-white shadow-lg" style={cardStyle}>
                  <div className="card-header border-secondary bg-transparent d-flex justify-content-between align-items-center py-3">
                    <div className="d-flex align-items-center">
                      <div className="rounded-circle bg-white bg-opacity-10 p-2 me-2">
                        <i className="bi bi-calendar-event fs-5"></i>
                      </div>
                      <span className="fw-bold fs-5">{formatDate(cita.requestedDate)}</span>
                    </div>
                    <span className={`badge rounded-pill ${getEstadoBadge(cita.status)}`}>
                      {statusMap[cita.status] || cita.status}
                    </span>
                  </div>

                  <div className="card-body">
                    {/* NOMBRE DEL CLIENTE + LÓGICA DE BOTÓN/CÓDIGO PAGO */}
                    <div className="d-flex align-items-center justify-content-between mb-1">
                      <h5 className="card-title fw-bold mb-0 text-truncate">{cita.clientName}</h5>
                      
                      {/* Si está PAGADO: Mostramos el código aquí destacado */}
                      {cita.status === 'PAID' && cita.paymentCode && (
                         <span className="badge bg-primary bg-opacity-25 text-primary border border-primary border-opacity-25 ms-2">
                            <i className="bi bi-credit-card-2-front me-1"></i>
                            {cita.paymentCode}
                         </span>
                      )}

                      {/* Solo si está APROBADA (APPROVED): Mostramos el botón para agregar/editar código */}
                      {cita.status === 'APPROVED' && (
                          <button 
                              className="btn btn-sm btn-outline-secondary ms-2 p-1 px-2 border-0" 
                              onClick={() => handleOpenPaymentCode(cita)}
                              title={cita.paymentCode ? "Editar código de pago" : "Ingresar código de pago"}
                          >
                              <i className={`bi ${cita.paymentCode ? 'bi-pencil-square' : 'bi-credit-card'} text-warning`}></i>
                          </button>
                      )}
                    </div>

                    {/* CORREO + CÓDIGO PAGO (Si existe y NO es PAID, se muestra aquí) */}
                    <div className="mb-3 d-flex align-items-center">
                       <p className="text-white-50 small mb-0 me-2 text-truncate">{cita.clientEmail}</p>
                       {cita.status !== 'PAID' && cita.paymentCode && (
                          <small className="text-warning fst-italic">COD.({cita.paymentCode})</small>
                       )}
                    </div>

                    <div className="mb-2">
                      <i className="bi bi-geo-alt-fill text-unitec-accent me-2"></i>
                      <span className="small">{cita.location}</span>
                    </div>
                    <div className="mb-2">
                      <i className="bi bi-telephone-fill text-unitec-accent me-2"></i>
                      <span className="small">{cita.clientPhone}</span>
                    </div>

                    {/* BOTÓN DESPLEGABLE DETALLES (Solo si Approved/Paid/Completed) */}
                    {['APPROVED', 'PAID', 'COMPLETED'].includes(cita.status) && (
                      <div
                        className="mt-3 d-flex justify-content-between align-items-center p-2 rounded"
                        style={{ backgroundColor: 'rgba(255,255,255,0.05)', cursor: 'pointer' }}
                        onClick={() => toggleDetalleCita(cita.id)}
                      >
                        <span className="fw-bold text-success">
                          <i className="bi bi-info-circle me-2"></i>DETALLES
                        </span>
                        <i className={`bi ${openDetalleCitaId === cita.id ? 'bi-chevron-up' : 'bi-chevron-down'} text-success`}></i>
                      </div>
                    )}

                    {['APPROVED', 'PAID', 'COMPLETED'].includes(cita.status) && openDetalleCitaId === cita.id && (
                      <div className="mt-2 p-3 rounded bg-success bg-opacity-10 border border-success border-opacity-25">
                        <div className="d-flex justify-content-between mb-2">
                          <small className="text-white-50">Inicio:</small>
                          <small className="fw-bold">{formatDate(cita.startDate)}</small>
                        </div>
                        <div className="d-flex justify-content-between mb-2">
                          <small className="text-white-50">Fin:</small>
                          <small className="fw-bold">{formatDate(cita.endDate)}</small>
                        </div>
                        {cita.price > 0 && (
                          <div className="d-flex justify-content-between pt-2 mt-2 border-top border-success border-opacity-25">
                            <small className="text-white-50">Precio:</small>
                            <small className="fw-bold text-success">S/ {cita.price.toFixed(2)}</small>
                          </div>
                        )}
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
                    {/* BOTÓN ESTADO INTELIGENTE */}
                    <button className="btn btn-outline-primary btn-sm flex-grow-1 me-2" onClick={() => handleStatusButtonClick(cita)}>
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
              <div className="col-12 text-center py-5">
                <div className="text-white-50 fs-5 mb-2">No se encontraron citas con los filtros seleccionados.</div>
                {hasActiveFilters && (
                  <button className="btn btn-sm btn-outline-light" onClick={handleClearFilters}>
                    Ver todas las citas
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* --- MODAL 1: INFO GENERAL --- */}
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
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Seleccionar Cliente</label>
                    <select className="form-select bg-dark text-white border-secondary" name="clientId" value={formData.clientId || ''} onChange={handleClientChange} style={transparentInputStyle}>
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
                <button type="submit" className="btn btn-unitec-cta">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* --- MODAL 2: APROBACIÓN (Precios y Fechas) --- */}
      <div className="modal fade" id="approvalModal" tabIndex="-1" aria-hidden="true" ref={approvalModalRef}>
        <div className="modal-dialog">
          <div className="modal-content bg-dark text-white shadow-lg ">
            <form onSubmit={handleSaveApproval}>
              <div className="modal-header border-secondary bg-success bg-opacity-25">
                <h5 className="modal-title fw-bold text-success"><i className="bi bi-check-circle-fill me-2"></i>Aprobar Cita</h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body">
                <p className="text-white-50 mb-4 small">Define precio y fechas para aprobar.</p>
                <div className="mb-3">
                  <label className="form-label text-white-50">Precio Final (S/)</label>
                  <input type="number" className="form-control shadow-none fw-bold" name="price" value={approvalData.price || ''} onChange={handleApprovalChange} style={transparentInputStyle} step="0.01" min="0" required />
                </div>
                <div className="mb-3">
                  <label className="form-label text-white-50">Inicio</label>
                  <input type="datetime-local" className="form-control shadow-none" name="startDate" value={approvalData.startDate || ''} onChange={handleApprovalChange} style={transparentInputStyle} required />
                </div>
                <div className="mb-3">
                  <label className="form-label text-white-50">Fin</label>
                  <input type="datetime-local" className="form-control shadow-none" name="endDate" value={approvalData.endDate || ''} onChange={handleApprovalChange} style={transparentInputStyle} required />
                </div>
              </div>
              <div className="modal-footer border-secondary">
                <button type="button" className="btn btn-outline-light" data-bs-dismiss="modal">Cancelar</button>
                <button type="submit" className="btn btn-success fw-bold">Aprobar</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* --- MODAL 3: ACTUALIZAR ESTADO (PAID/COMPLETED) --- */}
      <div className="modal fade" id="statusUpdateModal" tabIndex="-1" aria-hidden="true" ref={statusUpdateModalRef}>
        <div className="modal-dialog">
          <div className="modal-content bg-dark text-white shadow-lg">
            <form onSubmit={handleSaveStatusUpdate}>
              <div className="modal-header border-secondary">
                <h5 className="modal-title fw-bold">Actualizar Estado</h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body">
                <p className="text-white-50">Selecciona el nuevo estado para esta cita:</p>
                <select 
                    className="form-select bg-dark text-white border-secondary mb-3"
                    value={statusUpdateData.status}
                    onChange={(e) => setStatusUpdateData({status: e.target.value})}
                    style={transparentInputStyle}
                >
                    <option value="PAID">PAGADO (PAID)</option>
                    <option value="COMPLETED">COMPLETADO (COMPLETED)</option>
                </select>
                {statusUpdateData.status === 'PAID' && (
                    <div className="alert alert-info py-2 small">
                        <i className="bi bi-info-circle me-1"></i>
                        Asegúrate de registrar el código de pago si aún no lo has hecho.
                    </div>
                )}
              </div>
              <div className="modal-footer border-secondary">
                <button type="button" className="btn btn-outline-light" data-bs-dismiss="modal">Cerrar</button>
                <button type="submit" className="btn btn-primary">Actualizar</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* --- MODAL 4: CÓDIGO DE PAGO --- */}
      <div className="modal fade" id="paymentCodeModal" tabIndex="-1" aria-hidden="true" ref={paymentCodeModalRef}>
        <div className="modal-dialog modal-sm">
          <div className="modal-content bg-dark text-white shadow-lg ">
            <form onSubmit={handleSavePaymentCode}>
              <div className="modal-header border-secondary bg-opacity-10">
                <h5 className="modal-title fw-bold text-warning text-truncate">
                    <i className="bi bi-credit-card me-2"></i>Código Pago
                </h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label text-white-50 small">Nro Operación / Transferencia</label>
                  <input 
                    type="text" 
                    className="form-control shadow-none fw-bold text-warning" 
                    value={paymentCodeData.paymentCode || ''} 
                    onChange={(e) => setPaymentCodeData({paymentCode: e.target.value})} 
                    style={transparentInputStyle} 
                    placeholder="Ej. OP-123456"
                    required 
                  />
                </div>
              </div>
              <div className="modal-footer border-secondary">
                <button type="submit" className="btn btn-warning w-100 fw-bold text-dark">Guardar Código</button>
              </div>
            </form>
          </div>
        </div>
      </div>

    </>
  );
}
