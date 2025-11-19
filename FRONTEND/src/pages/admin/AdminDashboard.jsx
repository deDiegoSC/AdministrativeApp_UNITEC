import React from 'react';

// Componente de Tarjeta de Resumen (Reutilizable)
const StatCard = ({ title, value, icon, color }) => (
  <div className="col-xl-3 col-md-6 mb-4">
    <div className="card border-0 shadow h-100 py-2" 
         style={{ 
           backgroundColor: 'rgba(20, 20, 20, 0.7)', 
           backdropFilter: 'blur(10px)',
           borderLeft: `5px solid ${color}` // Borde de color a la izquierda
         }}>
      <div className="card-body">
        <div className="row no-gutters align-items-center">
          <div className="col mr-2">
            <div className="text-xs fw-bold text-uppercase mb-1" style={{ color: color }}>
              {title}
            </div>
            <div className="h3 mb-0 fw-bold text-white">{value}</div>
          </div>
          <div className="col-auto">
            <i className={`bi ${icon} fs-1 text-white-50`}></i>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default function AdminDashboard() {
  return (
    <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}>
      
      {/* Título */}
      <div className="d-flex justify-content-between align-items-center mb-4 text-white">
        <h1 className="h2 fw-bold ps-3">Panel de Control</h1>
        <button className="btn btn-sm btn-outline-light">
          <i className="bi bi-download me-2"></i>Generar Reporte
        </button>
      </div>

      {/* Filas de Tarjetas de Estadísticas */}
      <div className="row g-4 mb-5">
        <StatCard 
          title="Ventas del Mes" 
          value="S/ 4,500" 
          icon="bi-currency-dollar" 
          color="var(--unitec-verde-bosque)" 
        />
        <StatCard 
          title="Citas Pendientes" 
          value="12" 
          icon="bi-calendar-event" 
          color="var(--unitec-naranja-ladrillo)" 
        />
        <StatCard 
          title="Pedidos Especiales" 
          value="5" 
          icon="bi-file-earmark-richtext" 
          color="#36b9cc" 
        />
        <StatCard 
          title="Total Clientes" 
          value="84" 
          icon="bi-people" 
          color="var(--unitec-azul-zafiro)" 
        />
      </div>

      {/* Sección de Accesos Rápidos o Gráficos (Simulados) */}
      <div className="row">
        <div className="col-lg-8 mb-4">
          <div className="card border-0 shadow mb-4 text-white" style={{ backgroundColor: 'rgba(20, 20, 20, 0.7)', backdropFilter: 'blur(5px)' }}>
            <div className="card-header py-3 bg-transparent border-secondary">
              <h6 className="m-0 fw-bold text-unitec-primary">Resumen de Actividad</h6>
            </div>
            <div className="card-body">
              <div className="text-center py-5 text-white-50">
                <i className="bi bi-bar-chart-fill display-1 mb-3 d-block opacity-25"></i>
                <p>[Aquí iría un gráfico de ventas]</p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4 mb-4">
           <div className="card border-0 shadow mb-4 text-white" style={{ backgroundColor: 'rgba(20, 20, 20, 0.7)', backdropFilter: 'blur(5px)' }}>
            <div className="card-header py-3 bg-transparent border-secondary">
              <h6 className="m-0 fw-bold text-unitec-accent">Notificaciones</h6>
            </div>
            <div className="card-body">
              <ul className="list-group list-group-flush bg-transparent">
                <li className="list-group-item bg-transparent text-white border-secondary ps-0">
                  <i className="bi bi-exclamation-circle text-warning me-2"></i> Nueva cita solicitada
                </li>
                <li className="list-group-item bg-transparent text-white border-secondary ps-0">
                  <i className="bi bi-check-circle text-success me-2"></i> Pedido #1023 completado
                </li>
                <li className="list-group-item bg-transparent text-white border-secondary ps-0">
                  <i className="bi bi-info-circle text-info me-2"></i> Inventario de papel bajo
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}