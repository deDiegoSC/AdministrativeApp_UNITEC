import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import {
  getAllOrdersRequests,
  createOrdersRequests,
  updateOrdersRequests,
  deleteOrdersRequests,
  updateOrdersRequestsStatus
} from '../../services/orderRequestsService';
import { getUserId, getAllUsers } from '../../services/userService';
import { getOrdersId, getAllOrders } from '../../services/orderService';
import { bucleSalesSync } from '../../services/salesService';


const emptyForm = {
  id: 0,
  idOrder: 0,
  clientId: 0,
  direction: '',
  ownerName: '',
  ubication: '',
  paymentCode: '',
  status: '',
  requestDate: '',
  paidDate: '',
  estimatedDeliveryDate: '',
  completedDate: '',
  price: 0.0
}
export default function PedidosEspecialesPage() {
  const [pedidos, setPedidos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [planos, setPlanos] = useState([]);

  const [allClientes, setAllClientes] = useState([]); // Para dropdown
  const [allPlanos, setAllPlanos] = useState([]);

  const modalRef = useRef(null);
  const [modalInstance, setModalInstance] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [modalMode, setModalMode] = useState('create');

  const [expandedRowId, setExpandedRowId] = useState(null);

  const [modalStatusOpen, setModalStatusOpen] = useState(false);
  const [selectedPedido, setSelectedPedido] = useState(null);
  const [statusForm, setStatusForm] = useState({
    id: "",
    status: ""
  });
  const modalStatusRef = useRef(null);


  useEffect(() => {
    if (modalRef.current) {
      const modal = new window.bootstrap.Modal(modalRef.current);
      setModalInstance(modal);
    }
  }, []);

  useEffect(() => {
    loadPedidos();
    loadAllOptions(); // Nueva función
  }, []);

  const openStatusModal = (pedido) => {
    setSelectedPedido(pedido);

    setStatusForm({
      id: pedido.id,
      status: pedido.status
    });
    const modal = new bootstrap.Modal(modalStatusRef.current);
    modal.show();
  };


  const loadAllOptions = async () => {
    try {
      const [planosData, clientesData] = await Promise.all([
        getAllOrders(),
        getAllUsers()
      ]);
      setAllPlanos(planosData);      // ✅ Guarda en allPlanos
      setAllClientes(clientesData);  // ✅ Guarda en allClientes
    } catch (error) {
      console.error("Error cargando opciones:", error);
      toast.error("Error al cargar opciones del formulario.");
    }
  };

  /*const loadPedidos = async () => {
    try {
      const data = await getAllOrdersRequests();
      setPedidos(data);

    } catch (error) {
      console.error("Error cargando los clientes:", error);
      toast.error("Error al cargar la lista de clientes.");
    }
  };*/
  const loadPedidos = async () => {
    try {
      const data = await getAllOrdersRequests();
      setPedidos(data);

      // Obtener IDs únicos solo para mostrar en la tabla
      const uniqueOrderIds = [...new Set(data.map(p => p.idOrder))];
      const uniqueClientIds = [...new Set(data.map(p => p.clientId))];

      // Cargar ambos en paralelo
      const planosPromises = uniqueOrderIds.map(id => getOrdersId(id));
      const clientesPromises = uniqueClientIds.map(id => getUserId(id));

      const [planosData, clientesData] = await Promise.all([
        Promise.all(planosPromises),
        Promise.all(clientesPromises)
      ]);

      setPlanos(planosData);      // ✅ Solo para la tabla
      setClientes(clientesData);  // ✅ Solo para la tabla
      
      await bucleSalesSync();
      
    } catch (error) {
      console.error("Error cargando los pedidos:", error);
      toast.error("Error al cargar la lista de pedidos.");
    }
  };
  const handleSaveStatus = async () => {
    try {
      await updateOrdersRequestsStatus(statusForm.id, {
        status: statusForm.status       // <--- CAMBIO 2 (OBLIGATORIO)
      });
      toast.success('Estado actualizado correctamente');
      closeStatusModal();
      loadPedidos(); // Recarga la tabla

    } catch (error) {
      console.error('Error actualizando estado:', error);
      toast.error('Error al actualizar el estado');
    }
  };


  // Función para alternar la expansión de una fila
  const toggleRow = (id) => {
    if (expandedRowId === id) {
      setExpandedRowId(null); // Si ya está abierta, ciérrala
    } else {
      setExpandedRowId(id); // Si no, ábrela
    }
  };

  const handlePlanChange = (e) => {
    const selectedPlanId = parseInt(e.target.value);
    const selectedPlan = allPlanos.find(p => p.id === selectedPlanId); // ✅ Busca en allPlanos

    if (selectedPlan) {
      setFormData((prev) => ({
        ...prev,
        idOrder: selectedPlanId,
        price: selectedPlan.price
      }));
    }
  };
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // --- 4. Funciones del CRUD (Adaptadas) ---

  const handleCreate = () => {
    setModalMode('create');

    setFormData({ emptyForm });
    if (modalInstance) modalInstance.show();
  };


  const handleEdit = (pedidoId) => {
    const pedido = pedidos.find(p => p.id === pedidoId);
    if (pedido && modalInstance) {
      setModalMode('edit');
      setFormData(pedido);
      modalInstance.show();
    }
  };

  const handleDelete = (pedidoId) => {
    // Mostramos un toast personalizado
    toast((t) => (
      <div className="d-flex flex-column gap-2">
        <span className="fw-bold text-white">
          ¿Estás seguro de eliminar este cliente?
        </span>
        <div className="d-flex justify-content-end gap-2">
          {/* Botón Cancelar: Solo cierra el toast */}
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => toast.dismiss(t.id)}
          >
            Cancelar
          </button>

          {/* Botón Eliminar: Ejecuta la acción y cierra el toast */}
          <button
            className="btn btn-sm btn-danger"
            onClick={() => {
              toast.dismiss(t.id); // Cierra el toast de pregunta
              executeDelete(pedidoId); // Llama a la función real de borrado
            }}
          >
            Sí, eliminar
          </button>
        </div>
      </div>
    ), {
      duration: 5000, // Se queda 5 segundos esperando respuesta
      style: {
        border: '1px solid #333',
        padding: '16px',
        color: '#333',
      },
    });
  };
  const executeDelete = async (pedidoId) => {
    // Aquí llamamos al servicio 'deleteProduct'
    const deletePromise = deleteOrdersRequests(pedidoId);

    toast.promise(deletePromise, {
      loading: 'Eliminando...',
      success: 'Producto eliminado correctamente',
      error: 'Error al eliminar el empleado',
    })
      .then(() => {
        loadPedidos(); // Recargamos la tabla si tuvo éxito
      })
      .catch((err) => console.error("Error delete:", err));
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


    const saveAction = modalMode === 'create'
      ? createOrdersRequests(dataToSend)
      : updateOrdersRequests(formData.id, dataToSend);

    toast.promise(saveAction, {
      loading: 'Guardando...',
      success: modalMode === 'create' ? 'Pedido creado!' : 'Pedido actualizado!',
      error: 'Error al guardar.',
    })
      .then(() => {
        loadPedidos();
        if (modalInstance) modalInstance.hide();
        setFormData(emptyForm);
      })
      .catch((error) => {
        console.error("Error en la operación:", error);
      });
  };

  const getClientName = (id) => {
    const cliente = clientes.find(c => c.id === id);
    return cliente ? cliente.name : 'Desconocido';
  };
  const getPlanName = (id) => {
    const plan = planos.find(p => p.id === id);
    return plan ? plan.name : 'Desconocido';
  };

  const getRolBadge = (role) => {
    switch (role) {
      case 'IN_REVIEW': return 'bg-warning text-dark';
      case 'PAID': return 'bg-info text-white';
      case 'COMPLETED': return 'bg-success text-dark';
      case 'REFUSED': return 'bg-danger text-dark';
      default: return 'bg-light text-dark';
    }
  };
  //modal estil
  const transparentInputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white'
  };
  const statusMap = {
    IN_REVIEW: 'EN PROGRESO',
    PAID: 'PAGADO',
    COMPLETED: 'COMPLETO Y ENTREGADO',
    REFUSED: 'RECHAZAD'
  };
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);

    // Opciones para formato legible
    const options = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true, // para AM/PM
    };

    return date.toLocaleString('en-US', options); // ej: "11/20/2025, 12:00 AM"
  };


  return (
    <>
      <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}>
        <div className="d-flex justify-content-between align-items-center mb-4 text-white">
          <h1 className="h2 fw-bold ps-3">Gestión de Pedidos Especiales</h1>
          <button className="btn btn-unitec-success me-3" onClick={handleCreate}>Nuevo Pedido Especial</button>
        </div>

        <div className="card shadow-lg border-0 bg-transparent" style={{ backdropFilter: 'blur(5 px)' }}>
          <div className="card-body">
            <table className="table table-hover align-middle fs-5"
              style={{
                '--bs-table-bg': 'transparent',
                '--bs-table-hover-bg': 'rgba(255, 255, 255, 0.4)', //hover 
                '--bs-table-border-color': 'rgba(255, 255, 255, 0.54)',
                '--bs-table-color': 'white'
              }}>
              <thead style={{ backgroundColor: 'rgba(255, 255, 255, 0.5)' }}>
                <tr className='fs-6 align-middle'>
                  {/* Columna extra para el icono de expansión */}
                  <th style={{ width: '40px' }}></th>
                  <th className="text-white fs-5">ID</th>
                  <th className="text-white fs-5">Plano</th>
                  <th className="text-white fs-5">Cliente</th>
                  <th className='text-white fs-5'>Nombre Dueño</th>
                  <th className='text-white fs-5'>Estado</th>
                  <th className="text-white fs-5">Precio</th>
                  <th className="text-center text-white fw-bold" style={{ width: '70px' }}>Editar</th>
                  <th className="text-center text-white fw-bold" style={{ width: '70px' }}>Eliminar</th>
                </tr>
              </thead>
              <tbody className='fw-light fs-6'>
                {pedidos.map((pedido) => (
                  <React.Fragment key={pedido.id}>
                    <tr
                      onClick={() => toggleRow(pedido.id)}
                      style={{ cursor: 'pointer' }}
                      // 👇 AHORA USAMOS 'table-active-custom'
                      className={expandedRowId === pedido.id ? 'table-active-custom' : ''}
                    >
                      <td className="text-center">
                        <i className={`bi ${expandedRowId === pedido.id ? 'bi-chevron-up' : 'bi-chevron-down'}`}></i>
                      </td>
                      <td className="fw-bold" >{pedido.id}</td>
                      <td >{getPlanName(pedido.idOrder)}</td>
                      <td >{getClientName(pedido.clientId)}</td>
                      <td>{pedido.ownerName}</td>
                      <td>
                        <span className={`badge ${getRolBadge(pedido.status)}`}>
                          {statusMap[pedido.status] || pedido.status}
                        </span>
                      </td>
                      <td className="fw-bold">S/ {pedido.price?.toFixed(2)}</td>

                      {/* Botones (con stopPropagation para que no disparen el expandir al hacer click) */}
                      <td className="d-flex gap-2">
                        <button
                          className="btn btn-outline-primary btn-sm "
                          onClick={(e) => {
                            e.stopPropagation();
                            openStatusModal(pedido);
                          }}
                          title="Editar estado"
                        >
                          <i className="bi bi-hourglass"></i> {/* O cualquier ícono que prefieras */}
                        </button>

                        <button className="btn btn-outline-light btn-sm"
                          onClick={(e) => { e.stopPropagation(); handleEdit(pedido.id); }}>
                          <i className="bi bi-pencil-square"></i>
                        </button>
                      </td>
                      <td className="text-center">
                        <button className="btn btn-outline-danger btn-sm"
                          onClick={(e) => { e.stopPropagation(); handleDelete(pedido.id); }}>
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>

                    {/* --- FILA DE DETALLES (Expandible) --- */}
                    {expandedRowId === pedido.id && (
                      <tr style={{ backgroundColor: 'rgba(255, 255, 255, 0.12)' }}>
                        <td colSpan="9" className="p-4">
                          <div className="row g-3 text-white ms-4">
                            <div className="col-md-3">
                              <strong className="d-block text-white fw-bold small mb-1">CÓDIGO DE PAGO:</strong>
                              <span className="font-monospace">{pedido.paymentCode}</span>
                            </div>
                            <div className="col-md-3">
                              <strong className="d-block text-white fw-bold small mb-1">UBICACION:</strong>
                              {pedido.ubication || '-'}
                            </div>
                            <div className="col-md-3">
                              <strong className="d-block text-white fw-bold small mb-1">DIRECCION:</strong>
                              {pedido.direction || '-'}
                            </div>

                            <div className="col-12"><hr className="border-light  my-0" /></div>

                            <div className="col-md-3">
                              <strong className="d-block text-white small fw-bold mb-1">FECHA SOLICITUD:</strong>
                              {formatDate(pedido.requestDate)}
                            </div>
                            <div className="col-md-3">
                              <strong className="d-block text-white small fw-bold mb-1">FECHA PAGO:</strong>
                              {formatDate(pedido.paidDate)}
                            </div>
                            <div className="col-md-3">
                              <strong className="d-block text-white small fw-bold mb-1">FECHA ESTIMADA:</strong>
                              {formatDate(pedido.estimatedDeliveryDate)}
                            </div>
                            <div className="col-md-3">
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

      <div className="modal fade" id="pedidoModal" tabIndex="-1" aria-hidden="true" ref={modalRef}>
        <div className="modal-dialog modal-lg">
          <div className="modal-content bg-dark text-white">
            <form onSubmit={handleSave}>
              <div className="modal-header border-secondary">
                <h5 className="modal-title fw-bold">{modalMode === 'create' ? 'Nuevo Pedido' : 'Editar Pedido'}</h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>

              <div className="modal-body">
                {modalMode === 'edit' && (
                  <div className="mb-3">
                    <label className="form-label text-white-50 fw-bold mb-0">ID DEL PEDIDO: {formData.id || ''}</label>
                  </div>
                )}

                <div className='row'>
                  <div className="col-md-6 mb-3 mt-0">
                    <label className="form-label text-white-50">Plano</label>
                    <select
                      className="form-select bg-dark text-white border-secondary shadow-none"
                      name="idOrder"
                      value={formData.idOrder}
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
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Precio (S/)</label>
                    <input
                      type="number"
                      className="form-control shadow-none"
                      name="price"
                      value={formData.price}
                      onChange={handleFormChange}
                      style={transparentInputStyle}
                      step="0.01"
                      min="0"
                      readOnly // Opcional: hacer solo lectura si no quieres edición manual
                    />
                  </div>
                </div>


                <div className='row'>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Cliente</label>
                    <select
                      className="form-select bg-dark text-white border-secondary shadow-none"
                      name="clientId"
                      value={formData.clientId}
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
                    <input type="text" className="form-control shadow-none" name="ownerName"
                      value={formData.ownerName} onChange={handleFormChange}
                      style={transparentInputStyle} required />
                  </div>
                </div>
                <div>

                </div>
                <div className="mb-3">
                  <label className="form-label text-white-50">direccion</label>
                  <input type="text" className="form-control shadow-none" name="direction"
                    value={formData.direction} onChange={handleFormChange}
                    style={transparentInputStyle} required />
                </div>
                <div className="mb-3">
                  <label className="form-label text-white-50">Ubicacion</label>
                  <input type="text" className="form-control shadow-none" name="ubication"
                    value={formData.ubication} onChange={handleFormChange}
                    style={transparentInputStyle} required />
                </div>
                <div className='row'>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Codigo Pago</label>
                    <input type="text" className="form-control shadow-none" name="paymentCode"
                      value={formData.paymentCode} onChange={handleFormChange}
                      style={transparentInputStyle} required />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Estado</label>
                    <select className="form-select bg-dark text-white border-secondary" name="status"
                      value={formData.status} onChange={handleFormChange} style={transparentInputStyle} required>
                      <option value="-Elige un estado-" className="text-white">-</option>
                      <option value="IN_REVIEW" className="text-white">EN PROGRESO</option>
                      <option value="PAID" className="text-white">PAGADO</option>
                      <option value="COMPLETED" className="text-white">COMPLETO Y ENTREGADO</option>
                      <option value="REFUSED" className="text-white">RECHAZADO</option>
                    </select>
                  </div>
                </div>


              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline-light" data-bs-dismiss="modal">Cerrar</button>
                <button type="submit" className="btn btn-unitec-cta">Guardar Pedido</button>
              </div>
            </form>
          </div>
        </div>
      </div>
      {/* MODAL EDITAR ESTADO (Bootstrap) */}
      <div
        className="modal fade"
        id="modalStatus"
        tabIndex="-1"
        aria-hidden="true"
        ref={modalStatusRef}
      >
        <div className="modal-dialog">
          <div className="modal-content bg-dark text-white">

            <form onSubmit={handleSaveStatus}>
              <div className="modal-header">
                <h5 className="modal-title">Editar Estado del Pedido</h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>

              <div className="modal-body">

                <div className="mb-3">
                  <label className="form-label text-white-50 fw-bold mb-0">ID DEL PEDIDO: {statusForm.id || ''}</label>
                </div>

                <div className="mb-3">
                  <label className="form-label text-white-50">Estado</label>
                  <select
                    className="form-select bg-dark text-white"
                    value={statusForm.status}
                    onChange={(e) =>
                      setStatusForm({ ...statusForm, status: e.target.value })
                    }
                  >
                    <option value="IN_REVIEW">EN PROGRESO</option>
                    <option value="PAID">PAGADO</option>
                    <option value="COMPLETED">COMPLETO Y ENTREGADO</option>
                    <option value="REFUSED">RECHAZADO</option>
                  </select>
                </div>

              </div>

              <div className="modal-footer">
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