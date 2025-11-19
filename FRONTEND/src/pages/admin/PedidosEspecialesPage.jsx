import React, { useState, useEffect, useRef } from 'react';

const initialPedidos = [
  { id: 1, nombrePlano: 'Levantamiento Topográfico Fundo ElPinar', descripcion: 'Plano a escala 1/5000', fechaCreacion: '2025-11-10', tiempoEspera: '3 días', estado: 'En Proceso', precio: 850.00 },
  { id: 2, nombrePlano: 'Planos Arquitectónicos Residencia Solar', descripcion: 'Juego de 5 planos', fechaCreacion: '2025-11-12', tiempoEspera: '5 días', estado: 'Pendiente', precio: 1200.00 },
];

const emptyForm = { id: null, nombrePlano: '', descripcion: '', fechaCreacion: '', tiempoEspera: '', estado: 'Pendiente', precio: 0 };

export default function PedidosEspecialesPage() {
  const [pedidos, setPedidos] = useState(initialPedidos);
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
    setFormData((prev) => ({ ...prev, [name]: name === 'precio' ? value : value }));
  };

  const handleCreate = () => {
    setModalMode('create');
    const today = new Date().toISOString().split('T')[0];
    setFormData({ ...emptyForm, fechaCreacion: today });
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
    if (window.confirm("¿Eliminar este pedido?")) {
      setPedidos(pedidos.filter(p => p.id !== pedidoId));
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    const dataToSave = { ...formData, precio: parseFloat(formData.precio) || 0 };
    if (modalMode === 'create') {
      setPedidos([...pedidos, { ...dataToSave, id: new Date().getTime() }]);
    } else if (modalMode === 'edit') {
      setPedidos(pedidos.map(p => p.id === formData.id ? dataToSave : p));
    }
    if (modalInstance) modalInstance.hide();
    setFormData(emptyForm);
  };

  const getEstadoBadge = (estado) => {
    switch (estado) {
      case 'Pendiente': return 'bg-warning text-dark';
      case 'En Proceso': return 'bg-info text-dark';
      case 'Completado': return 'bg-success text-white';
      case 'Cancelado': return 'bg-danger text-white';
      default: return 'bg-light text-dark';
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
                  <th className="text-white fw-bold fs-4">Nombre del Plano</th>
                  <th className="text-white">Fecha</th>
                  <th className="text-white">Tiempo</th>
                  <th className="text-white">Estado</th>
                  <th className="text-white">Precio (S/)</th>
                  <th className="text-center text-white fw-bold" style={{ width: '60px' }}>Editar</th>
                  <th className="text-center text-white fw-bold" style={{ width: '60px' }}>Eliminar</th>
                </tr>
              </thead>
              <tbody className='fw-light fs-5'>
                {pedidos.map((pedido) => (
                  <tr key={pedido.id}>
                    <td>{pedido.nombrePlano}</td>
                    <td>{pedido.fechaCreacion}</td>
                    <td>{pedido.tiempoEspera}</td>
                    <td><span className={`badge ${getEstadoBadge(pedido.estado)}`}>{pedido.estado}</span></td>
                    <td>{pedido.precio.toFixed(2)}</td>
                    <td className="text-center">
                      <button className="btn btn-outline-light btn-sm" onClick={() => handleEdit(pedido.id)}><i className="bi bi-pencil-square"></i></button>
                    </td>
                    <td className="text-center">
                      <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(pedido.id)}><i className="bi bi-trash"></i></button>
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