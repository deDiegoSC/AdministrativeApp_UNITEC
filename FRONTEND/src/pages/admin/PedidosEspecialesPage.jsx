import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import {
  getAllOrdersRequests,
  createOrdersRequests,
  updateOrdersRequests,
  deleteOrdersRequests,
  updateOrdersRequestsStatus,
} from '../../services/orderRequestsService';
import { getUserId, getAllUsers } from '../../services/userService';
import { getOrdersId, getAllOrders } from '../../services/orderService';
import { bucleSalesSync } from '../../services/salesService';

const emptyForm = {
  id: 0,
  idOrder: '',
  clientId: '',
  direction: '',
  ownerName: '',
  ubication: '',
  paymentCode: '',
  status: 'IN_REVIEW',
  requestDate: '',
  paidDate: '',
  estimatedDeliveryDate: '',
  completedDate: '',
  price: 0.0,
};

export default function PedidosEspecialesPage() {
  const navigate = useNavigate();
  const [pedidos, setPedidos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [planos, setPlanos] = useState([]);

  const [allClientes, setAllClientes] = useState([]);
  const [allPlanos, setAllPlanos] = useState([]);

  const modalRef = useRef(null);
  const [modalInstance, setModalInstance] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [modalMode, setModalMode] = useState('create');

  const [expandedRowId, setExpandedRowId] = useState(null);

  const [selectedPedido, setSelectedPedido] = useState(null);
  const [statusForm, setStatusForm] = useState({
    id: '',
    status: '',
  });
  const modalStatusRef = useRef(null);
  const [modalStatusInstance, setModalStatusInstance] = useState(null);

  useEffect(() => {
    if (window.bootstrap) {
      if (modalRef.current) {
        setModalInstance(new window.bootstrap.Modal(modalRef.current));
      }
      if (modalStatusRef.current) {
        setModalStatusInstance(new window.bootstrap.Modal(modalStatusRef.current));
      }
    }
  }, []);

  useEffect(() => {
    loadPedidos();
    loadAllOptions();
  }, []);

  const openStatusModal = (pedido) => {
    setSelectedPedido(pedido);
    setStatusForm({
      id: pedido.id,
      status: pedido.status,
    });
    if (modalStatusInstance) {
      modalStatusInstance.show();
    } else if (window.bootstrap && modalStatusRef.current) {
      const modal = new window.bootstrap.Modal(modalStatusRef.current);
      setModalStatusInstance(modal);
      modal.show();
    }
  };

  const closeStatusModal = () => {
    if (modalStatusInstance) {
      modalStatusInstance.hide();
    } else if (window.bootstrap && modalStatusRef.current) {
      const instance = window.bootstrap.Modal.getInstance(modalStatusRef.current);
      if (instance) instance.hide();
    }
  };

  const loadAllOptions = async () => {
    try {
      const [planosData, clientesData] = await Promise.all([
        getAllOrders(),
        getAllUsers(),
      ]);
      setAllPlanos(planosData);
      setAllClientes(clientesData);
    } catch (error) {
      console.error('Error cargando opciones:', error);
      toast.error('Error al cargar opciones del formulario.');
    }
  };

  const loadPedidos = async () => {
    try {
      const data = await getAllOrdersRequests();
      setPedidos(data);

      const uniqueOrderIds = [...new Set(data.map((p) => p.idOrder))];
      const uniqueClientIds = [...new Set(data.map((p) => p.clientId))];

      const planosPromises = uniqueOrderIds.map((id) => getOrdersId(id));
      const clientesPromises = uniqueClientIds.map((id) => getUserId(id));

      const [planosData, clientesData] = await Promise.all([
        Promise.all(planosPromises),
        Promise.all(clientesPromises),
      ]);

      setPlanos(planosData);
      setClientes(clientesData);

      bucleSalesSync();
    } catch (error) {
      console.error('Error cargando los pedidos:', error);
      toast.error('Error al cargar la lista de pedidos.');
    }
  };

  const handleSaveStatus = async (e) => {
    e.preventDefault();
    try {
      await updateOrdersRequestsStatus(statusForm.id, {
        status: statusForm.status,
      });
      toast.success('Estado actualizado correctamente');
      closeStatusModal();
      loadPedidos();
    } catch (error) {
      console.error('Error actualizando estado:', error);
      toast.error('Error al actualizar el estado');
    }
  };

  const toggleRow = (id) => {
    setExpandedRowId((prev) => (prev === id ? null : id));
  };

  const handlePlanChange = (e) => {
    const selectedPlanId = parseInt(e.target.value);
    const selectedPlan = allPlanos.find((p) => p.id === selectedPlanId);

    if (selectedPlan) {
      setFormData((prev) => ({
        ...prev,
        idOrder: selectedPlanId,
        price: selectedPlan.price,
      }));
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = () => {
    setModalMode('create');
    setFormData({ ...emptyForm });
    if (modalInstance) modalInstance.show();
  };

  const handleEdit = (pedidoId) => {
    const pedido = pedidos.find((p) => p.id === pedidoId);
    if (pedido && modalInstance) {
      setModalMode('edit');
      setFormData(pedido);
      modalInstance.show();
    }
  };

  const handleDelete = (pedidoId) => {
    toast(
      (t) => (
        <div className="d-flex flex-column gap-2">
          <span className="fw-bold text-white">¿Estás seguro de eliminar este pedido especial?</span>
          <div className="d-flex justify-content-end gap-2">
            <button className="btn btn-sm btn-secondary" onClick={() => toast.dismiss(t.id)}>
              Cancelar
            </button>
            <button
              className="btn btn-sm btn-danger"
              onClick={() => {
                toast.dismiss(t.id);
                executeDelete(pedidoId);
              }}
            >
              Sí, eliminar
            </button>
          </div>
        </div>
      ),
      {
        duration: 5000,
        style: {
          border: '1px solid #333',
          padding: '16px',
          color: '#333',
        },
      }
    );
  };

  const executeDelete = async (pedidoId) => {
    const deletePromise = deleteOrdersRequests(pedidoId);

    toast
      .promise(deletePromise, {
        loading: 'Eliminando...',
        success: 'Pedido eliminado correctamente',
        error: 'Error al eliminar el pedido',
      })
      .then(() => {
        loadPedidos();
      })
      .catch((err) => console.error('Error delete:', err));
  };

  const handleSave = (e) => {
    e.preventDefault();

    const dataToSend = {
      idOrder: parseInt(formData.idOrder),
      clientId: parseInt(formData.clientId),
      direction: formData.direction,
      ownerName: formData.ownerName,
      ubication: formData.ubication,
      paymentCode: formData.paymentCode,
      status: formData.status,
    };

    // El backend ignora "status" en el PUT de datos: el estado se cambia por su
    // propio endpoint (valida transiciones y registra fechas de pago/entrega).
    const originalStatus =
      modalMode === 'edit' ? pedidos.find((p) => p.id === formData.id)?.status : null;

    const runSave = async () => {
      if (modalMode === 'create') {
        return createOrdersRequests(dataToSend);
      }
      const updated = await updateOrdersRequests(formData.id, dataToSend);
      if (originalStatus && formData.status && formData.status !== originalStatus) {
        await updateOrdersRequestsStatus(formData.id, { status: formData.status });
      }
      return updated;
    };

    toast
      .promise(runSave(), {
        loading: 'Guardando...',
        success: modalMode === 'create' ? '¡Pedido creado!' : '¡Pedido actualizado!',
        error: (err) => err?.response?.data?.message || 'Error al guardar.',
      })
      .then(() => {
        loadPedidos();
        if (modalInstance) modalInstance.hide();
        setFormData(emptyForm);
      })
      .catch((error) => {
        console.error('Error en la operación:', error);
      });
  };

  const getClientName = (id) => {
    const cliente = clientes.find((c) => c.id === id);
    return cliente ? cliente.name : 'Desconocido';
  };

  const getPlanName = (id) => {
    const plan = planos.find((p) => p.id === id);
    return plan ? plan.name : 'Desconocido';
  };

  const getRolBadge = (role) => {
    switch (role) {
      case 'IN_REVIEW':
        return 'bg-warning text-dark';
      case 'PAID':
        return 'bg-info text-dark';
      case 'COMPLETED':
        return 'bg-success text-white';
      case 'REFUSED':
        return 'bg-danger text-white';
      default:
        return 'bg-light text-dark';
    }
  };

  const transparentInputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white',
  };

  const statusMap = {
    IN_REVIEW: 'EN PROGRESO',
    PAID: 'PAGADO',
    COMPLETED: 'COMPLETO Y ENTREGADO',
    REFUSED: 'RECHAZADO',
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const options = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    };
    return date.toLocaleString('en-US', options);
  };

  return (
    <>
      <div className="container-fluid position-relative py-4 py-md-5 px-3 px-md-4" style={{ zIndex: 1 }}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 text-white">
          <h1 className="h2 fw-bold ps-2 mb-0">Gestión de Pedidos Especiales</h1>
          <button className="btn btn-unitec-success" onClick={handleCreate}>
            <i className="bi bi-plus-lg me-2"></i>Nuevo Pedido Especial
          </button>
        </div>

        <div className="card shadow-lg border-0 bg-transparent" style={{ backdropFilter: 'blur(5px)' }}>
          <div className="card-body p-2 p-md-3">
            <div className="table-responsive">
              <table
                className="table table-hover align-middle fs-6 mb-0"
                style={{
                  '--bs-table-bg': 'transparent',
                  '--bs-table-hover-bg': 'rgba(255, 255, 255, 0.25)',
                  '--bs-table-border-color': 'rgba(255, 255, 255, 0.4)',
                  '--bs-table-color': 'white',
                }}
              >
                <thead style={{ backgroundColor: 'rgba(255, 255, 255, 0.35)' }}>
                  <tr className="align-middle">
                    <th style={{ width: '40px' }}></th>
                    <th className="text-white">ID</th>
                    <th className="text-white">Plano</th>
                    <th className="text-white">Cliente</th>
                    <th className="text-white">Nombre Dueño</th>
                    <th className="text-white">Estado</th>
                    <th className="text-white">Precio</th>
                    <th className="text-center text-white fw-bold" style={{ width: '90px' }}>Acciones</th>
                    <th className="text-center text-white fw-bold" style={{ width: '70px' }}>Eliminar</th>
                  </tr>
                </thead>
                <tbody className="fw-light">
                  {pedidos.map((pedido) => (
                    <React.Fragment key={pedido.id}>
                      <tr
                        onClick={() => toggleRow(pedido.id)}
                        style={{ cursor: 'pointer' }}
                        className={expandedRowId === pedido.id ? 'table-active-custom' : ''}
                      >
                        <td className="text-center">
                          <i className={`bi ${expandedRowId === pedido.id ? 'bi-chevron-up' : 'bi-chevron-down'}`}></i>
                        </td>
                        <td className="fw-bold">{pedido.id}</td>
                        <td>{getPlanName(pedido.idOrder)}</td>
                        <td>{getClientName(pedido.clientId)}</td>
                        <td>{pedido.ownerName}</td>
                        <td>
                          <span className={`badge ${getRolBadge(pedido.status)}`}>
                            {statusMap[pedido.status] || pedido.status}
                          </span>
                        </td>
                        <td className="fw-bold">S/ {pedido.price?.toFixed(2)}</td>
                        <td>
                          <div className="d-flex justify-content-center gap-2">
                            <button
                              className="btn btn-outline-primary btn-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                openStatusModal(pedido);
                              }}
                              title="Editar estado"
                            >
                              <i className="bi bi-hourglass"></i>
                            </button>
                            <button
                              className="btn btn-outline-light btn-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEdit(pedido.id);
                              }}
                              title="Editar pedido"
                            >
                              <i className="bi bi-pencil-square"></i>
                            </button>
                          </div>
                        </td>
                        <td className="text-center">
                          <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(pedido.id);
                            }}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>

                      {expandedRowId === pedido.id && (
                        <tr style={{ backgroundColor: 'rgba(255, 255, 255, 0.12)' }}>
                          <td colSpan="9" className="p-3 p-md-4">
                            <div className="row g-3 text-white ms-1 ms-md-4">
                              <div className="col-sm-6 col-md-3">
                                <strong className="d-block text-white fw-bold small mb-1">CÓDIGO DE PAGO:</strong>
                                <span className="font-monospace">{pedido.paymentCode}</span>
                              </div>
                              <div className="col-sm-6 col-md-3">
                                <strong className="d-block text-white fw-bold small mb-1">UBICACIÓN:</strong>
                                {pedido.ubication || '-'}
                              </div>
                              <div className="col-sm-12 col-md-6">
                                <strong className="d-block text-white fw-bold small mb-1">DIRECCIÓN:</strong>
                                {pedido.direction || '-'}
                              </div>

                              <div className="col-12">
                                <hr className="border-light my-0" />
                              </div>

                              <div className="col-sm-6 col-md-3">
                                <strong className="d-block text-white small fw-bold mb-1">FECHA SOLICITUD:</strong>
                                {formatDate(pedido.requestDate)}
                              </div>
                              <div className="col-sm-6 col-md-3">
                                <strong className="d-block text-white small fw-bold mb-1">FECHA PAGO:</strong>
                                {formatDate(pedido.paidDate)}
                              </div>
                              <div className="col-sm-6 col-md-3">
                                <strong className="d-block text-white small fw-bold mb-1">FECHA ESTIMADA:</strong>
                                {formatDate(pedido.estimatedDeliveryDate)}
                              </div>
                              <div className="col-sm-6 col-md-3">
                                <strong className="d-block text-white small fw-bold mb-1">FECHA COMPLETADO:</strong>
                                {formatDate(pedido.completedDate)}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL CREAR / EDITAR PEDIDO */}
      <div className="modal fade" id="pedidoModal" tabIndex="-1" aria-hidden="true" ref={modalRef}>
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content bg-dark text-white">
            <form onSubmit={handleSave}>
              <div className="modal-header border-secondary">
                <h5 className="modal-title fw-bold">
                  {modalMode === 'create' ? 'Nuevo Pedido Especial' : 'Editar Pedido Especial'}
                </h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>

              <div className="modal-body">
                {modalMode === 'edit' && (
                  <div className="mb-3">
                    <label className="form-label text-white-50 fw-bold mb-0">
                      ID DEL PEDIDO: {formData.id || ''}
                    </label>
                  </div>
                )}

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Plano</label>
                    <div className="input-group">
                      <select
                        className="form-select bg-dark text-white border-secondary shadow-none"
                        name="idOrder"
                        value={formData.idOrder || ''}
                        onChange={handlePlanChange}
                        style={transparentInputStyle}
                        required
                      >
                        <option value="">-- Selecciona un plano --</option>
                        {allPlanos.map((plano) => (
                          <option key={plano.id} value={plano.id}>
                            {plano.name} - S/ {plano.price?.toFixed(2)}
                          </option>
                        ))}
                      </select>
                      {modalMode === 'create' && (
                        <button
                          type="button"
                          className="btn btn-outline-light"
                          title="Crear un plano especial nuevo"
                          onClick={() => {
                            if (modalInstance) modalInstance.hide();
                            navigate('/admin/planos-especiales?nuevo=1');
                          }}
                        >
                          +
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Precio (S/)</label>
                    <input
                      type="number"
                      className="form-control shadow-none"
                      name="price"
                      value={formData.price || 0}
                      onChange={handleFormChange}
                      style={transparentInputStyle}
                      step="0.01"
                      min="0"
                      readOnly
                    />
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Cliente</label>
                    <select
                      className="form-select bg-dark text-white border-secondary shadow-none"
                      name="clientId"
                      value={formData.clientId || ''}
                      onChange={handleFormChange}
                      style={transparentInputStyle}
                      required
                    >
                      <option value="">-- Selecciona un cliente --</option>
                      {allClientes.map((cliente) => (
                        <option key={cliente.id} value={cliente.id}>
                          {cliente.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Dueño</label>
                    <input
                      type="text"
                      className="form-control shadow-none"
                      name="ownerName"
                      value={formData.ownerName || ''}
                      onChange={handleFormChange}
                      style={transparentInputStyle}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label text-white-50">Dirección</label>
                  <input
                    type="text"
                    className="form-control shadow-none"
                    name="direction"
                    value={formData.direction || ''}
                    onChange={handleFormChange}
                    style={transparentInputStyle}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label text-white-50">Ubicación</label>
                  <input
                    type="text"
                    className="form-control shadow-none"
                    name="ubication"
                    value={formData.ubication || ''}
                    onChange={handleFormChange}
                    style={transparentInputStyle}
                    required
                  />
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Código Pago</label>
                    <input
                      type="text"
                      className="form-control shadow-none"
                      name="paymentCode"
                      value={formData.paymentCode || ''}
                      onChange={handleFormChange}
                      style={transparentInputStyle}
                      required
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Estado</label>
                    <select
                      className="form-select bg-dark text-white border-secondary"
                      name="status"
                      value={formData.status || 'IN_REVIEW'}
                      onChange={handleFormChange}
                      style={transparentInputStyle}
                      required
                    >
                      <option value="IN_REVIEW" className="text-white">EN PROGRESO</option>
                      <option value="PAID" className="text-white">PAGADO</option>
                      <option value="COMPLETED" className="text-white">COMPLETO Y ENTREGADO</option>
                      <option value="REFUSED" className="text-white">RECHAZADO</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="modal-footer border-secondary">
                <button type="button" className="btn btn-outline-light" data-bs-dismiss="modal">
                  Cerrar
                </button>
                <button type="submit" className="btn btn-unitec-cta">
                  Guardar Pedido
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* MODAL EDITAR ESTADO */}
      <div className="modal fade" id="modalStatus" tabIndex="-1" aria-hidden="true" ref={modalStatusRef}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content bg-dark text-white">
            <form onSubmit={handleSaveStatus}>
              <div className="modal-header border-secondary">
                <h5 className="modal-title">Editar Estado del Pedido</h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>

              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label text-white-50 fw-bold mb-0">
                    ID DEL PEDIDO: {statusForm.id || ''}
                  </label>
                </div>

                <div className="mb-3">
                  <label className="form-label text-white-50">Estado</label>
                  <select
                    className="form-select bg-dark text-white"
                    value={statusForm.status}
                    onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
                  >
                    <option value="IN_REVIEW">EN PROGRESO</option>
                    <option value="PAID">PAGADO</option>
                    <option value="COMPLETED">COMPLETO Y ENTREGADO</option>
                    <option value="REFUSED">RECHAZADO</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer border-secondary">
                <button type="button" className="btn btn-outline-light" data-bs-dismiss="modal">
                  Cerrar
                </button>
                <button type="submit" className="btn btn-unitec-cta">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
