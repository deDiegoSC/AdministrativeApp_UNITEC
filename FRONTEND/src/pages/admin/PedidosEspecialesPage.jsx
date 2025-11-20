import React, { useState, useEffect, useRef } from 'react';
import { getAllOrdersRequests, createOrdersRequests, updateOrdersRequests, deleteOrdersRequests } from '../../services/orderRequestsService'
import { getAllUsers } from '../../services/userService'
import { getAllOrders } from '../../services/orderService';
const emptyForm = {
  id: 1,
  idOrder: 1,
  clientId: 1,
  direction: '',
  ownerName: '',
  ubication: '',
  paymentCode: '',
  status: '',
  requestDate: '',
  paidDate: '',
  estimatedDeliveryDate: '',
  completedDate: '',
  price: 0.0,
  duration: 0
}
export default function PedidosEspecialesPage() {
  const [pedidos, setPedidos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [planos, setPlanos] = useState([]);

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
  useEffect(() => {
    loadData();
  }, []);
  const loadData = async () => {
    try {
      // 1. Cargar Pedidos
      const ordersData = await getAllOrdersRequests();
      setPedidos(ordersData);

      // 2. Cargar Clientes (Filtramos solo los que tienen rol CLIENTE si es necesario)
      const usersData = await getAllUsers();
      setClientes(usersData);

      // 3. Cargar Tipos de Planos
      const plansData = await getAllOrders();
      setPlanos(plansData);

    } catch (error) {
      console.error("Error cargando datos:", error);
      toast.error("Error al cargar la información");
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    // Si cambia el PLANO, actualizamos automáticamente el PRECIO sugerido
    if (name === 'planoId') {
      const selectedPlan = planos.find(p => p.id === parseInt(value));
      if (selectedPlan) {
        setFormData(prev => ({
          ...prev,
          planoId: value,
          precio: selectedPlan.precio // Autocompletar precio
        }));
        return;
      }
    }

    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCreate = () => {
    setModalMode('create');
    const today = new Date().toISOString().split('T')[0];
    setFormData({ ...emptyForm, fechaInicio: today, codigoPago: `PAY-${Date.now()}` }); // Generar código pago auto
    if (modalInstance) modalInstance.show();
  };

  const handleEdit = (pedido) => {
    setModalMode('edit');
    setFormData({
      ...pedido,
      // Aseguramos que los IDs sean strings para que los selects los reconozcan
      clienteId: pedido.clienteId || pedido.cliente?.id || '',
      planoId: pedido.planoId || pedido.plano?.id || ''
    });
    if (modalInstance) modalInstance.show();
  };

  const handleDelete = async (id) => {
    if (window.confirm("¿Eliminar este pedido?")) {
      const deleteAction = deleteOrdersRequests(id);
      toast.promise(deleteAction, {
        loading: 'Eliminando...',
        success: 'Pedido eliminado',
        error: 'Error al eliminar'
      }).then(() => loadData());
    }
  };

  const handleSave = (e) => {
    e.preventDefault();

    // Preparar datos para enviar
    const dataToSend = {
      ...formData,
      precio: parseFloat(formData.precio),
      // Si el backend espera objetos completos en vez de IDs, ajústalo aquí:
      // cliente: { id: formData.clienteId },
      // plano: { id: formData.planoId }
    };

    const saveAction = modalMode === 'create'
      ? createOrdersRequests(dataToSend)
      : updateOrdersRequests(formData.id, dataToSend);

    toast.promise(saveAction, {
      loading: 'Guardando...',
      success: 'Pedido guardado!',
      error: 'Error al guardar'
    }).then(() => {
      loadData();
      if (modalInstance) modalInstance.hide();
      setFormData(emptyForm);
    });
  };
  const getClientName = (id) => {
    const client = clientes.find(c => c.id === id);
    return client ? client.name : 'Cliente no encontrado';
  };

  const getPlanName = (id) => {
    const plan = planos.find(p => p.id === id);
    return plan ? plan.nombre : 'Plano no encontrado';
  };
  const getEstadoBadge = (estado) => {
    switch(estado) {
      case 'PENDIENTE': return 'bg-warning text-dark';
      case 'EN_PROCESO': return 'bg-info text-dark';
      case 'FINALIZADO': return 'bg-success text-white';
      case 'CANCELADO': return 'bg-danger text-white';
      default: return 'bg-secondary';
    }
  };

  const transparentInputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white'
  };

  return (
    <>
      <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}>
        <div className="d-flex justify-content-between align-items-center mb-4 text-white">
          <h1 className="h2 fw-bold ps-3">Gestión de Pedidos Especiales</h1>
          <button className="btn btn-unitec-success me-3" onClick={handleCreate}>Nuevo Pedido Especial</button>
        </div>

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
                  <th className="text-white fw-bold">ID</th>
                  <th className="text-white fw-bold">Cliente</th>
                  <th className="text-white fw-bold">Plano</th>
                  <th className="text-white">Dirección</th>
                  <th className="text-white">Pago</th>
                  <th className="text-white">Estado</th>
                  <th className="text-white">Inicio</th>
                  <th className="text-white">Fin</th>
                  <th className="text-white">Precio (S/)</th>
                  <th className="text-center text-white fw-bold" style={{ width: '60px' }}>Editar</th>
                  <th className="text-center text-white fw-bold" style={{ width: '60px' }}>Eliminar</th>
                </tr>
              </thead>
              <tbody className='fw-light fs-5'>
                {pedidos.map((pedido) => (
                  <tr key={pedido.id}>
                    <td className="fw-bold">{pedido.id}</td>
                    {/* Si el backend devuelve el objeto completo, usa pedido.cliente.name */}
                    {/* Si devuelve solo ID, usamos la función auxiliar */}
                    <td>{pedido.clientName || getClientName(pedido.clientId)}</td>
                    <td>{pedido.orderName || getPlanName(pedido.idOrder)}</td>
                    
                    <td title={pedido.ubication} className="text-truncate" style={{maxWidth: '150px'}}>
                      {pedido.direction}
                    </td>
                    <td><small className="font-monospace">{pedido.codigoPago}</small></td>
                    <td><span className={`badge ${getEstadoBadge(pedido.estado)}`}>{pedido.estado}</span></td>
                    <td>{pedido.fechaInicio}</td>
                    <td>{pedido.fechaFin || '-'}</td>
                    <td className="fw-bold">S/ {pedido.precio?.toFixed(2)}</td>
                    
                    <td className="text-center">
                      <button className="btn btn-outline-light btn-sm me-1" onClick={() => handleEdit(pedido)}>
                        <i className="bi bi-pencil-square"></i>
                      </button>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(pedido.id)}>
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

      <div className="modal fade" id="pedidoModal" tabIndex="-1" aria-hidden="true" ref={modalRef}>
        <div className="modal-dialog modal-lg">
          <div className="modal-content bg-dark text-white">
            <form onSubmit={handleSave}>
              <div className="modal-header border-secondary">
                <h5 className="modal-title fw-bold">{modalMode === 'create' ? 'Nuevo Pedido' : 'Editar Pedido'}</h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Cliente</label>
                    <select 
                      className="form-select shadow-none" 
                      name="clienteId" 
                      value={formData.clienteId} 
                      onChange={handleFormChange} 
                      style={transparentInputStyle} 
                      required
                    >
                      <option value="" className="text-dark">Seleccione Cliente...</option>
                      {clientes.map(c => (
                        <option key={c.id} value={c.id} className="text-dark">
                          {c.name} (DNI: {c.dni})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Tipo de Plano</label>
                    <select 
                      className="form-select shadow-none" 
                      name="planoId" 
                      value={formData.idOrder} 
                      onChange={handleFormChange} 
                      style={transparentInputStyle} 
                      required
                    >
                      <option value="" className="text-dark">Seleccione Plano...</option>
                      {planos.map(p => (
                        <option key={p.id} value={p.id} className="text-dark">
                          {p.nombre} - S/ {p.precio}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Dirección</label>
                    <input type="text" className="form-control shadow-none" name="direccion" value={formData.direccion} onChange={handleFormChange} style={transparentInputStyle} required />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Ubicación (Coordenadas/Link)</label>
                    <input type="text" className="form-control shadow-none" name="ubicacion" value={formData.ubicacion} onChange={handleFormChange} style={transparentInputStyle} />
                  </div>
                </div>

                <hr className="border-secondary" />

                {/* Fila 3: Fechas y Precio */}
                <div className="row">
                  <div className="col-md-4 mb-3">
                    <label className="form-label text-white-50">Fecha Inicio</label>
                    <input type="date" className="form-control shadow-none" name="fechaInicio" value={formData.fechaInicio} onChange={handleFormChange} style={transparentInputStyle} required />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label text-white-50">Fecha Fin (Entrega)</label>
                    <input type="date" className="form-control shadow-none" name="fechaFin" value={formData.fechaFin} onChange={handleFormChange} style={transparentInputStyle} />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label text-white-50">Precio (S/)</label>
                    <input type="number" className="form-control shadow-none" name="precio" value={formData.precio} onChange={handleFormChange} style={transparentInputStyle} step="0.01" required />
                  </div>
                </div>
                      <div></div>
                {/* Fila 4: Estado y Código */}
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Estado</label>
                    <select className="form-select shadow-none" name="estado" value={formData.estado} onChange={handleFormChange} style={transparentInputStyle}>
                      <option value="PENDIENTE" className="text-dark">Pendiente</option>
                      <option value="EN_PROCESO" className="text-dark">En Proceso</option>
                      <option value="FINALIZADO" className="text-dark">Finalizado</option>
                      <option value="CANCELADO" className="text-dark">Cancelado</option>
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Código de Pago</label>
                    <input type="text" className="form-control shadow-none" name="codigoPago" value={formData.codigoPago} onChange={handleFormChange} style={transparentInputStyle} />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label text-white-50">Nombre del Plano</label>
                  <input type="text" className="form-control bg-dark text-white border-secondary" name="nombrePlano" value={formData.nombrePlano} onChange={handleFormChange} style={transparentInputStyle} required />
                </div>
                <div className="mb-3">
                  <label className="form-label text-white-50">Descripción</label>
                  <textarea className="form-control bg-dark text-white border-secondary" name="descripcion" rows="3" value={formData.descripcion} onChange={handleFormChange} style={transparentInputStyle}></textarea>
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Fecha Creación</label>
                    <input type="date" className="form-control bg-dark text-white border-secondary" name="fechaCreacion" value={formData.fechaCreacion} onChange={handleFormChange} style={transparentInputStyle} readOnly={modalMode === 'create'} />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Tiempo Espera</label>
                    <input type="text" className="form-control bg-dark text-white border-secondary" name="tiempoEspera" value={formData.tiempoEspera} onChange={handleFormChange} style={transparentInputStyle} />
                  </div>
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Estado</label>
                    <select className="form-select bg-dark text-white border-secondary" name="estado" value={formData.estado} onChange={handleFormChange} style={transparentInputStyle}>
                      <option value="Pendiente" className="text-dark">Pendiente</option>
                      <option value="En Proceso" className="text-dark">En Proceso</option>
                      <option value="Completado" className="text-dark">Completado</option>
                      <option value="Cancelado" className="text-dark">Cancelado</option>
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Precio (S/)</label>
                    <input type="number" className="form-control bg-dark text-white border-secondary" name="precio" value={formData.precio} onChange={handleFormChange} style={transparentInputStyle} step="0.01" min="0" required />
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
    </>
  );
}