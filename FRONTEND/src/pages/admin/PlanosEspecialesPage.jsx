import React, { useState, useEffect, useRef } from 'react';
import imagenCrud from '../../assets/fondoCrud.png'; // 👈 Asegúrate de que esta ruta sea correcta para tu imagen de fondo

// 1. Datos iniciales (Tu lista de planos)
const initialPlanos = [
    { id: 1, nombre: 'Plano de Ubicación', precio: 30.00, tiempo: 1 },
    { id: 2, nombre: 'Plano Perimétrico', precio: 50.00, tiempo: 2 },
    { id: 3, nombre: 'Plano de Lotización', precio: 150.00, tiempo: 5 },
    { id: 4, nombre: 'Plano Topográfico', precio: 250.00, tiempo: 7 },
];

// El formulario vacío por defecto
const emptyForm = { id: null, nombre: '', precio: 0, tiempo: 0 };

export default function PlanosEspecialesPage() {
    const [planos, setPlanos] = useState(initialPlanos);

    // --- Lógica del Modal ---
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
        setFormData((prev) => ({
            ...prev,
            // Convertir precio y tiempo a números
            [name]: (name === 'precio' || name === 'tiempo') ? parseFloat(value) || 0 : value,
        }));
    };

    // --- Funciones del CRUD ---

    const handleCreate = () => {
        setModalMode('create');
        setFormData(emptyForm);
        if (modalInstance) modalInstance.show();
    };

    const handleEdit = (planoId) => {
        const plano = planos.find(p => p.id === planoId);
        if (plano && modalInstance) {
            setModalMode('edit');
            setFormData(plano);
            modalInstance.show();
        }
    };

    const handleDelete = (planoId) => {
        if (window.confirm("¿Estás seguro de que deseas eliminar este tipo de plano?")) {
            setPlanos(planos.filter(p => p.id !== planoId));
        }
    };

    const handleSave = (e) => {
        e.preventDefault();

        if (modalMode === 'create') {
            const newPlano = {
                ...formData,
                id: new Date().getTime(), // ID simple
            };
            setPlanos([...planos, newPlano]);

        } else if (modalMode === 'edit') {
            setPlanos(planos.map(p =>
                p.id === formData.id ? formData : p
            ));
        }

        if (modalInstance) modalInstance.hide();
        setFormData(emptyForm);
    };

    return (
        <>
            <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}> {/* zIndex para que esté sobre el overlay */}

                {/* --- Encabezado --- */}
                <div className="d-flex justify-content-between align-items-center mb-4 text-white"> {/* Texto blanco para el encabezado */}
                    <h1 className="h2 fw-bold ps-3">
                        Gestión de Tipos de Planos
                    </h1>
                    <button
                        className="btn btn-unitec-success me-3" // Tu botón naranja
                        onClick={handleCreate}
                    >
                        Añadir Tipo de Plano
                    </button>
                </div>

                {/* --- Tabla (READ) --- */}
                <div className="card shadow-lg border-0 bg-transparent"
                    style={{ backdropFilter: 'blur(5px)' }}> {/* Card transparente con blur */}
                    <div className="card-body">
                        <table className="table table-hover align-middle fs-5"
                            style={{
                                '--bs-table-bg': 'transparent',       // Fondo de la tabla transparente
                                '--bs-table-hover-bg': 'rgba(255, 255, 255, 0.4)', // Color al pasar el mouse (suave)
                                '--bs-table-border-color': 'rgba(255, 255, 255, 0.54)', // Bordes de las filas semi-transparentes
                                '--bs-table-color': 'white'
                            }}>
                            <thead style={{ backgroundColor: 'rgba(255, 255, 255, 0.5)' }}>
                                <tr>
                                    <th scope="col" className="text-white fw-blol fs-5">Nombre del Plano</th>
                                    <th scope="col" className="text-white">Precio (S/)</th>
                                    <th scope="col" className="text-white">Tiempo (Días)</th>
                                    <th scope="col" className="text-center text-white fw-bold" style={{ width: '60px' }}>Editar</th>
                                    <th scope="col" className="text-center text-white fw-bold" style={{ width: '60px' }}>Eliminar</th>
                                </tr>
                            </thead>
                            <tbody className='fw-light fs-5'>
                                {planos.map((plano) => (
                                    <tr key={plano.id}>
                                        <td className=''>{plano.nombre}</td>
                                        <td>S/ {plano.precio.toFixed(2)}</td>
                                        <td>{plano.tiempo} {plano.tiempo === 1 ? 'día' : 'días'}</td>
                                        <td className="text-center">
                                            <button
                                                className="btn btn-outline-light btn-sm" // Quitamos me-2 para que esté centrado en su columna
                                                onClick={() => handleEdit(plano.id)}
                                                title="Editar Plano" // Añadimos un tooltip por accesibilidad
                                            >
                                                <i className="bi bi-pencil-square"></i> {/* Icono de lápiz/editar */}
                                            </button>
                                        </td>
                                        <td className="text-center">
                                            <button
                                                className="btn btn-outline-danger btn-sm"
                                                onClick={() => handleDelete(plano.id)}
                                                title="Eliminar Plano" // Añadimos un tooltip
                                            >
                                                <i className="bi bi-trash"></i> {/* Icono de papelera/eliminar */}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            {/* --- MODAL OSCURO --- */}
            <div
                className="modal fade"
                id="planoModal"
                tabIndex="-1"
                aria-labelledby="planoModalLabel"
                aria-hidden="true"
                ref={modalRef}
            >
                <div className="modal-dialog">
                    {/* Modal Content - Oscuro para consistencia */}
                    <div className="modal-content bg-dark text-white" style={{ backdropFilter: 'blur(10px)' }}>
                        <form onSubmit={handleSave}>
                            <div className="modal-header border-secondary">
                                <h5 className="modal-title" id="planoModalLabel">
                                    {modalMode === 'create' ? 'Crear Nuevo Tipo de Plano' : 'Editar Tipo de Plano'}
                                </h5>
                                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                            </div>
                            <div className="modal-body">

                                {/* Nombre */}
                                <div className="mb-3">
                                    <label htmlFor="formNombre" className="form-label">Nombre del Plano</label>
                                    <input
                                        type="text"
                                        className="form-control bg-dark text-white border-secondary" // Inputs oscuros
                                        id="formNombre"
                                        name="nombre"
                                        value={formData.nombre}
                                        onChange={handleFormChange}
                                        required
                                    />
                                </div>

                                {/* Precio */}
                                <div className="mb-3">
                                    <label htmlFor="formPrecio" className="form-label">Precio (S/)</label>
                                    <input
                                        type="number"
                                        className="form-control bg-dark text-white border-secondary"
                                        id="formPrecio"
                                        name="precio"
                                        value={formData.precio}
                                        onChange={handleFormChange}
                                        step="0.01"
                                        min="0"
                                        required
                                    />
                                </div>

                                {/* Tiempo */}
                                <div className="mb-3">
                                    <label htmlFor="formTiempo" className="form-label">Tiempo de Entrega (Días)</label>
                                    <input
                                        type="number"
                                        className="form-control bg-dark text-white border-secondary"
                                        id="formTiempo"
                                        name="tiempo"
                                        value={formData.tiempo}
                                        onChange={handleFormChange}
                                        min="1"
                                        required
                                    />
                                    <div className="form-text text-white-50">Estimación en días hábiles.</div>
                                </div>

                            </div>
                            <div className="modal-footer border-secondary">
                                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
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