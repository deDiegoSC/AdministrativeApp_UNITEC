import React, { useState, useEffect, useRef } from 'react';
import { getAllOrders, createOrders, updateOrders, deleteOrders } from '../../services/orderService';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';

const emptyForm = {
  id: null,
  name: '',
  price: 0.0,
  duration: 0,
};

export default function PlanosEspecialesPage() {
  const [planos, setPlanos] = useState([]);
  const modalRef = useRef(null);
  const [modalInstance, setModalInstance] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [modalMode, setModalMode] = useState('create');
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (window.bootstrap && modalRef.current) {
      const modal = new window.bootstrap.Modal(modalRef.current);
      setModalInstance(modal);
    }
  }, []);

  // Llegada desde "Pedidos especiales" (botón +): abre directo el modal de crear plano
  useEffect(() => {
    if (modalInstance && searchParams.get('nuevo') === '1') {
      handleCreate();
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalInstance]);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const data = await getAllOrders();
      setPlanos(data);
    } catch (error) {
      console.error('Error cargando Planos:', error);
      toast.error('Error al cargar la lista de Planos.');
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreate = () => {
    setModalMode('create');
    const today = new Date().toISOString().split('T')[0];
    setFormData({ ...emptyForm, productC: today });
    if (modalInstance) modalInstance.show();
  };

  const handleEdit = (OrdersId) => {
    const plano = planos.find((o) => o.id === OrdersId);
    if (plano && modalInstance) {
      setModalMode('edit');
      setFormData(plano);
      modalInstance.show();
    }
  };

  const handleDelete = (OrdersId) => {
    toast(
      (t) => (
        <div className="d-flex flex-column gap-2">
          <span className="fw-bold text-white">¿Estás seguro de eliminar este plano?</span>
          <div className="d-flex justify-content-end gap-2">
            <button className="btn btn-sm btn-secondary" onClick={() => toast.dismiss(t.id)}>
              Cancelar
            </button>
            <button
              className="btn btn-sm btn-danger"
              onClick={() => {
                toast.dismiss(t.id);
                executeDelete(OrdersId);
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

  const executeDelete = async (OrdersId) => {
    const deletePromise = deleteOrders(OrdersId);

    toast
      .promise(deletePromise, {
        loading: 'Eliminando...',
        success: 'Plano eliminado correctamente',
        error: 'Error al eliminar el plano',
      })
      .then(() => {
        loadOrders();
      })
      .catch((err) => console.error('Error delete:', err));
  };

  const handleSave = (e) => {
    e.preventDefault();

    const dataToSend = {
      name: formData.name,
      description: formData.description,
      price: parseFloat(formData.price),
      duration: parseInt(formData.duration),
    };

    const saveAction =
      modalMode === 'create'
        ? createOrders(dataToSend)
        : updateOrders(formData.id, dataToSend);

    toast
      .promise(saveAction, {
        loading: 'Guardando...',
        success: modalMode === 'create' ? '¡Plano creado con éxito!' : '¡Plano actualizado!',
        error: 'Error al guardar el plano.',
      })
      .then(() => {
        loadOrders();
        if (modalInstance) modalInstance.hide();
        setFormData(emptyForm);
      })
      .catch((error) => {
        console.error('Error en la operación:', error);
      });
  };

  const transparentInputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white',
  };

  return (
    <>
      <div className="container-fluid position-relative py-4 py-md-5 px-3 px-md-4" style={{ zIndex: 1 }}>
        {/* --- Encabezado --- */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 text-white">
          <h1 className="h2 fw-bold ps-2 mb-0">Gestión de Tipos de Planos</h1>
          <button className="btn btn-unitec-success" onClick={handleCreate}>
            <i className="bi bi-plus-lg me-2"></i>Añadir Tipo de Plano
          </button>
        </div>

        {/* --- Tabla Responsive --- */}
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
                  <tr>
                    <th className="text-white fw-bold ps-4 text-center" style={{ width: '40px' }}>ID</th>
                    <th scope="col" className="text-white text-center">Nombre del Plano</th>
                    <th scope="col" className="text-white text-center">Precio (S/)</th>
                    <th scope="col" className="text-white text-center">Tiempo (Días)</th>
                    <th scope="col" className="text-center text-white fw-bold" style={{ width: '60px' }}>Editar</th>
                    <th scope="col" className="text-center text-white fw-bold pe-4" style={{ width: '60px' }}>Eliminar</th>
                  </tr>
                </thead>
                <tbody className="fw-light">
                  {planos.map((plano) => (
                    <tr key={plano.id}>
                      <td className="fw-bold ps-4 text-center">{plano.id}</td>
                      <td className="text-center">{plano.name}</td>
                      <td className="text-center">S/ {plano.price.toFixed(2)}</td>
                      <td className="text-center">
                        {plano.duration} {plano.duration === 1 ? 'día' : 'días'}
                      </td>
                      <td className="text-center">
                        <button
                          className="btn btn-outline-light btn-sm"
                          onClick={() => handleEdit(plano.id)}
                          title="Editar Plano"
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>
                      </td>
                      <td className="text-center">
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDelete(plano.id)}
                          title="Eliminar Plano"
                        >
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
      </div>

      <div
        className="modal fade"
        id="planoModal"
        tabIndex="-1"
        aria-labelledby="planoModalLabel"
        aria-hidden="true"
        ref={modalRef}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content bg-dark text-white" style={{ backdropFilter: 'blur(10px)' }}>
            <form onSubmit={handleSave}>
              <div className="modal-header border-secondary">
                <h5 className="modal-title" id="planoModalLabel">
                  {modalMode === 'create' ? 'Crear Nuevo Tipo de Plano' : 'Editar Tipo de Plano'}
                </h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div className="modal-body">
                {modalMode === 'edit' && (
                  <div className="mb-3">
                    <label className="form-label text-white-50">ID</label>
                    <input
                      type="text"
                      className="form-control shadow-none"
                      value={formData.id || ''}
                      readOnly
                      disabled
                      style={{ ...transparentInputStyle, opacity: 0.6, cursor: 'not-allowed' }}
                    />
                  </div>
                )}

                <div className="mb-3">
                  <label htmlFor="formNombre" className="form-label">Nombre del Plano</label>
                  <input
                    type="text"
                    className="form-control bg-dark text-white border-secondary"
                    id="formNombre"
                    name="name"
                    value={formData.name || ''}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="formPrecio" className="form-label">Precio (S/)</label>
                  <input
                    type="number"
                    className="form-control bg-dark text-white border-secondary"
                    id="formPrecio"
                    name="price"
                    value={formData.price || 0}
                    onChange={handleFormChange}
                    step="0.01"
                    min="0"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="formTiempo" className="form-label">Tiempo de Entrega (Días)</label>
                  <input
                    type="number"
                    className="form-control bg-dark text-white border-secondary"
                    id="formTiempo"
                    name="duration"
                    value={formData.duration || 0}
                    onChange={handleFormChange}
                    min="1"
                    required
                  />
                  <div className="form-text text-white-50">Estimación en días hábiles.</div>
                </div>
              </div>
              <div className="modal-footer border-secondary">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">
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
