import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getUserEmail, updateUserPatch } from '../../services/userService';
import { getCitaUser } from '../../services/citasService';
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


    useEffect(() => {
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

        // SOLO enviamos los campos que sí cambian
        if (user.name) dataToSend.name = user.name;
        if (user.dni) dataToSend.dni = user.dni;
        if (user.phone) dataToSend.phone = user.phone;
        if (user.email) dataToSend.email = user.email;

        // Si quiere cambiar la contraseña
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
            // limpiar campos de contraseñas
            setPasswordData({ currentPassword: "", newPassword: "" });

            // refrescar usuario
            const storedUser = JSON.parse(localStorage.getItem('user'));
            localStorage.setItem('user', JSON.stringify({ ...storedUser, name: user.name }));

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
        APPROVED: 'APROBADO',   // SOLO CITAS
        PAID: 'PAGADO',
        COMPLETED: 'COMPLETADO',
        REJECTED: 'RECHAZADO',  // SOLO CITAS
        REFUSED: 'RECHAZADO',   // SOLO PEDIDOS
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
            <div className="container-fluid px-4 position-relative" style={{ zIndex: 1 }}> {/* Use container-fluid para más espacio */}
                <h2 className="text-white fw-bold mb-4 ps-2 border-start border-5 border-warning">PANEL DE USUARIO</h2>

                {/* ESTRUCTURA DE 3 COLUMNAS */}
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
                                            <input
                                                type="password"
                                                className="form-control shadow-none"
                                                style={transparentInputStyle}
                                                value={passwordData.currentPassword}
                                                onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                                                placeholder="Ingresa tu contraseña actual"
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label text-white-50">Nueva Contraseña</label>
                                            <input
                                                type="password"
                                                className="form-control shadow-none"
                                                style={transparentInputStyle}
                                                value={passwordData.newPassword}
                                                onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                                                placeholder="Ingresa tu nueva contraseña"
                                            />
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

                            <div className="flex-grow-1 overflow-auto pe-2" style={{ maxHeight: '90vh' }}>
                                {citas.length > 0 ? (
                                    <div className="d-flex flex-column gap-3">
                                        {visibleCitas.map(cita => (
                                            <div key={cita.id} className="card text-white shadow-sm border-0" style={{ ...cardStyle, backgroundColor: 'rgba(50, 50, 50, 0.7)' }}>
                                                <div className="card-body">
                                                    <div className="d-flex justify-content-between mb-2">
                                                        <span className={`badge ${getStatusBadgeClass(cita.status)}`}>
                                                            {statusLabels[cita.status]}
                                                        </span>                                                        <small className="text-white-50">{cita.requestedDate?.split('T')[0]}</small>
                                                    </div>
                                                    <h6 className="card-title fw-bold mb-1">Cita Técnica</h6>
                                                    <p className="small text-white-50 mb-1"><i className="bi bi-geo-alt me-1 text-unitec-accent"></i> {cita.location}</p>
                                                    <div className="mt-2 p-2 rounded bg-black bg-opacity-25 small text-white-50 fst-italic">
                                                        "{cita.details}"
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {totalCitaPages > 1 && (
                                            <div className="d-flex justify-content-center gap-2 mt-0 pt-0">
                                                {Array.from({ length: totalCitaPages }, (_, i) => i + 1).map(num => (
                                                    <button
                                                        key={num}
                                                        className={`btn btn-sm ${num === citaPage ? 'btn-warning' : 'btn-outline-warning'}`}
                                                        onClick={() => setCitaPage(num)}
                                                    >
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
                                                        </span>                                                    </div>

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
                                                    <button
                                                        key={num}
                                                        className={`btn btn-sm ${num === pedidoPage ? 'btn-info' : 'btn-outline-info'}`}
                                                        onClick={() => setPedidoPage(num)}
                                                    >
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
        </div>
    );
}