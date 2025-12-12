import React, { useState, useEffect, useRef } from 'react';
import toast, { Toaster } from 'react-hot-toast';

// -------------------------------------------------------------------------
// ⚠️ PASO 1: DESCOMENTA TUS IMPORTACIONES REALES Y BORRA LAS VARIABLES DUMMY
// -------------------------------------------------------------------------

import { getUserEmail, updateUserPatch } from '../../services/userService';
import { getCitaUser, payCita } from '../../services/citasService';
import { getUserOrdersRequests } from '../../services/orderRequestsService';
import imagenFondo from '../../assets/fondoUser.png';



export default function ProfilePage() {
    const [user, setUser] = useState({
        id: null,
        name: '',
        dni: '',
        email: '',
        phone: '',
        password: ''
    });

    // Paginación citas
    const [citaPage, setCitaPage] = useState(1);
    const citasPerPage = 3;

    // Paginación pedidos
    const [pedidoPage, setPedidoPage] = useState(1);
    const pedidosPerPage = 3;

    const [citas, setCitas] = useState([]);
    const [pedidos, setPedidos] = useState([]);
    const [loading, setLoading] = useState(true);

    // --- Citas paginadas ---
    const totalCitaPages = Math.ceil(citas.length / citasPerPage);
    const citaStart = (citaPage - 1) * citasPerPage;
    const visibleCitas = citas.slice(citaStart, citaStart + citasPerPage);

    // --- Pedidos paginados ---
    const totalPedidoPages = Math.ceil(pedidos.length / pedidosPerPage);
    const pedidoStart = (pedidoPage - 1) * pedidosPerPage;
    const visiblePedidos = pedidos.slice(pedidoStart, pedidoStart + pedidosPerPage);

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: ""
    });

    // --- ESTADOS PARA MODAL DE PAGO Y DETALLES ---
    const paymentCodeModalRef = useRef(null);
    const [paymentCodeModalInstance, setPaymentCodeModalInstance] = useState(null);
    const [paymentCodeData, setPaymentCodeData] = useState({ paymentCode: '' });
    const [selectedCitaId, setSelectedCitaId] = useState(null);

    const [openDetalleCitaId, setOpenDetalleCitaId] = useState(null);

    const toggleDetalleCita = (id) => {
        setOpenDetalleCitaId(prev => (prev === id ? null : id));
    };

    useEffect(() => {
        // Inicializar modal bootstrap
        if (window.bootstrap && paymentCodeModalRef.current) {
            setPaymentCodeModalInstance(new window.bootstrap.Modal(paymentCodeModalRef.current));
        }
        loadProfileData();
    }, []);

    const loadProfileData = async () => {
        try {
            const storedUser = localStorage.getItem('user');
            if (!storedUser) return;
            const parsedUser = JSON.parse(storedUser);

            const userData = await getUserEmail(parsedUser.email);
            setUser({ ...userData, password: '' });

            if (userData.id) {
                const [citasData, pedidosData] = await Promise.all([
                    getCitaUser(userData.id),
                    getUserOrdersRequests(userData.id)
                ]);
                setCitas(citasData);
                setPedidos(pedidosData);
            }

        } catch (error) {
            console.error("Error cargando perfil:", error);
            toast.error("No se pudo cargar la información del perfil.");
        } finally {
            setLoading(false);
        }
    };

    const handleUserChange = (e) => {
        const { name, value } = e.target;
        setUser(prev => ({ ...prev, [name]: value }));
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        let dataToSend = {};
        if (user.name) dataToSend.name = user.name;
        if (user.dni) dataToSend.dni = user.dni;
        if (user.phone) dataToSend.phone = user.phone;
        if (user.email) dataToSend.email = user.email;

        if (passwordData.currentPassword && passwordData.newPassword) {
            dataToSend.currentPassword = passwordData.currentPassword;
            dataToSend.newPassword = passwordData.newPassword;
        }

        toast.promise(
            updateUserPatch(user.id, dataToSend),
            {
                loading: 'Actualizando perfil...',
                success: '¡Perfil actualizado correctamente!',
                error: (err) => err.response?.data?.message || "Error al actualizar."
            }
        ).then(() => {
            setPasswordData({ currentPassword: "", newPassword: "" });
            loadProfileData();
        });
    };

    // --- HANDLERS CÓDIGO DE PAGO ---
    const handleOpenPaymentCode = (cita) => {
        setSelectedCitaId(cita.id);
        setPaymentCodeData({ paymentCode: cita.paymentCode || '' });

        if (paymentCodeModalRef.current) {
            const modal = new window.bootstrap.Modal(paymentCodeModalRef.current);
            modal.show();
        }
    };

    const handleSavePaymentCode = async (e) => {
        e.preventDefault();
        const payload = { paymentCode: paymentCodeData.paymentCode };

        toast.promise(payCita(selectedCitaId, payload), {
            loading: 'Guardando código...',
            success: '¡Código guardado!',
            error: 'Error al guardar código.'
        }).then(() => {
            if (paymentCodeModalInstance) paymentCodeModalInstance.hide();
            loadProfileData();
        });
    };

    const getStatusBadgeClass = (estado) => {
        switch (estado) {
            case 'IN_REVIEW': return 'bg-warning text-dark';
            case 'APPROVED': return 'bg-success text-white';
            case 'PAID': return 'bg-primary text-white';
            case 'COMPLETED': return 'bg-success text-white';
            case 'REJECTED': return 'bg-danger text-white';
            case 'REFUSED': return 'bg-danger text-white';
            default: return 'bg-secondary text-white';
        }
    };

    const statusLabels = {
        IN_REVIEW: 'EN PROGRESO',
        APPROVED: 'APROBADO',
        PAID: 'PAGADO',
        COMPLETED: 'COMPLETADO',
        REJECTED: 'RECHAZADO',
        REFUSED: 'RECHAZADO',
    };

    const formatDate = (isoString) => {
        if (!isoString) return "-";
        try {
            return new Date(isoString).toLocaleString('es-ES', {
                month: 'short', day: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        } catch (e) { return isoString; }
    };

    // --- ESTILOS ---
    const cardStyle = {
        backgroundColor: 'rgba(33, 37, 41, 0.85)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
    };

    const transparentInputStyle = {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        color: 'white'
    };

    if (loading) return <div className="text-center text-white py-5">Cargando perfil...</div>;

    return (
        <div
            className="min-vh-100 py-5"
            style={{
                backgroundImage: `url(${imagenFondo})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundAttachment: 'fixed'
            }}
        >
            <Toaster position="top-right" />
            <div className="container-fluid px-4 position-relative" style={{ zIndex: 1 }}>
                <h2 className="text-white fw-bold mb-4 ps-2 border-start border-5 border-warning">PANEL DE USUARIO</h2>

                <div className="row g-4">

                    {/* --- COLUMNA 1: MI PERFIL --- */}
                    <div className="col-lg-4">
                        <div className="card shadow-lg text-white h-100" style={cardStyle}>
                            <div className="card-header bg-transparent border-secondary text-center py-4">
                                <h4 className="fw-bold m-0">{user.name}</h4>
                                <small className="text-white-50">{user.email}</small>
                            </div>

                            <div className="card-body">
                                <h5 className="text-unitec-accent mb-3 border-bottom border-secondary pb-2">Editar Mis Datos</h5>
                                <form onSubmit={handleUpdateProfile}>
                                    <div className="mb-3">
                                        <label className="form-label text-white-50 small">Nombre Completo</label>
                                        <input type="text" name="name" value={user.name} onChange={handleUserChange} className="form-control shadow-none" style={transparentInputStyle} required />
                                    </div>
                                    <div className='row'>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label text-white-50">DNI / RUC</label>
                                            <input type="text" name="dni" value={user.dni || ''} onChange={handleUserChange} className="form-control shadow-none" style={transparentInputStyle} />
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label text-white-50">Celular</label>
                                            <input type="text" name="phone" value={user.phone || ''} onChange={handleUserChange} className="form-control shadow-none" style={transparentInputStyle} />
                                        </div>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-white-50">Correo Electrónico</label>
                                        <input type="email" name="email" value={user.email} onChange={handleUserChange} className="form-control shadow-none" style={transparentInputStyle} required />
                                    </div>
                                    <div className='row'>
                                        <div className="mb-3">
                                            <label className="form-label text-white-50">Contraseña Actual</label>
                                            <input type="password" className="form-control shadow-none" style={transparentInputStyle} value={passwordData.currentPassword} onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))} placeholder="********" />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label text-white-50">Nueva Contraseña</label>
                                            <input type="password" className="form-control shadow-none" style={transparentInputStyle} value={passwordData.newPassword} onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))} placeholder="********" />
                                        </div>
                                    </div>
                                    <div className="d-grid mt-4">
                                        <button type="submit" className="btn btn-unitec-cta">Actualizar Datos</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* --- COLUMNA 2: MIS CITAS --- */}
                    <div className="col-lg-4">
                        <div className="h-100 d-flex flex-column">
                            <h4 className="text-white fw-bold mb-3 p-3 rounded" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                                <i className="bi bi-calendar-check me-2 text-warning"></i>Mis Citas
                            </h4>

                            <div className="flex-grow-1 overflow-auto pe-2" style={{ maxHeight: '100vh' }}>
                                {citas.length > 0 ? (
                                    <div className="d-flex flex-column gap-3">
                                        {visibleCitas.map(cita => (
                                            <div key={cita.id} className="card text-white shadow-sm border-0" style={{ ...cardStyle, backgroundColor: 'rgba(50, 50, 50, 0.7)' }}>
                                                <div className="card-body">
                                                    <div className="d-flex justify-content-between mb-2">
                                                        <span className={`badge ${getStatusBadgeClass(cita.status)}`}>
                                                            {statusLabels[cita.status]}
                                                        </span>                                                                                <small className="text-white-50">{cita.requestedDate?.split('T')[0]}</small>
                                                    </div>

                                                    {/* TÍTULO + BOTÓN DE PAGO (Solo si APPROVED) */}
                                                    <div className="d-flex justify-content-between align-items-center mb-1">
                                                        <h6 className="card-title fw-bold mb-0">Cita Técnica</h6>
                                                        {/* Código Pago (Solo visible si ya se ingresó y NO es approved para evitar duplicidad visual, o mostrar siempre si se desea) */}
                                                        {cita.paymentCode && (
                                                            <div className="mt-2 text-end">
                                                                <small className="text-warning fst-italic">Código Pago: {cita.paymentCode}</small>
                                                            </div>
                                                        )}
                                                        {cita.status === 'APPROVED' && (
                                                            <button
                                                                className="btn btn-sm btn-outline-warning p-1 px-2 border-0"
                                                                onClick={() => handleOpenPaymentCode(cita)}
                                                                title={cita.paymentCode ? "Editar código de pago" : "Ingresar código de pago"}
                                                            >
                                                                <i className={`bi ${cita.paymentCode ? 'bi-pencil-square' : 'bi-credit-card'} text-warning`}></i>
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* Ubicación */}
                                                    <p className="small text-white-50 mb-1"><i className="bi bi-geo-alt me-1 text-unitec-accent"></i> {cita.location}</p>

                                                    {/* Detalles Usuario */}
                                                    <div className="mt-2 p-2 rounded bg-black bg-opacity-25 small text-white-50 fst-italic">
                                                        "{cita.details}"
                                                    </div>



                                                    {/* --- SECCIÓN DESPLEGABLE DETALLES (Approved/Paid/Completed) --- */}
                                                    {['APPROVED', 'PAID', 'COMPLETED'].includes(cita.status) && (
                                                        <div
                                                            className="mt-3 d-flex justify-content-between align-items-center p-2 rounded"
                                                            style={{ backgroundColor: 'rgba(255,255,255,0.05)', cursor: 'pointer' }}
                                                            onClick={() => toggleDetalleCita(cita.id)}
                                                        >
                                                            <span className="fw-bold text-success small">
                                                                <i className="bi bi-info-circle me-2"></i>DETALLES
                                                            </span>
                                                            <i className={`bi ${openDetalleCitaId === cita.id ? 'bi-chevron-up' : 'bi-chevron-down'} text-success`}></i>
                                                        </div>
                                                    )}

                                                    {['APPROVED', 'PAID', 'COMPLETED'].includes(cita.status) && openDetalleCitaId === cita.id && (
                                                        <div className="mt-2 p-3 rounded bg-success bg-opacity-10 border border-success border-opacity-25">
                                                            <div className="d-flex justify-content-between mb-1">
                                                                <small className="text-white-50">Inicio:</small>
                                                                <small className="fw-bold">{formatDate(cita.startDate)}</small>
                                                            </div>
                                                            <div className="d-flex justify-content-between mb-1">
                                                                <small className="text-white-50">Fin:</small>
                                                                <small className="fw-bold">{formatDate(cita.endDate)}</small>
                                                            </div>
                                                            {cita.price > 0 && (
                                                                <div className="d-flex justify-content-between pt-2 mt-2 border-top border-success border-opacity-25">
                                                                    <small className="text-white-50">Precio:</small>
                                                                    <small className="fw-bold text-success">S/ {cita.price.toFixed(2)}</small>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}

                                                </div>
                                            </div>
                                        ))}
                                        {totalCitaPages > 1 && (
                                            <div className="d-flex justify-content-center gap-2 mt-0 pt-0">
                                                {Array.from({ length: totalCitaPages }, (_, i) => i + 1).map(num => (
                                                    <button key={num} className={`btn btn-sm ${num === citaPage ? 'btn-warning' : 'btn-outline-warning'}`} onClick={() => setCitaPage(num)}>
                                                        {num}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="alert alert-dark bg-transparent border-secondary text-white-50 text-center">
                                        No tienes citas registradas.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* --- COLUMNA 3: MIS PEDIDOS --- */}
                    <div className="col-lg-4">
                        <div className="h-100 d-flex flex-column">
                            <h4 className="text-white fw-bold mb-3 p-3 rounded" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                                <i className="bi bi-file-earmark-text me-2 text-info"></i>Mis Pedidos
                            </h4>

                            <div className="flex-grow-1 overflow-auto pe-2" style={{ maxHeight: '90vh' }}>
                                {pedidos.length > 0 ? (
                                    <div className="d-flex flex-column gap-3">
                                        {visiblePedidos.map(pedido => (
                                            <div key={pedido.id} className="card text-white shadow-sm border-0" style={{ ...cardStyle, backgroundColor: 'rgba(50, 50, 50, 0.7)' }}>
                                                <div className="card-body">
                                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                                        <h6 className="fw-bold mb-0">Pedido #{pedido.id}</h6>
                                                        <span className={`badge ${getStatusBadgeClass(pedido.status)}`}>
                                                            {statusLabels[pedido.status]}
                                                        </span>                                                                                </div>

                                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                                        <small className="text-white-50"><i className="bi bi-calendar me-1"></i> {pedido.requestDate}</small>
                                                        <div className="fw-bold text-unitec-accent">S/ {pedido.price?.toFixed(2)}</div>
                                                    </div>

                                                    <p className="small text-white-50 mb-1">
                                                        <i className="bi bi-geo-alt me-1 text-unitec-accent"></i> {pedido.direction}
                                                    </p>

                                                    <div className="mt-2 pt-2 border-top border-secondary small d-flex justify-content-between text-white-50">
                                                        <span>Código Pago:</span>
                                                        <span className="font-monospace text-white">{pedido.paymentCode}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {totalPedidoPages > 1 && (
                                            <div className="d-flex justify-content-center gap-2 mt-0">
                                                {Array.from({ length: totalPedidoPages }, (_, i) => i + 1).map(num => (
                                                    <button key={num} className={`btn btn-sm ${num === pedidoPage ? 'btn-info' : 'btn-outline-info'}`} onClick={() => setPedidoPage(num)}>
                                                        {num}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="alert alert-dark bg-transparent border-secondary text-white-50 text-center">
                                        No has realizado pedidos aún.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* --- MODAL CÓDIGO DE PAGO --- */}
            <div className="modal fade" id="paymentCodeModal" tabIndex="-1" aria-hidden="true" ref={paymentCodeModalRef}>
                <div className="modal-dialog modal-sm">
                    <div className="modal-content bg-dark text-white shadow-lg border border-warning">
                        <form onSubmit={handleSavePaymentCode}>
                            <div className="modal-header border-secondary bg-warning bg-opacity-10">
                                <h5 className="modal-title fw-bold text-warning text-truncate">
                                    <i className="bi bi-credit-card me-2"></i>Código Pago
                                </h5>
                                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                            </div>
                            <div className="modal-body">
                                <div className="mb-3">
                                    <label className="form-label text-white-50 small">Nro Operación / Transferencia</label>
                                    <input
                                        type="text"
                                        className="form-control shadow-none fw-bold text-warning"
                                        value={paymentCodeData.paymentCode || ''}
                                        onChange={(e) => setPaymentCodeData({ paymentCode: e.target.value })}
                                        style={transparentInputStyle}
                                        placeholder="Ej. OP-123456"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="modal-footer border-secondary">
                                <button type="submit" className="btn btn-warning w-100 fw-bold text-dark">Guardar Código</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

        </div>
    );
}