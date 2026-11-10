import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { getAllEmployee, createUser, updateUser, deleteUser } from '../../services/userService';

const emptyForm = {
  id: null,
  name: '',
  dni: '',
  email: '',
  phone: '',
  password: '',
  role: 'ADMIN',
  dateC: '',
};

export default function EmpleadosPage() {
  const [empleados, setEmpleados] = useState([]);
  const modalRef = useRef(null);
  const [modalInstance, setModalInstance] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [modalMode, setModalMode] = useState('create');

  useEffect(() => {
    if (window.bootstrap && modalRef.current) {
      const modal = new window.bootstrap.Modal(modalRef.current);
      setModalInstance(modal);
    }
  }, []);

  useEffect(() => {
    loadEmpleados();
  }, []);

  const loadEmpleados = async () => {
    try {
      const data = await getAllEmployee();
      setEmpleados(data);
    } catch (error) {
      console.error('Error cargando los empleados:', error);
      toast.error('Error al cargar la lista de empleados.');
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = () => {
    setModalMode('create');
    const today = new Date().toISOString().split('T')[0];
    setFormData({ ...emptyForm, dateC: today });
    if (modalInstance) modalInstance.show();
  };

  const handleEdit = (empleadoId) => {
    const empleado = empleados.find((e) => e.id === empleadoId);
    if (empleado && modalInstance) {
      setModalMode('edit');
      setFormData({ ...empleado, password: '' });
      modalInstance.show();
    }
  };

  const handleDelete = (empleadoId) => {
    toast(
      (t) => (
        <div className="d-flex flex-column gap-2">
          <span className="fw-bold text-white">¿Estás seguro de eliminar este empleado?</span>
          <div className="d-flex justify-content-end gap-2">
            <button className="btn btn-sm btn-secondary" onClick={() => toast.dismiss(t.id)}>
              Cancelar
            </button>
            <button
              className="btn btn-sm btn-danger"
              onClick={() => {
                toast.dismiss(t.id);
                executeDelete(empleadoId);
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

  const executeDelete = async (empleadoId) => {
    const deletePromise = deleteUser(empleadoId);

    toast
      .promise(deletePromise, {
        loading: 'Eliminando...',
        success: 'Empleado eliminado correctamente',
        error: 'Error al eliminar el empleado',
      })
      .then(() => {
        loadEmpleados();
      })
      .catch((err) => console.error('Error delete:', err));
  };

  const handleSave = (e) => {
    e.preventDefault();

    const dataToSend = {
      name: formData.name,
      dni: formData.dni,
      email: formData.email,
      phone: formData.phone,
      role: formData.role && formData.role !== '-' ? formData.role : 'ADMIN',
      dateC: formData.dateC,
    };

    if (formData.password) {
      dataToSend.password = formData.password;
    }

    const saveAction =
      modalMode === 'create'
        ? createUser(dataToSend)
        : updateUser(formData.id, dataToSend);

    toast
      .promise(saveAction, {
        loading: 'Guardando...',
        success: modalMode === 'create' ? '¡Empleado creado!' : '¡Empleado actualizado!',
        error: 'Error al guardar.',
      })
      .then(() => {
        loadEmpleados();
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

  const getRolBadge = (role) => {
    switch (role) {
      case 'BOSS':
        return 'bg-danger text-white';
      case 'ADMIN':
        return 'bg-success text-white';
      default:
        return 'bg-light text-dark';
    }
  };

  return (
    <>
      <div className="container-fluid position-relative py-4 py-md-5 px-3 px-md-4" style={{ zIndex: 1 }}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 text-white">
          <h1 className="h2 fw-bold ps-2 mb-0">Gestión de Empleados</h1>
          <button className="btn btn-unitec-success" onClick={handleCreate}>
            <i className="bi bi-plus-lg me-2"></i>Añadir Empleado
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
                  <tr>
                    <th className="text-white fw-bold ps-3" style={{ width: '50px' }}>ID</th>
                    <th className="text-white">Nombre</th>
                    <th className="text-white">DNI/RUC</th>
                    <th className="text-white">Email</th>
                    <th className="text-white">Celular</th>
                    <th className="text-white">ROL</th>
                    <th className="text-white text-center">Fecha de Creación</th>
                    <th className="text-center text-white fw-bold" style={{ width: '60px' }}>Editar</th>
                    <th className="text-center text-white fw-bold pe-3" style={{ width: '60px' }}>Eliminar</th>
                  </tr>
                </thead>
                <tbody className="fw-light">
                  {empleados.map((empleado) => (
                    <tr key={empleado.id}>
                      <td className="fw-bold text-center">{empleado.id}</td>
                      <td>{empleado.name}</td>
                      <td>{empleado.dni}</td>
                      <td>{empleado.email}</td>
                      <td>{empleado.phone}</td>
                      <td>
                        <span className={`badge ${getRolBadge(empleado.role)}`}>{empleado.role}</span>
                      </td>
                      <td className="text-center">{empleado.dateC}</td>
                      <td className="text-center">
                        <button
                          className="btn btn-outline-light btn-sm"
                          onClick={() => handleEdit(empleado.id)}
                          disabled={empleado.id === 1}
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>
                      </td>
                      <td className="text-center">
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDelete(empleado.id)}
                          disabled={empleado.id === 1}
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

      <div className="modal fade" id="empleadoModal" tabIndex="-1" aria-hidden="true" ref={modalRef}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content bg-dark text-white">
            <form onSubmit={handleSave}>
              <div className="modal-header border-secondary">
                <h5 className="modal-title fw-bold">
                  {modalMode === 'create' ? 'Añadir Empleado' : 'Editar Empleado'}
                </h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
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
                  <label className="form-label text-white-50">Nombre</label>
                  <input
                    type="text"
                    className="form-control shadow-none"
                    name="name"
                    value={formData.name || ''}
                    onChange={handleFormChange}
                    style={transparentInputStyle}
                    required
                  />
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">DNI / RUC</label>
                    <input
                      type="text"
                      className="form-control shadow-none"
                      name="dni"
                      value={formData.dni || ''}
                      onChange={handleFormChange}
                      style={transparentInputStyle}
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">ROL</label>
                    <select
                      className="form-select bg-dark text-white border-secondary"
                      name="role"
                      value={formData.role || 'ADMIN'}
                      onChange={handleFormChange}
                      style={transparentInputStyle}
                      required
                    >
                      <option value="ADMIN" className="text-white">ADMIN</option>
                      <option value="BOSS" className="text-white">BOSS</option>
                    </select>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label text-white-50">Email</label>
                  <input
                    type="email"
                    className="form-control shadow-none"
                    name="email"
                    value={formData.email || ''}
                    onChange={handleFormChange}
                    style={transparentInputStyle}
                    required
                  />
                </div>

                {modalMode === 'create' && (
                  <div className="mb-3">
                    <label className="form-label text-white-50">Contraseña</label>
                    <input
                      type="password"
                      className="form-control shadow-none"
                      name="password"
                      value={formData.password || ''}
                      onChange={handleFormChange}
                      style={transparentInputStyle}
                      required
                    />
                  </div>
                )}

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Fecha</label>
                    <input
                      type="date"
                      className="form-control shadow-none"
                      name="dateC"
                      value={formData.dateC || ''}
                      onChange={handleFormChange}
                      style={transparentInputStyle}
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Celular</label>
                    <input
                      type="text"
                      className="form-control shadow-none"
                      name="phone"
                      value={formData.phone || ''}
                      onChange={handleFormChange}
                      style={transparentInputStyle}
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer border-secondary">
                <button type="button" className="btn btn-outline-light" data-bs-dismiss="modal">
                  Cerrar
                </button>
                <button type="submit" className="btn btn-unitec-cta">
                  Guardar Empleado
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
