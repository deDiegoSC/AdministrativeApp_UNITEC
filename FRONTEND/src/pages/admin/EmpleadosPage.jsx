import React, { useState, useEffect, useRef } from 'react';

const initialEmpleados = [
  { id: 1, nombre: 'Admin General', email: 'admin@unitec.com', rol: 'Administrador' },
  { id: 2, nombre: 'Juan Pérez', email: 'juan.perez@unitec.com', rol: 'Empleado' },
];

const emptyForm = { id: null, nombre: '', email: '', rol: 'Empleado', password: '' };

export default function EmpleadosPage() {
  const [empleados, setEmpleados] = useState(initialEmpleados);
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
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = () => {
    setModalMode('create');
    setFormData(emptyForm);
    if (modalInstance) modalInstance.show();
  };

  const handleEdit = (empleadoId) => {
    const empleado = empleados.find(e => e.id === empleadoId);
    if (empleado && modalInstance) {
      setModalMode('edit');
      setFormData({ ...empleado, password: '' });
      modalInstance.show();
    }
  };

  const handleDelete = (empleadoId) => {
    if (empleadoId === 1) { alert("No se puede eliminar al Admin."); return; }
    if (window.confirm("¿Eliminar empleado?")) {
      setEmpleados(empleados.filter(e => e.id !== empleadoId));
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (modalMode === 'create') {
      const newEmpleado = { ...formData, id: new Date().getTime() };
      setEmpleados([...empleados, newEmpleado]);
    } else if (modalMode === 'edit') {
      setEmpleados(empleados.map(e => e.id === formData.id ? { ...e, ...formData } : e));
    }
    if (modalInstance) modalInstance.hide();
    setFormData(emptyForm);
  };

  const getRolBadge = (rol) => rol === 'Administrador' ? 'bg-unitec-primary text-white' : 'bg-secondary text-white';

  const transparentInputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white'
  };

  return (
    <>
      <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}>
        <div className="d-flex justify-content-between align-items-center mb-4 text-white">
          <h1 className="h2 fw-bold ps-3">Gestión de Empleados</h1>
          <button className="btn btn-unitec-success me-3" onClick={handleCreate}>
            Añadir Empleado
          </button>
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
                  <th className="text-white fw-bold fs-4">Nombre</th>
                  <th className="text-white">Email</th>
                  <th className="text-white">Rol</th>
                  <th className="text-center text-white fw-bold" style={{ width: '60px' }}>Editar</th>
                  <th className="text-center text-white fw-bold" style={{ width: '60px' }}>Eliminar</th>
                </tr>
              </thead>
              <tbody className='fw-light fs-5'>
                {empleados.map((empleado) => (
                  <tr key={empleado.id}>
                    <td>{empleado.nombre}</td>
                    <td>{empleado.email}</td>
                    <td><span className={`badge ${getRolBadge(empleado.rol)}`}>{empleado.rol}</span></td>
                    <td className="text-center">
                      <button className="btn btn-outline-light btn-sm" onClick={() => handleEdit(empleado.id)} disabled={empleado.id === 1}>
                        <i className="bi bi-pencil-square"></i>
                      </button>
                    </td>
                    <td className="text-center">
                      <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(empleado.id)} disabled={empleado.id === 1}>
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
      <div className="modal fade" id="empleadoModal" tabIndex="-1" aria-hidden="true" ref={modalRef}>
        <div className="modal-dialog">
          <div className="modal-content bg-dark text-white">
            <form onSubmit={handleSave}>
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {modalMode === 'create' ? 'Añadir Empleado' : 'Editar Empleado'}
                </h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label text-white-50">Nombre Completo</label>
                  <input type="text" className="form-control shadow-none" name="nombre" value={formData.nombre} onChange={handleFormChange} style={transparentInputStyle} required />
                </div>
                <div className="mb-3">
                  <label className="form-label text-white-50">Email</label>
                  <input type="email" className="form-control shadow-none" name="email" value={formData.email} onChange={handleFormChange} style={transparentInputStyle} required />
                </div>
                <div className="mb-3">
                  <label className="form-label text-white-50">Rol</label>
                  <select className="form-select shadow-none" name="rol" value={formData.rol} onChange={handleFormChange} style={transparentInputStyle}>
                    <option value="Empleado" className="text-dark">Empleado</option>
                    <option value="Administrador" className="text-dark">Administrador</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label text-white-50">{modalMode === 'create' ? 'Contraseña' : 'Nueva Contraseña (opcional)'}</label>
                  <input type="password" className="form-control shadow-none" name="password" value={formData.password} onChange={handleFormChange} style={transparentInputStyle} placeholder={modalMode === 'edit' ? 'Dejar en blanco para no cambiar' : ''} required={modalMode === 'create'} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline-light" data-bs-dismiss="modal">Cerrar</button>
                <button type="submit" className="btn btn-unitec-cta">Guardar Empleado</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}