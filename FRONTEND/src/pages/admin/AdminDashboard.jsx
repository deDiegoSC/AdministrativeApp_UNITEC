import React, { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
// 👇 IMPORTAMOS RECHARTS
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import { getAllOrdersRequests } from '../../services/orderRequestsService';
import { getAllCitas } from '../../services/citasService';
import { getAllUsers } from '../../services/userService';
import { getTotalSales, getAllDaySales } from '../../services/salesService';

// --- COMPONENTE: TARJETA DE ESTADÍSTICA (KPI) ---
const StatCard = ({ title, value, icon, color, subtext }) => (
  <div className="col-xl-3 col-md-6 mb-4">
    <div
      className="card border-0 shadow h-100 py-2 text-white"
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(10px)',
        borderLeft: `5px solid ${color}`,
        borderTop: '1px solid rgba(255,255,255,0.1)',
        borderRight: '1px solid rgba(255,255,255,0.1)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
      }}
    >
      <div className="card-body">
        <div className="row no-gutters align-items-center">
          <div className="col mr-2">
            <div className="text-xs fw-bold text-uppercase mb-1" style={{ color: color, fontSize: '0.8rem' }}>
              {title}
            </div>
            <div className="h3 mb-0 fw-bold">{value}</div>
            <div className="mt-2 small text-white-50">
              {subtext}
            </div>
          </div>
          <div className="col-auto">
            <i className={`bi ${icon} display-6 text-white-50`}></i>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    ventasDia: 0,
    citasPendientes: 0,
    pedidosEspeciales: 0,
    totalClientes: 0
  });
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Función actualizada: Días fijos Lunes a Sábado de la semana actual
  const processSalesData = (data) => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    
    const monday = new Date(now);
    monday.setDate(now.getDate() + distanceToMonday);
    monday.setHours(0, 0, 0, 0);

    const fixedDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const result = [];

    for (let i = 0; i < 6; i++) {
        const currentDate = new Date(monday);
        currentDate.setDate(monday.getDate() + i);
        
        const year = currentDate.getFullYear();
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const day = String(currentDate.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;

        const found = data ? data.find(d => d.saleDate === dateStr) : null;

        result.push({
            date: dateStr,
            label: fixedDays[i],
            value: found ? found.totalAmount : 0
        });
    }

    return result;
  };

  const loadDashboardData = async () => {
    try {
      const [pedidosData, citasData, usuariosData, totalVentasDia, dailySalesData] = await Promise.all([
        getAllOrdersRequests(),
        getAllCitas(),
        getAllUsers(),
        getTotalSales(),
        getAllDaySales()
      ]);

      // Estadísticas Generales
      setStats({
        ventasDia: totalVentasDia,
        citasPendientes: citasData.filter(c => c.status === 'IN_REVIEW').length,
        pedidosEspeciales: pedidosData.length,
        totalClientes: usuariosData.filter(u => u.role === 'CLIENT' || u.role === 'USER').length
      });

      // Procesar datos para el gráfico (Lunes-Sábado con relleno de 0)
      setChartData(processSalesData(dailySalesData));

      // Notificaciones (ordenadas de más reciente a más antigua)
      const recentOrders = [...pedidosData]
        .sort((a, b) => new Date(b.requestDate || 0) - new Date(a.requestDate || 0))
        .slice(0, 3)
        .map(p => ({
          type: 'order',
          msg: `Nuevo pedido de ${p.ownerName}`,
          sub: p.direction ? `Ubicación: ${p.direction}` : null,
          date: p.requestDate ? p.requestDate.split('T')[0] : '',
          rawDate: p.requestDate || '',
          icon: 'bi-file-earmark-text',
          color: 'bg-info'
        }));

      const recentCitas = [...citasData]
        .sort((a, b) => new Date(b.requestedDate || 0) - new Date(a.requestedDate || 0))
        .slice(0, 3)
        .map(c => ({
          type: 'cita',
          msg: `Cita solicitada por ${c.clientName}`,
          sub: c.location ? `${c.location}${c.details ? ` — ${c.details}` : ''}` : c.details,
          date: c.requestedDate ? c.requestedDate.split('T')[0] : '',
          rawDate: c.requestedDate || '',
          icon: 'bi-calendar-check',
          color: 'bg-warning'
        }));

      setNotifications(
        [...recentOrders, ...recentCitas]
          .sort((a, b) => new Date(b.rawDate) - new Date(a.rawDate))
          .slice(0, 5)
      );

    } catch (error) {
      console.error("Error cargando dashboard:", error);
      toast.error("Error al cargar datos del tablero");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}>
        <Toaster position="top-right" />

      {/* Título */}
      <div className="d-flex justify-content-between align-items-center mb-4 text-white">
        <div>
          <h1 className="h2 fw-bold ps-3">Panel de Control</h1>
          <p className="ps-3 text-white-50 mb-0">Resumen de actividad en tiempo real</p>
        </div>
        <button className="btn btn-outline-light btn-sm me-3" onClick={() => { setLoading(true); loadDashboardData(); }}>
          <i className="bi bi-arrow-clockwise me-2"></i>Actualizar
        </button>
      </div>

      {/* --- KPI CARDS --- */}
      <div className="row g-4 mb-4">
        <StatCard title="Ventas del Día" value={`S/ ${stats.ventasDia.toFixed(2)}`} icon="bi-cash-coin" color="#1cc88a" subtext="Ingresos de hoy" />
        <StatCard title="Citas Pendientes" value={stats.citasPendientes} icon="bi-calendar-range" color="#f6c23e" subtext="Requieren confirmación" />
        <StatCard title="Pedidos Totales" value={stats.pedidosEspeciales} icon="bi-files" color="#36b9cc" subtext="Histórico de pedidos" />
        <StatCard title="Clientes Registrados" value={stats.totalClientes} icon="bi-people-fill" color="#4e73df" subtext="Base de datos activa" />
      </div>

      <div className="row g-4">
        {/* GRÁFICO DE VENTAS (RECHARTS) */}
        <div className="col-xl-7 col-lg-7">
          <div className="card shadow mb-4 h-100 border-0 text-white"
            style={{ backgroundColor: 'rgba(20, 20, 20, 0.7)', backdropFilter: 'blur(10px)' }}>
            <div className="card-header py-3 bg-transparent border-secondary d-flex justify-content-between align-items-center">
              <h6 className="m-0 fw-bold text-unitec-accent">
                <i className="bi bi-graph-up me-2"></i>
                Tendencia de Ventas (Semana Actual)
              </h6>
            </div>
            <div className="card-body">
              <div className="chart-area h-100" style={{ minHeight: '350px' }}>
                {loading ? (
                    <div className="d-flex justify-content-center align-items-center h-100 text-white-50">Cargando gráfico...</div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis 
                                dataKey="label" 
                                stroke="rgba(255,255,255,0.5)" 
                                tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
                                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                            />
                            <YAxis 
                                stroke="rgba(255,255,255,0.5)" 
                                tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
                                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                                tickFormatter={(value) => `S/ ${value}`}
                            />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#212529', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }}
                                itemStyle={{ color: '#1cc88a' }}
                                formatter={(value) => [`S/ ${value.toFixed(2)}`, 'Ventas']}
                                labelStyle={{ color: '#adb5bd' }}
                            />
                            <Line 
                                type="monotone" 
                                dataKey="value" 
                                stroke="#1cc88a" 
                                strokeWidth={3}
                                dot={{ r: 4, fill: "#1cc88a", stroke: "#fff", strokeWidth: 2 }}
                                activeDot={{ r: 6, strokeWidth: 0 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* NOTIFICACIONES / ACTIVIDAD RECIENTE */}
        <div className="col-xl-5 col-lg-5">
          <div className="card shadow mb-4 h-100 border-0 text-white"
            style={{ backgroundColor: 'rgba(20, 20, 20, 0.7)', backdropFilter: 'blur(10px)' }}>
            <div className="card-header py-3 bg-transparent border-secondary">
              <h6 className="m-0 fw-bold text-unitec-accent">
                <i className="bi bi-bell-fill me-2"></i>
                Actividad Reciente
              </h6>
            </div>
            <div className="card-body p-0">
              <ul className="list-group list-group-flush bg-transparent">
                {notifications.length > 0 ? (
                  notifications.map((notif, index) => (
                    <li key={index} className="list-group-item bg-transparent text-white border-secondary d-flex align-items-start p-3">
                      <div className={`rounded-circle ${notif.color} p-2 me-3 mt-1 d-flex align-items-center justify-content-center flex-shrink-0`} style={{ width: 42, height: 42, minWidth: 42 }}>
                        <i className={`bi ${notif.icon} text-white`}></i>
                      </div>
                      <div className="flex-grow-1" style={{ minWidth: 0 }}>
                        <div className="small text-white-50 d-flex justify-content-between align-items-center mb-1 gap-2">
                          <span className="badge bg-white bg-opacity-10 text-white-50 fw-normal">
                            {notif.type === 'order' ? 'Nuevo Pedido' : 'Solicitud Cita'}
                          </span>
                          <span className="flex-shrink-0">{notif.date}</span>
                        </div>
                        <div className="fw-bold text-white" style={{ wordBreak: 'break-word', lineHeight: '1.35' }}>
                          {notif.msg}
                        </div>
                        {notif.sub && (
                          <div className="small text-white-50 mt-1" style={{ wordBreak: 'break-word', lineHeight: '1.3' }}>
                            {notif.sub}
                          </div>
                        )}
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="list-group-item bg-transparent text-white-50 p-4 text-center">
                    No hay actividad reciente.
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
