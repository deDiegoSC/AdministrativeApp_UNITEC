import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { getAllUsers, createUser, updateUser, deleteUser } from '../../services/userService';


const emptyForm = {
  id: null,
  name: '',
  ruc: '',
  phone: '',
  email: '',
  role: 'CLIENT' // Rol fijo para clientes
};

export default function ClientesPage() {
  const [clientes, setClientes] = useState([]);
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
    loadClientes();
  }, []);

  const loadClientes = async () => {
    try {
      const data = await getAllUsers();

      // 👇 FILTRO DE SEGURIDAD:
      // Si tu API devuelve empleados y clientes juntos, esto asegura que solo veamos clientes.
      // Si tu API ya devuelve solo clientes, esto no afecta.
      const soloClientes = data.filter(user => user.role === 'CLIENT');

      setClientes(soloClientes);
    } catch (error) {
      console.error("Error cargando clientes:", error);
      toast.error("Error al conectar con el servidor");
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // --- 4. Funciones del CRUD (Adaptadas) ---

  const handleCreate = () => {
    setModalMode('create');
    setFormData(emptyForm);
    if (modalInstance) modalInstance.show();
  };

  const handleEdit = (clienteId) => {
    const cliente = clientes.find(c => c.id === clienteId);
    if (cliente && modalInstance) {
      setModalMode('edit');
      setFormData(cliente);
      modalInstance.show();
    }
  };

  const handleDelete = async (clienteId) => {
    if (window.confirm("¿Estás seguro de eliminar este cliente?")) {
      const deleteAction = deleteUser(clienteId);
      
      toast.promise(deleteAction, {
        loading: 'Eliminando...',
        success: 'Cliente eliminado',
        error: 'Error al eliminar'
      }).then(() => {
        loadClientes();
      }).catch(err => console.error(err));
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    
    // Aseguramos que se envíe como CLIENT
    const dataToSend = { ...formData, role: 'CLIENT' };

    const saveAction = modalMode === 'create'
      ? createUser(dataToSend)
      : updateUser(formData.id, dataToSend);

    toast.promise(saveAction, {
      loading: 'Guardando...',
      success: modalMode === 'create' ? 'Cliente creado!' : 'Cliente actualizado!',
      error: 'Error al guardar.',
    })
    .then(() => {
      loadClientes();
      if (modalInstance) modalInstance.hide();
      setFormData(emptyForm);
    })
    .catch((err) => console.error(err));
  };
  const transparentInputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)', 
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white'
  };

  return (
    <>
      <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}>

        {/* --- Encabezado --- */}
        <div className="d-flex justify-content-between align-items-center mb-4 text-white">
          <h1 className="h2 fw-bold ps-3">
            Gestión de Clientes
          </h1>
          <button
            className="btn btn-unitec-success me-3" // Botón verde
            onClick={handleCreate}
          >
            Añadir Cliente
          </button>
        </div>

        {/* --- Tabla (READ) --- */}
        <div className="card shadow-lg border-0 bg-transparent" style={{ backdropFilter: 'blur(5px)' }}>
          <div className="card-body">
            <table
              className="table table-hover align-middle fs-5"
              style={{
                '--bs-table-bg': 'transparent',
                '--bs-table-hover-bg': 'rgba(255, 255, 255, 0.4)',
                '--bs-table-border-color': 'rgba(255, 255, 255, 0.54)',
                '--bs-table-color': 'white'
              }}
            >
              <thead style={{ backgroundColor: 'rgba(255, 255, 255, 0.5)' }}>
                <tr>
                  <th scope="col" className="text-white fw-blol fs-4">Nombre</th>
                  <th scope="col" className="text-white">DNI / RUC</th>
                  <th scope="col" className="text-white">Teléfono</th>
                  <th scope="col" className="text-white">Email</th>
                  <th scope="col" className="text-center text-white fw-bold" style={{ width: '60px' }}>Editar</th>
                  <th scope="col" className="text-center text-white fw-bold" style={{ width: '60px' }}>Eliminar</th>
                </tr>
              </thead>
              <tbody className='fw-light fs-5'>
                {clientes.length > 0 ? (
                  clientes.map((cliente) => (
                    <tr key={cliente.id}>
                      <td>{cliente.name}</td>
                      <td>{cliente.ruc}</td>
                      <td>{cliente.phone}</td>
                      <td>{cliente.email}</td>
                      <td className="text-center">
                        <button className="btn btn-outline-light btn-sm" 
                        onClick={() => handleEdit(cliente.id)}>
                          <i className="bi bi-pencil-square"></i>
                        </button>
                      </td>
                      <td className="text-center">
                        <button className="btn btn-outline-danger btn-sm" 
                        onClick={() => handleDelete(cliente.id)}>
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-4">No se encontraron clientes.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* --- MODAL OSCURO (Glassmorphism) --- */}
      {/* Usamos la clase 'modal-glass' que definiste en index.css */}
      <div
        className="modal fade"
        id="clienteModal"
        tabIndex="-1"
        aria-labelledby="clienteModalLabel"
        aria-hidden="true"
        ref={modalRef}
      >
        <div className="modal-dialog">
          <div className="modal-content bg-dark text-white">
            <form onSubmit={handleSave}>
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {modalMode === 'create' ? 'Añadir Cliente' : 'Editar Cliente'}
                </h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body">
                
                <div className="mb-3">
                  <label className="form-label text-white-50">Nombre / Razón Social</label>
                  <input type="text" className="form-control shadow-none" name="name" value={formData.name} onChange={handleFormChange} style={transparentInputStyle} required />
                </div>
                
                <div className="mb-3">
                  <label className="form-label text-white-50">DNI / RUC</label>
                  <input type="text" className="form-control shadow-none" name="ruc" value={formData.ruc} onChange={handleFormChange} style={transparentInputStyle} />
                </div>
                
                <div className="mb-3">
                  <label className="form-label text-white-50">Teléfono</label>
                  <input type="text" className="form-control shadow-none" name="phone" value={formData.phone} onChange={handleFormChange} style={transparentInputStyle} />
                </div>
                
                <div className="mb-3">
                  <label className="form-label text-white-50">Email</label>
                  <input type="email" className="form-control shadow-none" name="email" value={formData.email} onChange={handleFormChange} style={transparentInputStyle} />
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