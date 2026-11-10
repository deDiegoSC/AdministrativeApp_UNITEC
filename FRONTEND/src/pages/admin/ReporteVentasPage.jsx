import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getAllSales } from '../../services/salesService';

export default function ReporteVentasPage() {
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVentas();
  }, []);

  const loadVentas = async () => {
    try {
      const data = await getAllSales();
      setVentas(data);
    } catch (error) {
      console.error('Error cargando ventas:', error);
      toast.error('Error al cargar el reporte de ventas.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return '-';
    return new Date(isoString).toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getOrigenLabel = (origen) => {
    if (!origen) return 'Desconocido';
    const lowerOrigen = origen.toLowerCase();

    if (lowerOrigen === 'invoice') return 'Boleta';
    if (lowerOrigen === 'order') return 'Pedido Especial';

    return origen;
  };

  const getOrigenBadge = (origen) => {
    if (!origen) return 'bg-secondary';
    const lowerOrigen = origen.toLowerCase();

    if (lowerOrigen === 'invoice') return 'bg-success';
    if (lowerOrigen === 'order') return 'bg-info text-dark';

    return 'bg-secondary';
  };

  return (
    <div className="container-fluid position-relative py-4 py-md-5 px-3 px-md-4" style={{ zIndex: 1 }}>
      {/* Encabezado */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 text-white">
        <div>
          <h1 className="h2 fw-bold ps-2 mb-1">Reporte de Ventas</h1>
          <p className="text-white-50 ps-2 mb-0">Historial completo de transacciones.</p>
        </div>

        <button className="btn btn-outline-light btn-sm" onClick={loadVentas}>
          <i className="bi bi-arrow-clockwise me-2"></i>Actualizar
        </button>
      </div>

      {/* Tabla Transparente */}
      <div className="card shadow-lg border-0 bg-transparent" style={{ backdropFilter: 'blur(5px)' }}>
        <div className="card-body p-2 p-md-3">
          {loading ? (
            <div className="text-center py-5 text-white">Cargando ventas...</div>
          ) : (
            <div className="table-responsive">
              <table
                className="table table-hover align-middle fs-6 mb-0"
                style={{
                  '--bs-table-bg': 'transparent',
                  '--bs-table-hover-bg': 'rgba(255, 255, 255, 0.25)',
                  '--bs-table-border-color': 'rgba(255, 255, 255, 0.4)',
                  '--bs-table-color': 'white',
                }}
              >
                <thead style={{ backgroundColor: 'rgba(255, 255, 255, 0.35)' }}>
                  <tr>
                    <th className="text-white fw-bold">ID Venta</th>
                    <th className="text-white fw-bold">Fecha</th>
                    <th className="text-white fw-bold text-center">Tipo de Venta</th>
                    <th className="text-white fw-bold text-end pe-4">Total (S/)</th>
                  </tr>
                </thead>
                <tbody className="fw-light">
                  {ventas.length > 0 ? (
                    ventas.map((venta) => (
                      <tr key={venta.id}>
                        <td className="fw-bold">#{venta.id}</td>
                        <td>{formatDate(venta.date)}</td>
                        <td className="text-center">
                          <span className={`badge ${getOrigenBadge(venta.origen)} fs-6 fw-normal px-3 py-2`}>
                            {getOrigenLabel(venta.origen)}
                          </span>
                        </td>
                        <td className="text-end fw-bold pe-4 text-white">
                          S/ {venta.totalVenta?.toFixed(2)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center py-5 text-white-50">
                        No se encontraron registros de ventas.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
