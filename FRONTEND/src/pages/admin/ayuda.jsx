import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

// Importamos los servicios existentes para calcular los datos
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

// --- COMPONENTE: GRÁFICO DE BARRAS SIMULADO (CSS) ---
const BarChart = ({ data }) => (
  <div className="d-flex align-items-end justify-content-around h-100 pb-3">
    {data.map((item) => (
      <Bar
        key={item.date}
        height={`${Math.min(item.total / 10, 100)}%`}
        label={item.date.slice(5)} // MM-DD
        color="#1cc88a"
      />
    ))}
  </div>
);

const Bar = ({ height, label, color }) => (
  <div className="d-flex flex-column align-items-center mx-1" style={{ width: '10%' }}>
    <div
      className="w-100 rounded-top"
      style={{
        height: height,
        backgroundColor: color,
        opacity: 0.8,
        transition: 'height 1s ease-in-out'
      }}
    ></div>
    <span className="small text-white-50 mt-2">{label}</span>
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
  const [salesChartData, setSalesChartData] = useState([]);

  setSalesChartData(chartData);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // 1. Pedimos TODOS los datos en paralelo
      const [pedidosData, citasData, usuariosData, totalVentasDia, salesData] = await Promise.all([
        getAllOrdersRequests(),
        getAllCitas(),
        getAllUsers(),
        getTotalSales(),
        getAllSales()
      ]);

      // --- CÁLCULOS (Lógica de Negocio en Frontend) ---

      // A. Ventas del Día

      // B. Citas Pendientes
      const citasPendientes = citasData.filter(c => c.status === 'IN_REVIEW').length;

      // C. Pedidos Especiales (Total Activos o Totales)
      const pedidosTotal = pedidosData.length;

      // D. Número de Clientes
      const clientesTotal = usuariosData.filter(u => u.role === 'CLIENT' || u.role === 'USER').length;

      setStats({
        ventasDia: totalVentasDia,
        citasPendientes,
        pedidosEspeciales: pedidosTotal,
        totalClientes: clientesTotal
      });

      // --- GENERAR NOTIFICACIONES ---
      // Combinamos citas y pedidos recientes para mostrar actividad
      const recentOrders = pedidosData.slice(-3).map(p => ({
        type: 'order',
        msg: `Nuevo pedido de ${p.ownerName}`,
        date: p.requestDate,
        icon: 'bi-file-earmark-text',
        color: 'bg-info'
      }));

      const recentCitas = citasData.slice(-3).map(c => ({
        type: 'cita',
        msg: `Cita solicitada por ${c.clientName}`,
        date: c.requestedDate ? c.requestedDate.split('T')[0] : '',
        icon: 'bi-calendar-check',
        color: 'bg-warning'
      }));

      // Unimos y ordenamos (simulado)
      setNotifications([...recentOrders, ...recentCitas].reverse().slice(0, 5));

      setLoading(false);

    } catch (error) {
      console.error("Error cargando dashboard:", error);
      // toast.error("Error actualizando el tablero"); // Opcional
      setLoading(false);
    }
  };
  setSalesChartData(chartData);

  const salesByDay = salesData.reduce((acc, sale) => {
    const date = sale.createdAt.split('T')[0]; // YYYY-MM-DD

    if (!acc[date]) {
      acc[date] = 0;
    }

    acc[date] += sale.total;

    return acc;
  }, {});
  const chartData = Object.entries(salesByDay)
    .sort(([a], [b]) => new Date(a) - new Date(b))
    .map(([date, total]) => ({
      date,
      total
    }));


  return (
    <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}>

      {/* Título */}
      <div className="d-flex justify-content-between align-items-center mb-4 text-white">
        <div>
          <h1 className="h2 fw-bold ps-3">Panel de Control</h1>
          <p className="ps-3 text-white-50 mb-0">Resumen de actividad en tiempo real</p>
        </div>
        <button className="btn btn-outline-light btn-sm me-3" onClick={loadDashboardData}>
          <i className="bi bi-arrow-clockwise me-2"></i>Actualizar
        </button>
      </div>

      {/* --- KPI CARDS (FILA 1) --- */}
      <div className="row g-4 mb-4">
        {/* Ventas del Día */}
        <StatCard
          title="Ventas del Día"
          value={`S/ ${stats.ventasDia.toFixed(2)}`}
          icon="bi-cash-coin"
          color="#1cc88a" // Verde
          subtext="Ingresos de hoy"
        />

        {/* Citas Pendientes */}
        <StatCard
          title="Citas Pendientes"
          value={stats.citasPendientes}
          icon="bi-calendar-range"
          color="#f6c23e" // Amarillo
          subtext="Requieren confirmación"
        />

        {/* Pedidos Especiales Totales */}
        <StatCard
          title="Pedidos Totales"
          value={stats.pedidosEspeciales}
          icon="bi-files"
          color="#36b9cc" // Cian
          subtext="Histórico de pedidos"
        />

        {/* Número de Clientes */}
        <StatCard
          title="Clientes Registrados"
          value={stats.totalClientes}
          icon="bi-people-fill"
          color="#4e73df" // Azul
          subtext="Base de datos activa"
        />
      </div>

      {/* --- FILA 2: GRÁFICO Y NOTIFICACIONES --- */}
      <div className="row g-4">

        {/* ZONA DE GRÁFICA (Izquierda) */}
        <div className="col-lg-8">
          <div className="card shadow mb-4 h-100 border-0 text-white"
            style={{ backgroundColor: 'rgba(20, 20, 20, 0.7)', backdropFilter: 'blur(10px)' }}>
            <div className="card-header py-3 bg-transparent border-secondary d-flex justify-content-between align-items-center">
              <h6 className="m-0 fw-bold text-unitec-accent">
                <i className="bi bi-bar-chart-fill me-2"></i>
                Rendimiento Semanal
              </h6>
            </div>
            <div className="card-body">
              <div className="chart-area h-100">
                {/* Aquí renderizamos el gráfico CSS */}
                <BarChart />
              </div>
            </div>
          </div>
        </div>

        {/* NOTIFICACIONES (Derecha) */}
        <div className="col-lg-4">
          <div className="card shadow mb-4 h-100 border-0 text-white"
            style={{ backgroundColor: 'rgba(20, 20, 20, 0.7)', backdropFilter: 'blur(10px)' }}>
            <div className="card-header py-3 bg-transparent border-secondary">
              <h6 className="m-0 fw-bold text-unitec-accent">
                <i className="bi bi-bell-fill me-2"></i>
                Notificaciones Recientes
              </h6>
            </div>
            <div className="card-body p-0">
              <ul className="list-group list-group-flush bg-transparent">

                {notifications.length > 0 ? (
                  notifications.map((notif, index) => (
                    <li key={index} className="list-group-item bg-transparent text-white border-secondary d-flex align-items-center p-3">
                      <div className={`rounded-circle ${notif.color} p-2 me-3 d-flex align-items-center justify-content-center`} style={{ width: 40, height: 40 }}>
                        <i className={`bi ${notif.icon} text-white`}></i>
                      </div>
                      <div style={{ flex: 1 }}>
                        <div className="small text-white-50 d-flex justify-content-between">
                          <span>{notif.type === 'order' ? 'Nuevo Pedido' : 'Solicitud Cita'}</span>
                          <span>{notif.date}</span>
                        </div>
                        <span className="fw-bold d-block text-truncate" style={{ maxWidth: '200px' }}>
                          {notif.msg}
                        </span>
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