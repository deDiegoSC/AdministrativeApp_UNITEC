import React, { useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { getAllProducts, getAllImpressions } from '../../services/productService'; // Asegúrate de tener estos exportados en tu servicio

export default function PedidosPage() {
  // --- ESTADOS DE DATOS ---
  const [dbProducts, setDbProducts] = useState([]);       // Productos del Backend
  const [dbImpressions, setDbImpressions] = useState([]); // Impresiones del Backend

  // --- ESTADOS DEL FORMULARIO ---
  // Guardamos las cantidades temporales aquí: { 'prod_1': 5, 'imp_1_bw': 2, 'imp_1_color': 3 }
  const [quantities, setQuantities] = useState({});

  // --- ESTADO DEL CARRITO (Lado Derecho) ---
  const [cart, setCart] = useState([]);

  // Cargar datos al iniciar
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

  // Manejar cambios en los inputs de cantidad
  const handleQuantityChange = (key, value) => {
    const val = parseInt(value);
    setQuantities(prev => ({
      ...prev,
      [key]: val > 0 ? val : '' // Si es 0 o vacío, guardamos cadena vacía para limpiar el input
    }));
  };

  // --- FUNCIÓN PRINCIPAL: AGREGAR AL RESUMEN (DERECHA) ---
  const handleAddToBoleta = () => {
    const newItems = [];

    // 1. Procesar Impresiones (B/N y Color)
    dbImpressions.forEach(imp => {
      // Cantidad B/N
      const qtyBN = quantities[`imp_${imp.id}_bw`];
      if (qtyBN > 0) {
        newItems.push({
          id: `item_imp_${imp.id}_bw_${Date.now()}`, // ID único temporal
          name: `${imp.format} (B/N)`,
          price: imp.priceBlackWhite,
          quantity: qtyBN,
          total: imp.priceBlackWhite * qtyBN,
          type: 'impresion'
        });
      }
      // Cantidad Color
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

    // 2. Procesar Productos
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

    // 3. Actualizar Carrito y Limpiar Inputs
    setCart(prevCart => [...prevCart, ...newItems]);
    setQuantities({}); // Reinicia todos los inputs a 0/vacío
    toast.success("Productos agregados a la boleta");
  };

  // Eliminar un item del carrito
  const removeFromCart = (itemId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== itemId));
  };

  // Calcular Total General
  const grandTotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.total, 0);
  }, [cart]);

  // Estilos
  const transparentInputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)', 
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white',
    textAlign: 'center',
    width: '80px'
  };

  return (
    <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}>
      
      <div className="d-flex justify-content-between align-items-center mb-4 text-white">
        <h1 className="h2 fw-bold ps-3">Generación de Boleta</h1>
      </div>

      <div className="row g-4">
        
        {/* === LADO IZQUIERDO: CATÁLOGO Y SELECCIÓN === */}
        <div className="col-lg-7">
          <div className="card shadow-lg border-0 bg-transparent" style={{ backdropFilter: 'blur(10px)', backgroundColor: 'rgba(20,20,20,0.6)' }}>
            <div className="card-body p-4 overflow-auto" style={{ maxHeight: '75vh' }}>
              
              {/* --- TABLA 1: IMPRESIONES --- */}
              <h5 className="text-unitec-accent fw-bold mb-3"><i className="bi bi-printer me-2"></i>Impresiones</h5>
              <table className="table table-hover align-middle text-white mb-5" style={{ '--bs-table-bg': 'transparent' }}>
                <thead style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                  <tr>
                    <th>Formato</th>
                    <th className="text-center">Precio B/N</th>
                    <th className="text-center">Cant. B/N</th>
                    <th className="text-center">Precio Color</th>
                    <th className="text-center">Cant. Color</th>
                  </tr>
                </thead>
                <tbody>
                  {dbImpressions.map(imp => (
                    <tr key={imp.id}>
                      <td className="fw-bold">{imp.format}</td>
                      <td className="text-center text-white-50">S/ {imp.priceBlackWhite.toFixed(2)}</td>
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
                      <td className="text-center text-white-50">S/ {imp.priceColor.toFixed(2)}</td>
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

              {/* --- TABLA 2: PRODUCTOS --- */}
              <h5 className="text-unitec-accent fw-bold mb-3"><i className="bi bi-box-seam me-2"></i>Productos</h5>
              <table className="table table-hover align-middle text-white" style={{ '--bs-table-bg': 'transparent' }}>
                <thead style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                  <tr>
                    <th>Producto</th>
                    <th className="text-center">Precio Unit.</th>
                    <th className="text-center">Cantidad</th>
                  </tr>
                </thead>
                <tbody>
                  {dbProducts.map(prod => (
                    <tr key={prod.id}>
                      <td>{prod.name}</td>
                      <td className="text-center text-white-50">S/ {prod.price.toFixed(2)}</td>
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

        {/* === LADO DERECHO: PREVISUALIZACIÓN DE BOLETA === */}
        <div className="col-lg-5">
          <div className="card shadow-lg border-0 text-white h-100" 
               style={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', color: '#333' }}> {/* Fondo blanco para simular papel/boleta */}
            
            <div className="card-header bg-transparent border-bottom border-dark py-3">
              <h4 className="fw-bold text-dark m-0 text-center">
                <i className="bi bi-receipt-cutoff me-2"></i>PREVISUALIZACIÓN
              </h4>
            </div>

            <div className="card-body overflow-auto" style={{ maxHeight: '60vh' }}>
              
              {cart.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-basket display-1 mb-3 d-block opacity-25"></i>
                  <p>No hay productos registrados aún.</p>
                </div>
              ) : (
                <table className="table table-sm table-borderless text-dark">
                  <thead>
                    <tr className="border-bottom border-dark">
                      <th>Cant.</th>
                      <th>Descripción</th>
                      <th className="text-end">Importe</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map((item) => (
                      <tr key={item.id} className="border-bottom border-secondary-subtle">
                        <td className="fw-bold">{item.quantity}</td>
                        <td>
                          {item.name}
                          <div className="small text-muted">PU: S/ {item.price.toFixed(2)}</div>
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

            <div className="card-footer bg-transparent border-top border-dark p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold text-dark m-0">TOTAL A PAGAR:</h4>
                <h3 className="fw-bold text-unitec-accent m-0">S/ {grandTotal.toFixed(2)}</h3>
              </div>

              <div className="d-grid gap-2">
                <button className="btn btn-unitec-cta btn-lg fw-bold shadow">
                  <i className="bi bi-check-circle-fill me-2"></i> CONFIRMAR VENTA
                </button>
                <button 
                  className="btn btn-outline-secondary" 
                  onClick={() => setCart([])} // Limpiar todo el carrito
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