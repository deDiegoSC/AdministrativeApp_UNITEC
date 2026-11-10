import React, { useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { getAllProducts, getAllImpressions } from '../../services/productService';
import { bucleSalesSync } from '../../services/salesService';
import { createInvoice } from '../../services/invoicesService';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function PedidosPage() {
  const [dbProducts, setDbProducts] = useState([]);
  const [dbImpressions, setDbImpressions] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [cart, setCart] = useState([]);

  // Estados para Cliente
  const [clientName, setClientName] = useState('');
  const [clientDni, setClientDni] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsData, impressionsData] = await Promise.all([
        getAllProducts(),
        getAllImpressions(),
      ]);
      setDbProducts(productsData);
      setDbImpressions(impressionsData);
    } catch (error) {
      console.error('Error cargando catálogo:', error);
      toast.error('Error al cargar productos e impresiones.');
    }
  };

  const handleQuantityChange = (key, value) => {
    const val = parseInt(value);
    setQuantities((prev) => ({
      ...prev,
      [key]: val > 0 ? val : '',
    }));
  };

  const handleAddToBoleta = () => {
    const newItems = [];

    // 1. Procesar Impresiones
    dbImpressions.forEach((imp) => {
      const qtyBN = quantities[`imp_${imp.id}_bw`];
      if (qtyBN > 0) {
        newItems.push({
          id: `imp_${imp.id}_bw_${Date.now()}`,
          name: `${imp.format} (B/N)`,
          price: imp.priceBlackWhite,
          quantity: qtyBN,
          total: imp.priceBlackWhite * qtyBN,
          backendData: {
            itemType: 'IMPRESSION',
            impressionId: imp.id,
            quantity: qtyBN,
            impressionColorType: 'BLACK_WHITE',
          },
        });
      }

      const qtyColor = quantities[`imp_${imp.id}_color`];
      if (qtyColor > 0) {
        newItems.push({
          id: `imp_${imp.id}_color_${Date.now()}`,
          name: `${imp.format} (Color)`,
          price: imp.priceColor,
          quantity: qtyColor,
          total: imp.priceColor * qtyColor,
          backendData: {
            itemType: 'IMPRESSION',
            impressionId: imp.id,
            quantity: qtyColor,
            impressionColorType: 'COLOR',
            customColorPrice: imp.priceColor,
          },
        });
      }
    });

    // 2. Procesar Productos
    dbProducts.forEach((prod) => {
      const qty = quantities[`prod_${prod.id}`];
      if (qty > 0) {
        newItems.push({
          id: `prod_${prod.id}_${Date.now()}`,
          name: prod.name,
          price: prod.price,
          quantity: qty,
          total: prod.price * qty,
          backendData: {
            itemType: 'PRODUCT',
            productId: prod.id,
            quantity: qty,
          },
        });
      }
    });

    if (newItems.length === 0) {
      toast('Ingresa al menos una cantidad', { icon: '⚠️' });
      return;
    }
    setCart((prevCart) => [...prevCart, ...newItems]);
    setQuantities({});
    toast.success('Agregado al resumen');
  };

  const removeFromCart = (itemId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
  };

  const grandTotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.total, 0);
  }, [cart]);

  const handleConfirmSale = async () => {
    if (cart.length === 0) return;

    const finalName = clientName.trim() || 'Cliente General';
    const finalDni = clientDni.trim() || 'XXXXXXX';

    const salePayload = {
      clientName: finalName,
      clientDni: finalDni,
      items: cart.map((item) => item.backendData),
    };

    toast
      .promise(createInvoice(salePayload), {
        loading: 'Procesando venta...',
        success: '¡Venta registrada con éxito!',
        error: (err) => err.response?.data?.message || 'Error al registrar venta',
      })
      .then(() => {
        toast(
          (t) => (
            <div>
              <p className="fw-bold mb-2">Boleta registrada correctamente</p>
              <div className="d-flex gap-2">
                <button
                  className="btn btn-sm btn-warning"
                  onClick={() => {
                    handlePrintPDF();
                    toast.dismiss(t.id);
                  }}
                >
                  Imprimir
                </button>
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => toast.dismiss(t.id)}
                >
                  No
                </button>
              </div>
            </div>
          ),
          {
            duration: 8000,
            position: 'top-center',
          }
        );

        setCart([]);
        setClientName('');
        setClientDni('');
        bucleSalesSync();
      });
  };

  const handlePrintPDF = () => {
    const doc = new jsPDF();
    const finalName = clientName.trim() || 'Cliente General';
    const finalDni = clientDni.trim() || 'XXXXXXX';
    const fecha = new Date().toLocaleDateString('es-ES');

    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text('UNITEC Topografía', 14, 20);
    doc.setFontSize(14);
    doc.text('Boleta de Venta', 14, 28);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Fecha: ${fecha}`, 14, 35);
    doc.text(`Cliente: ${finalName}`, 14, 40);
    doc.text(`DNI/RUC: ${finalDni}`, 14, 45);

    const tableColumn = ['Cant.', 'Descripción', 'P. Unit', 'Importe'];
    const tableRows = cart.map((item) => [
      item.quantity,
      item.name,
      `S/ ${item.price.toFixed(2)}`,
      `S/ ${item.total.toFixed(2)}`,
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 50,
      theme: 'grid',
      headStyles: { fillColor: [33, 37, 41] },
    });

    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text(`TOTAL: S/ ${grandTotal.toFixed(2)}`, 140, finalY);

    doc.save(`Boleta_${Date.now()}.pdf`);
  };

  const transparentInputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white',
    textAlign: 'center',
    width: '80px',
  };

  const transparentInputStyleCliente = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white',
    width: '100%',
  };

  return (
    <div className="container-fluid position-relative py-4 px-3 px-md-4" style={{ zIndex: 1 }}>
      <div className="d-flex justify-content-between align-items-center mb-4 text-white">
        <h1 className="h2 fw-bold ps-2 mb-0">Generación de Boleta</h1>
      </div>

      <div className="row g-4">
        {/* === IZQUIERDA: CATÁLOGO === */}
        <div className="col-lg-7">
          <div
            className="card shadow-lg border-0 bg-transparent scrollbar-transparent"
            style={{ backdropFilter: 'blur(15px)', backgroundColor: 'rgba(91, 89, 89, 0.75)' }}
          >
            <div className="card-body p-3 p-md-4 overflow-auto" style={{ maxHeight: '100vh' }}>
              {/* Impresiones */}
              <h5 className="text-unitec-accent fw-bold mb-3">
                <i className="bi bi-printer me-2"></i>Impresiones
              </h5>
              <div className="table-responsive mb-5">
                <table
                  className="table table-hover align-middle text-white mb-0"
                  style={{ '--bs-table-bg': 'transparent' }}
                >
                  <thead style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                    <tr>
                      <th className="text-white">Formato</th>
                      <th className="text-center text-white">Precio B/N</th>
                      <th className="text-center text-white">Cant. B/N</th>
                      <th className="text-center text-white">Precio Color</th>
                      <th className="text-center text-white">Cant. Color</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dbImpressions.map((imp) => (
                      <tr key={imp.id}>
                        <td className="fw-bold text-white">{imp.format}</td>
                        <td className="text-center text-white">S/ {imp.priceBlackWhite.toFixed(2)}</td>
                        <td className="text-center">
                          <input
                            type="number"
                            min="0"
                            className="form-control form-control-sm shadow-none d-inline-block"
                            style={transparentInputStyle}
                            value={quantities[`imp_${imp.id}_bw`] || ''}
                            onChange={(e) => handleQuantityChange(`imp_${imp.id}_bw`, e.target.value)}
                            placeholder="0"
                          />
                        </td>
                        <td className="text-center text-white">S/ {imp.priceColor.toFixed(2)}</td>
                        <td className="text-center">
                          <input
                            type="number"
                            min="0"
                            className="form-control form-control-sm shadow-none d-inline-block"
                            style={transparentInputStyle}
                            value={quantities[`imp_${imp.id}_color`] || ''}
                            onChange={(e) => handleQuantityChange(`imp_${imp.id}_color`, e.target.value)}
                            placeholder="0"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Productos */}
              <h5 className="text-unitec-accent fw-bold mb-3">
                <i className="bi bi-box-seam me-2"></i>Productos
              </h5>
              <div className="table-responsive">
                <table
                  className="table table-hover align-middle text-white mb-0"
                  style={{ '--bs-table-bg': 'transparent' }}
                >
                  <thead style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                    <tr>
                      <th className="text-white">Producto</th>
                      <th className="text-center text-white">Precio Unit.</th>
                      <th className="text-center text-white">Cantidad</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dbProducts.map((prod) => (
                      <tr key={prod.id}>
                        <td className="text-white">{prod.name}</td>
                        <td className="text-center text-white">S/ {prod.price.toFixed(2)}</td>
                        <td className="text-center">
                          <input
                            type="number"
                            min="0"
                            className="form-control form-control-sm shadow-none d-inline-block"
                            style={transparentInputStyle}
                            value={quantities[`prod_${prod.id}`] || ''}
                            onChange={(e) => handleQuantityChange(`prod_${prod.id}`, e.target.value)}
                            placeholder="0"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="d-grid mt-4">
                <button className="btn btn-outline-light py-3 fw-bold" onClick={handleAddToBoleta}>
                  <i className="bi bi-arrow-right-circle me-2"></i> AGREGAR AL RESUMEN
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* === DERECHA: RESUMEN Y CLIENTE === */}
        <div className="col-lg-5">
          <div
            className="card shadow-lg border-0 text-white h-100 scrollbar-transparent"
            style={{ backdropFilter: 'blur(10px)', backgroundColor: 'rgba(85, 85, 85, 0.6)' }}
          >
            <div className="card-header bg-transparent border-bottom border-secondary py-3">
              <h4 className="fw-bold text-white m-0 text-center">
                <i className="bi bi-receipt-cutoff me-2"></i>PREVISUALIZACIÓN
              </h4>
            </div>

            <div className="card-body overflow-auto" style={{ maxHeight: '60vh' }}>
              {/* INPUTS DE CLIENTE */}
              <div className="mb-4 pb-3 border-bottom border-secondary">
                <h6 className="text-unitec-accent mb-3 text-uppercase fw-bold">Datos del Cliente</h6>
                <div className="row g-2">
                  <div className="col-12 col-sm-8">
                    <input
                      type="text"
                      className="form-control form-control-sm shadow-none"
                      placeholder="Nombre del Cliente (Opcional)"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      style={transparentInputStyleCliente}
                    />
                  </div>
                  <div className="col-12 col-sm-4">
                    <input
                      type="text"
                      className="form-control form-control-sm shadow-none"
                      placeholder="DNI / RUC"
                      value={clientDni}
                      onChange={(e) => setClientDni(e.target.value)}
                      style={transparentInputStyleCliente}
                    />
                  </div>
                </div>
                <div className="form-text text-white small mt-1">
                  * Si se deja vacío: "Cliente General" / "XXXXXXX"
                </div>
              </div>

              {/* LISTA DE ITEMS */}
              {cart.length === 0 ? (
                <div className="text-center py-5 text-white">
                  <i className="bi bi-basket display-1 mb-3 d-block opacity-25"></i>
                  <p>Carrito vacío.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm table-borderless text-white table-white-transparent mb-0">
                    <thead>
                      <tr className="border-bottom border-secondary">
                        <th className="ps-3">Cant.</th>
                        <th>Descripción</th>
                        <th className="text-end">Importe</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {cart.map((item) => (
                        <tr key={item.id} className="border-bottom border-secondary">
                          <td className="fw-bold text-center">{item.quantity}</td>
                          <td>
                            {item.name}
                            <div className="small text-black">PU: S/ {item.price.toFixed(2)}</div>
                          </td>
                          <td className="text-end fw-bold">S/ {item.total.toFixed(2)}</td>
                          <td className="text-end pe-3">
                            <button
                              className="btn btn-link text-danger p-0 btn-sm"
                              onClick={() => removeFromCart(item.id)}
                            >
                              <i className="bi bi-x-circle-fill"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card-footer bg-transparent border-top border-secondary p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold text-white m-0">TOTAL:</h4>
                <h3 className="fw-bold text-unitec-accent m-0">S/ {grandTotal.toFixed(2)}</h3>
              </div>

              <div className="d-grid gap-2">
                <button
                  className="btn btn-unitec-cta btn-lg fw-bold shadow"
                  onClick={handleConfirmSale}
                  disabled={cart.length === 0}
                >
                  <i className="bi bi-check-circle-fill me-2"></i> CONFIRMAR VENTA
                </button>

                <button
                  className="btn btn-outline-light btn-sm mt-2"
                  onClick={() => {
                    setCart([]);
                    setClientName('');
                    setClientDni('');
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
