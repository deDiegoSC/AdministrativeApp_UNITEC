import React, { useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { getAllProducts, getAllImpressions } from '../../services/productService';
import {createInvoce} from '../../services/invoicesService';
// 👇 1. IMPORTAMOS LAS LIBRERÍAS PARA PDF
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function PedidosPage() {
  const [nombreCliente, setNombreCliente] = useState('');

  const [dbProducts, setDbProducts] = useState([]);
  const [dbImpressions, setDbImpressions] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [cart, setCart] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsData, impressionsData] = await Promise.all([
        getAllProducts(),
        getAllImpressions()
      ]);
      setDbProducts(productsData);
      setDbImpressions(impressionsData);
    } catch (error) {
      console.error("Error cargando catálogo:", error);
      toast.error("Error al cargar productos e impresiones.");
    }
  };

  const handleQuantityChange = (key, value) => {
    const val = parseInt(value);
    setQuantities(prev => ({
      ...prev,
      [key]: val > 0 ? val : ''
    }));
  };

  const handleAddToBoleta = () => {
    const newItems = [];
    dbImpressions.forEach(imp => {
      const qtyBN = quantities[`imp_${imp.id}_bw`];
      if (qtyBN > 0) {
        newItems.push({
          id: `item_imp_${imp.id}_bw_${Date.now()}`,
          name: `${imp.format} (B/N)`,
          price: imp.priceBlackWhite,
          quantity: qtyBN,
          total: imp.priceBlackWhite * qtyBN,
          type: 'impresion'
        });
      }
      const qtyColor = quantities[`imp_${imp.id}_color`];
      if (qtyColor > 0) {
        newItems.push({
          id: `item_imp_${imp.id}_color_${Date.now()}`,
          name: `${imp.format} (Color)`,
          price: imp.priceColor,
          quantity: qtyColor,
          total: imp.priceColor * qtyColor,
          type: 'impresion'
        });
      }
    });
    dbProducts.forEach(prod => {
      const qty = quantities[`prod_${prod.id}`];
      if (qty > 0) {
        newItems.push({
          id: `item_prod_${prod.id}_${Date.now()}`,
          name: prod.name,
          price: prod.price,
          quantity: qty,
          total: prod.price * qty,
          type: 'producto'
        });
      }
    });

    if (newItems.length === 0) {
      toast("Ingresa al menos una cantidad", { icon: '⚠️' });
      return;
    }
    setCart(prevCart => [...prevCart, ...newItems]);
    setQuantities({});
    toast.success("Productos agregados a la boleta");
  };

  const removeFromCart = (itemId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== itemId));
  };

  const grandTotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.total, 0);
  }, [cart]);

  // --- 👇 2. FUNCIÓN PARA IMPRIMIR PDF ---
  const handlePrintPDF = () => {
    const doc = new jsPDF();

    // --- ENCABEZADO ---
    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text('UNITEC Topografía', 14, 20); // Título grande

    doc.setFontSize(14);
    doc.text('Boleta de Venta Electrónica', 14, 28); // Subtítulo

    // --- DATOS EMPRESA ---
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('RUC: 20XXXXXXXX', 14, 35);
    doc.text('Dirección: Calle Falsa 123, Arequipa', 14, 40);
    doc.text('Teléfono: +51 987 654 321', 14, 45);
    doc.text('Email: info@unitec.com', 14, 50);

    // --- DATOS CLIENTE Y FECHA ---
    const fecha = new Date().toLocaleDateString('es-ES', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    // Alineado a la derecha (aprox X=120 en adelante)
    doc.text(`Fecha: ${fecha}`, 120, 35);
    const clienteFinal = nombreCliente.trim() || 'Público General';
    doc.text(`Cliente: ${clienteFinal}`, 120, 40); // Puedes cambiar esto si agregas un selector de cliente

    // --- LÍNEA DIVISORIA ---
    doc.setLineWidth(0.5);
    doc.line(14, 55, 196, 55);

    // --- TABLA DE PRODUCTOS ---
    const tableColumn = ["Cant.", "Descripción", "P. Unit", "Importe"];
    const tableRows = [];

    cart.forEach(item => {
      const ticketData = [
        item.quantity,
        item.name,
        `S/ ${item.price.toFixed(2)}`,
        `S/ ${item.total.toFixed(2)}`
      ];
      tableRows.push(ticketData);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 60,
      theme: 'grid', // Estilo de rejilla simple
      headStyles: { fillColor: [33, 37, 41], textColor: 255, halign: 'center' }, // Cabecera oscura
      columnStyles: {
        0: { halign: 'center' }, // Cantidad centrada
        2: { halign: 'right' },  // Precio a la derecha
        3: { halign: 'right' }   // Importe a la derecha
      },
      styles: { fontSize: 10 }
    });

    // --- TOTAL A PAGAR ---
    const finalY = doc.lastAutoTable.finalY + 10; // Posición Y después de la tabla

    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.setFont("helvetica", "bold");
    doc.text(`TOTAL A PAGAR: S/ ${grandTotal.toFixed(2)}`, 140, finalY);

    // --- PIE DE PÁGINA ---
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(150);
    doc.text('Gracias por su preferencia.', 105, 280, null, null, 'center');

    // Descargar
    doc.save(`Boleta_UNITEC_${Date.now()}.pdf`);
  };


  // Estilos
  const transparentInputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white',
    textAlign: 'center',
    width: '80px'
  };
   const transparentInputStyleCliente = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white',
    textAlign: 'center',
    width: '300px'
  };

  return (
    <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}>

      <div className="d-flex justify-content-between align-items-center mb-4 text-white">
        <h1 className="h2 fw-bold ps-3">Generación de Boleta</h1>
      </div>

      <div className="row g-4">

        {/* === LADO IZQUIERDO: CATÁLOGO (Sin cambios) === */}
        <div className="col-lg-7">
          <div className="card shadow-lg border-0 bg-transparent" style={{ backdropFilter: 'blur(10px)', backgroundColor: 'rgba(20,20,20,0.6)' }}>
            <div className="card-body p-4 overflow-auto" style={{ maxHeight: '75vh' }}>
              {/* === NOMBRE DEL CLIENTE === */}
              <div className="d-flex align-items-center mb-4">
                <h5 className="text-unitec-accent fw-bold mb-2 me-2">
                  <i className="bi bi-person me-2"></i>Cliente:  
                </h5>
                <input
                  type="text"
                  className="form-control form-control-sm shadow-none"
                  placeholder="Nombre del cliente"
                  value={nombreCliente}
                  onChange={(e) => setNombreCliente(e.target.value)}
                  style={transparentInputStyleCliente}
                />
              </div>
              {/* TABLA 1: IMPRESIONES */}
              <h5 className="text-unitec-accent fw-bold mb-3"><i className="bi bi-printer me-2"></i>Impresiones</h5>
              <table className="table table-hover align-middle text-white mb-5" style={{ '--bs-table-bg': 'transparent' }}>
                <thead style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                  <tr>
                    <th className='text-white'>Formato</th>
                    <th className="text-center text-white">Precio B/N</th>
                    <th className="text-center text-white">Cant. B/N</th>
                    <th className="text-center text-white">Precio Color</th>
                    <th className="text-center text-white">Cant. Color</th>
                  </tr>
                </thead>
                <tbody>
                  {dbImpressions.map(imp => (
                    <tr key={imp.id}>
                      <td className="fw-bold text-white">{imp.format}</td>
                      <td className="text-center text-white">S/ {imp.priceBlackWhite.toFixed(2)}</td>
                      <td className="text-center text-white">
                        <input
                          type="number"
                          min="0"
                          className="form-control form-control-sm shadow-none d-inline-block"
                          style={transparentInputStyle}
                          value={quantities[`imp_${imp.id}_bw`] || ''}
                          onChange={(e) => handleQuantityChange(`imp_${imp.id}_bw`, e.target.value)}
                          onWheel={(e) => e.target.blur()}
                          placeholder="0"
                        />
                      </td>
                      <td className="text-center text-white">S/ {imp.priceColor.toFixed(2)}</td>
                      <td className="text-center text-white">
                        <input
                          type="number"
                          min="0"
                          className="form-control form-control-sm shadow-none d-inline-block"
                          style={transparentInputStyle}
                          value={quantities[`imp_${imp.id}_color`] || ''}
                          onChange={(e) => handleQuantityChange(`imp_${imp.id}_color`, e.target.value)}
                          onWheel={(e) => e.target.blur()}
                          placeholder="0"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* TABLA 2: PRODUCTOS */}
              <h5 className="text-unitec-accent fw-bold mb-3"><i className="bi bi-box-seam me-2"></i>Productos</h5>
              <table className="table table-hover align-middle text-white" style={{ '--bs-table-bg': 'transparent' }}>
                <thead style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                  <tr>
                    <th className='text-white'>Producto</th>
                    <th className="text-center text-white">Precio Unit.</th>
                    <th className="text-center text-white">Cantidad</th>
                  </tr>
                </thead>
                <tbody>
                  {dbProducts.map(prod => (
                    <tr key={prod.id}>
                      <td className='text-white'>{prod.name}</td>
                      <td className="text-center text-white">S/ {prod.price.toFixed(2)}</td>
                      <td className="text-center text-white">
                        <input
                          type="number"
                          min="0"
                          className="form-control form-control-sm shadow-none d-inline-block"
                          style={transparentInputStyle}
                          value={quantities[`prod_${prod.id}`] || ''}
                          onChange={(e) => handleQuantityChange(`prod_${prod.id}`, e.target.value)}
                          onWheel={(e) => e.target.blur()}
                          placeholder="0"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* BOTÓN AGREGAR */}
              <div className="d-grid mt-4">
                <button className="btn btn-outline-light py-3 fw-bold" onClick={handleAddToBoleta}>
                  <i className="bi bi-arrow-right-circle me-2"></i>
                  REGISTRAR PRODUCTOS (AGREGAR AL RESUMEN)
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* === LADO DERECHO: PREVISUALIZACIÓN === */}
        <div className="col-lg-5">
          <div
            className="card shadow-lg border-0 text-white h-100"
             style={{ backdropFilter: 'blur(10px)', backgroundColor: 'rgba(20,20,20,0.6)' }}
          >

            {/* Header */}
            <div className="card-header bg-transparent border-bottom border-secondary py-3">
              <h4 className="fw-bold text-white m-0 text-center">
                <i className="bi bi-receipt-cutoff me-2"></i>PREVISUALIZACIÓN
              </h4>
            </div>

            <div className="card-body overflow-auto" style={{ maxHeight: '60vh' }}>

              {cart.length === 0 ? (
                <div className="text-center py-5 text-white-50">
                  <i className="bi bi-basket display-1 mb-3 d-block opacity"></i>
                  <p className=''>No hay productos registrados aún.</p>
                </div>
              ) : (
                <table className="table table-sm table-borderless text-white table-white-transparent">
                  <thead>
                    <tr className="border-bottom border-secondary">
                      <th className='ps-3'>Cant.</th>
                      <th>Descripción</th>
                      <th className="text-end">Importe</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map((item) => (
                      <tr key={item.id} className="border-bottom border-secondary">
                        <td className="fw-bold ps-4">{item.quantity}</td>
                        <td>
                          {item.name}
                          <div className="small text-white">PU: S/ {item.price.toFixed(2)}</div>
                        </td>
                        <td className="text-end fw-bold">S/ {item.total.toFixed(2)}</td>
                        <td className="text-end">
                          <button
                            className="btn btn-link text-danger p-0 btn-sm"
                            onClick={() => removeFromCart(item.id)}
                            title="Quitar"
                          >
                            <i className="bi bi-x-circle-fill"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

            </div>

            {/* Footer con Botones */}
            <div className="card-footer bg-transparent border-top border-secondary p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold text-white m-0">TOTAL A PAGAR:</h4>
                <h3 className="fw-bold text-unitec-accent m-0">S/ {grandTotal.toFixed(2)}</h3>
              </div>

              <div className="d-grid gap-2">
                <button className="btn btn-unitec-cta btn-lg fw-bold shadow">
                  <i className="bi bi-check-circle-fill me-2"></i> CONFIRMAR VENTA
                </button>

                {/* 👇 3. BOTÓN DE IMPRIMIR AÑADIDO AQUÍ */}
                <button
                  className="btn btn-secondary fw-bold"
                  onClick={handlePrintPDF}
                  disabled={cart.length === 0} // Deshabilitado si el carrito está vacío
                >
                  <i className="bi bi-printer-fill me-2"></i> IMPRIMIR BOLETA (PDF)
                </button>

                <button
                  className="btn btn-outline-light"
                  onClick={() => {
                    setCart([]);
                    setNombreCliente('');
                  }}
                  disabled={cart.length === 0}
                >
                  Limpiar Todo
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}