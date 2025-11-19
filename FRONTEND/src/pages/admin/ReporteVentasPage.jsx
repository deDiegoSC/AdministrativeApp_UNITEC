import React from 'react';

const ventas = [
  { id: 101, fecha: '2025-11-16', cliente: 'Cliente Mostrador', total: 15.50, metodo: 'Efectivo' },
  { id: 102, fecha: '2025-11-16', cliente: 'Constructora ABC', total: 120.00, metodo: 'Yape' },
  { id: 103, fecha: '2025-11-15', cliente: 'Arq. Perez', total: 45.00, metodo: 'Tarjeta' },
];

export default function ReporteVentasPage() {
  return (
    <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}>
      <div className="d-flex justify-content-between align-items-center mb-4 text-white">
        <h1 className="h2 fw-bold ps-3">Reporte de Ventas</h1>
        <button className="btn btn-outline-light btn-sm">
          <i className="bi bi-download me-2"></i>Exportar CSV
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
                <th className="text-white">ID Venta</th>
                <th className="text-white">Fecha</th>
                <th className="text-white">Cliente</th>
                <th className="text-white">Método</th>
                <th className="text-white text-end">Total</th>
              </tr>
            </thead>
            <tbody className="fw-light">
              {ventas.map((venta) => (
                <tr key={venta.id}>
                  <td>#{venta.id}</td>
                  <td>{venta.fecha}</td>
                  <td>{venta.cliente}</td>
                  <td>{venta.metodo}</td>
                  <td className="text-end fw-bold">S/ {venta.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}