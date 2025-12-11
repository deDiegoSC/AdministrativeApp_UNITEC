import React, { useState, useEffect, useRef } from 'react';
import { getAllOrders, createOrders, updateOrders, deleteOrders } from '../../services/orderService'
import toast from 'react-hot-toast';
// 1. Datos iniciales (Tu lista de planos)
const emptyForm = {
    id: null,
    name: '',
    price: 0.00,
    duration: 0,
};

export default function PlanosEspecialesPage() {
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
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            const data = await getAllOrders();
            setPlanos(data);
        } catch (error) {
            console.error("Error cargando Planos:", error);
            toast.error("Error al cargar la lista de Planos.");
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
        // Usamos 'productC'
        setFormData({ ...emptyForm, productC: today });
        if (modalInstance) modalInstance.show();
    };

    const handleEdit = (OrdersId) => {
        const plano = planos.find(o => o.id === OrdersId);
        if (plano && modalInstance) {
            setModalMode('edit');
            // Al editar, cargamos todos los datos del producto en el formulario
            setFormData(plano);
            modalInstance.show();
        }
    };

    const handleDelete = (OrdersId) => {
        // Mostramos un toast personalizado
        toast((t) => (
            <div className="d-flex flex-column gap-2">
                <span className="fw-bold text-white">
                    ¿Estás seguro de eliminar este plano?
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
                            executeDelete(OrdersId); // Llama a la función real de borrado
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

    // --- 2. FUNCIÓN QUE EJECUTA EL BORRADO (LÓGICA) ---
    const executeDelete = async (OrdersId) => {
        // Aquí llamamos al servicio 'deleteProduct'
        const deletePromise = deleteOrders(OrdersId);

        toast.promise(deletePromise, {
            loading: 'Eliminando...',
            success: 'Producto eliminado correctamente',
            error: 'Error al eliminar el producto',
        })
            .then(() => {
                loadOrders(); // Recargamos la tabla si tuvo éxito
            })
            .catch((err) => console.error("Error delete:", err));
    };

    const handleSave = (e) => { // Quitamos 'async' aquí porque usaremos promesas
        e.preventDefault();

        const dataToSend = {
            name: formData.name,
            description: formData.description,
            price: parseFloat(formData.price),
            duration: parseInt(formData.duration)
        };

        // 1. Definimos la acción (Promesa) según el modo
        // NO usamos 'await' aquí para que toast pueda rastrear el estado (loading/success)
        const saveAction = modalMode === 'create'
            ? createOrders(dataToSend)
            : updateOrders(formData.id, dataToSend);

        // 2. Pasamos la acción al toast
        toast.promise(saveAction, {
            loading: 'Guardando...',
            success: modalMode === 'create' ? 'Plano creado con éxito!' : 'Plano actualizado!',
            error: 'Error al guardar el plano.',
        })
            .then(() => {
                // 3. Bloque .then(): Se ejecuta SOLO si el backend responde bien (200 OK)
                loadOrders(); // Recargamos la tabla
                if (modalInstance) modalInstance.hide(); // Cerramos modal
                setFormData(emptyForm); // Limpiamos
            })
            .catch((error) => {
                // 4. Bloque .catch(): Solo para loguear en consola, el toast ya mostró el error visualmente
                console.error("Error en la operación:", error);
            });
    };

    const transparentInputStyle = {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        color: 'white'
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
                                    <th className="text-white fw-bold fs-5 ps-4 text-center" style={{ width: '40px' }}>ID</th>
                                    <th scope="col" className="text-white text-center" >Nombre del Plano</th>
                                    <th scope="col" className="text-white text-center">Precio (S/)</th>
                                    <th scope="col" className="text-white text-center ">Tiempo (Días)</th>
                                    <th scope="col" className="text-center text-white fw-bold" style={{ width: '60px' }}>Editar</th>
                                    <th scope="col" className="text-center text-white fw-bold pe-4" style={{ width: '60px' }}>Eliminar</th>
                                </tr>
                            </thead>
                            <tbody className='fw-light fs-6'>
                                {planos.map((plano) => (
                                    <tr key={plano.id}>
                                        <td className="fw-bold ps-4 text-center">{plano.id}</td>
                                        <td className='text-center'>{plano.name}</td>
                                        <td className='text-center'>S/ {plano.price.toFixed(2)}</td>
                                        <td className='text-center'>{plano.duration} {plano.duration === 1 ? 'día' : 'días'}</td>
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
                                        className="form-control bg-dark text-white border-secondary" // Inputs oscuros
                                        id="formNombre"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleFormChange}
                                        required
                                    />
                                </div>

                                {/* Precio */}
                                <div className="mb-3">
                                    <label htmlFor="formPrecio"
                                        className="form-label">Precio (S/)
                                    </label>
                                    <input
                                        type="number"
                                        className="form-control bg-dark text-white border-secondary"
                                        id="formPrecio"
                                        name="price"
                                        value={formData.price}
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
                                        name="duration"
                                        value={formData.duration}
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