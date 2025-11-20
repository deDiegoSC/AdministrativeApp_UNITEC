import React, { useState, useMemo } from 'react';

// 1. Define tus productos y precios.
// En una app real, esto vendría de tu base de datos (del CRUD de Productos).
const productsConfig = [
  { id: 'impA4', name: 'IMPRESIÓN A4', bw: 0.15, color: 1.00 },
  { id: 'impA3', name: 'IMPRESIÓN A3', bw: 1.00, color: 2.00 },
  { id: 'impA2', name: 'IMPRESIÓN A2', bw: 2.50, color: 4.00 },
  { id: 'impA1', name: 'IMPRESIÓN A1', bw: 4.50, color: 8.00 },
  { id: 'impA0', name: 'IMPRESIÓN A0', bw: 8.50, color: 15.00 },
  { id: 'divider', name: 'divider' }, // Esto es un separador
  { id: 'dicos', name: 'DICOS', bw: 1.50, color: null },
  { id: 'quemado', name: 'QUEMADO', bw: 1.50, color: null },
  { id: 'sobreA4', name: 'SOBRE A4', bw: 1.00, color: null },
  { id: 'sobreA3', name: 'SOBRE A3', bw: 1.50, color: null },
  { id: 'fail', name: 'FAIL', bw: 0.30, color: null },
  { id: 'micaA4', name: 'MICA A4', bw: 0.50, color: null },
  { id: 'micaA3', name: 'MICA A3', bw: 1.00, color: null },
  { id: 'lapiz', name: 'LAPIZ/LAPICERO', bw: 1.00, color: null },
];

// Componente de Fila de Producto reutilizable
function ProductRow({ product, quantities, handleChange }) {
  if (product.id === 'divider') {
    return (
      <tr>
        <td colSpan="4"><hr className="my-2" /></td>
      </tr>
    );
  }

  const bwQty = quantities[`${product.id}_bw`] || 0;
  const colorQty = quantities[`${product.id}_color`] || 0;

  return (
    <tr className="align-middle">
      {/* Nombre del Producto */}
      <td>
        <label htmlFor={`${product.id}_bw`} className="form-label mb-0">
          {product.name}
        </label>
      </td>

      {/* Cantidad Blanco/Negro */}
      <td style={{ minWidth: '100px' }}>
        <input
          type="number"
          className="form-control form-control-sm text-center"
          id={`${product.id}_bw`}
          value={bwQty === 0 ? '' : bwQty}
          onChange={(e) => handleChange(product.id, 'bw', e.target.value)}
          min="0"
        />
      </td>

      {/* Precio B/N */}
      <td className="text-center">{product.bw.toFixed(2)}</td>

      {/* Cantidad Color */}
      <td style={{ minWidth: '100px' }}>
        <input
          type="number"
          className="form-control form-control-sm text-center"
          id={`${product.id}_color`}
          value={colorQty === 0 ? '' : colorQty}
          onChange={(e) => handleChange(product.id, 'color', e.target.value)}
          min="0"
          disabled={product.color === null} // Deshabilitado si no hay precio de color
        />
      </td>
    </tr>
  );
}

// Página Principal de Pedidos
export default function PedidosPage() {
  // 2. Estado para guardar TODAS las cantidades en un solo objeto
  const [quantities, setQuantities] = useState({});

  // 3. Función para manejar cambios en CUALQUIER input
  const handleQuantityChange = (productId, type, value) => {
    const numValue = Math.max(0, parseInt(value) || 0);

    setQuantities((prev) => ({
      ...prev,
      [`${productId}_${type}`]: numValue,
    }));
  };

  // 4. Cálculo del Total (se recalcula solo si 'quantities' cambia)
  const total = useMemo(() => {
    let currentTotal = 0;
    for (const key in quantities) {
      const quantity = quantities[key];
      if (quantity > 0) {
        const [productId, type] = key.split('_'); // ej: "impA4", "bw"
        const product = productsConfig.find((p) => p.id === productId);
        if (product && product[type]) {
          currentTotal += product[type] * quantity;
        }
      }
    }
    return currentTotal;
  }, [quantities]);

  // 5. Función para registrar (envío a la base de datos)
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Pedido a registrar:", quantities);
    console.log("Total:", total.toFixed(2));
    // Aquí es donde llamarías a tu API para guardar el pedido
    // ...
    // Después de guardar, limpias el formulario:
    // setQuantities({});
  };

  const inputStyle = {
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '1px solid rgba(255, 255, 255, 0.5)',
    borderRadius: 0,
    color: 'white',
    padding: '10px 0',
    
  };

  const labelStyle = {
    color: 'rgba(255, 255, 255, 0.7)',
    textTransform: 'uppercase',
    fontSize: '0.8rem',
    letterSpacing: '1px',
    marginBottom: '5px'
  };
  const styles = {
    input: {
      backgroundColor: 'transparent',
      border: 'none',
      borderBottom: '1px solid rgba(255, 255, 255, 0.5)',
      borderRadius: 0,
      color: 'white',
      width: '50%',
      height: '30px',
      color: 'black'
    },
    label: {
      color: 'rgba(255, 255, 255, 0.7)',
      textTransform: 'uppercase',
      fontSize: '0.8rem',
      letterSpacing: '1px',
      marginBottom: '5px',
    },
    overlay: {
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },
    formColumn: {
      backgroundColor: 'rgba(33, 37, 41, 0.50)',
      backdropFilter: 'blur(10px)',
    }
  };

  return (
    <div className="container-fluid position-relative pt-4 py-5" style={{ zIndex: 1 }}>
      <div className="d-flex justify-content-between align-items-center mb-4 text-white">
        <h1 className="h2 fw-bold ps-3">
          Boletas de Productos
        </h1>
      </div>
      <div className="card shadow-lg border-0 bg-transparent" style={{ backdropFilter: 'blur(5px)' }}>
        {/* 'row g-0' es el contenedor flexible. g-0 quita espacios entre columnas */}
        <div className='row g-0'>

          {/* 1. COLUMNA IZQUIERDA: FORMULARIO (50%) */}
          {/* Nota: Le damos el color de fondo al contenedor de la columna */}
          <div className="col-lg-6 p-4" style={{ backgroundColor: 'rgba(33, 37, 41, 0.30)' }}>
            <table
              className="table table-hover align-middle fs-5"
              style={{
                '--bs-table-bg': 'transparent',
                '--bs-table-hover-bg': 'rgba(255, 255, 255, 0.4)',
                '--bs-table-border-color': 'rgba(255, 255, 255, 0.54)',
                '--bs-table-color': 'white'
              }}>
              <thead style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                <tr>
                  <th className="text-white"style={{ width: '5%' }}>IMPRESIÓN</th>
                  <th className="text-white" style={{ width: '5%' }}>CANTIDAD</th>
                  <th className="text-white text-center"style={{ width: '20%' }}>PRECIO</th>
                  <th className="text-white"style={{ width: '20%' }}>COLOR</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{height: '35px'}}>
                  <td>A4</td>
                  <td>0.15<input className='ms-2 ps-2' style={styles.input}/></td>
                  <td className='text-center'>0.15</td>
                  <td><input style={styles.input} /></td>
                </tr>
                <tr>
                  <td>A3</td>
                  <td><input style={styles.input}/></td>
                  <td className='text-center'>1.00</td>
                  <td><input style={styles.input} /></td>
                </tr>
                <tr>
                  <td>A2</td>
                  <td><input style={styles.input}/></td>
                  <td className='text-center'>2.50</td>
                  <td><input style={styles.input} /></td>
                </tr>
                <tr>
                  <td>A1</td>
                  <td><input style={styles.input}/></td>
                  <td className='text-center'>4.50</td>
                  <td><input style={styles.input} /></td>
                </tr>
                <tr>
                  <td>A0</td>
                  <td><input style={styles.input}/></td>
                  <td className='text-center'>8.50</td>
                  <td><input style={styles.input} /></td>
                </tr>
                <tr>
                  <td>DISCO</td>
                  <td><input style={styles.input}/></td>
                  <td className='text-center'>1.50</td>
                </tr>
                <tr>
                  <td>QUEMADO</td>
                  <td><input style={styles.input}/></td>
                  <td className='text-center'>1.50</td>
                </tr>
                <tr>
                  <td>SOBRE A4</td>
                  <td><input style={styles.input}/></td>
                  <td className='text-center'>1.00</td>
                </tr>
                <tr>
                  <td>SOBRE A3</td>
                  <td><input style={styles.input}/></td>
                  <td className='text-center'>1.50</td>
                </tr>
                <tr>
                  <td>FAIL</td>
                  <td><input style={styles.input}/></td>
                  <td className='text-center'>0.30</td>
                </tr>
                <tr>
                  <td>MICA A4</td>
                  <td><input style={styles.input}/></td>
                  <td className='text-center'>0.50</td>
                </tr>
                <tr>
                  <td>MICA A3</td>
                  <td><input style={styles.input}/></td>
                  <td className='text-center'>1.00</td>
                </tr>
                <tr>
                  <td>LAPIZ</td>
                  <td><input style={styles.input}/></td>
                  <td className='text-center'>1.00</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 2. COLUMNA DERECHA: IMAGEN/BRANDING (50%) */}
          {/* Esta columna es HERMANA de la anterior, no hija */}
          <div
            className="col-lg-6 d-none d-lg-flex align-items-center justify-content-center position-relative"
            style={{ backgroundColor: 'rgba(33, 37, 41, 0.20)' }}
          >
            <div className="position-relative text-center text-white p-4">
              <h2 className="fw-bold display-5">ÚNETE A UNITEC</h2>
              <p className="mt-3 lead">Accede a servicios de topografía de alta precisión y gestiona tus proyectos eficientemente.</p>
            </div>
          </div>

        </div> {/* Fin del row */}
      </div> {/* Fin del card */}
      <div className="row shadow-lg border-0 bg-transparent" >
        {/* Columna Izquierda: Formulario */}
        <div className="col-lg-8 " >
          <div className="card shadow-sm border-0" >
            <div className="card-body p-4" >
              <form onSubmit={handleSubmit}>
                <table className="table " >
                  {/* Encabezados */}
                  <thead>
                    <tr className="text-uppercase" style={{ fontSize: '0.9rem' }}>
                      <th scope="col">Productos</th>
                      <th scope="col" className="text-center">Cantidad</th>
                      <th scope="col" className="text-center">Blanco/Negro</th>
                      <th scope="col" className="text-center">Color</th>
                    </tr>
                  </thead>
                  {/* Cuerpo de la tabla (mapeo de productos) */}
                  <tbody>
                    {productsConfig.map((product) => (
                      <ProductRow
                        key={product.id}
                        product={product}
                        quantities={quantities}
                        handleChange={handleQuantityChange}
                      />
                    ))}
                  </tbody>
                </table>

                <hr />

                {/* Total */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <h3 className="h5 mb-0 fw-bold">TOTAL DE LOS PRODUCTOS:</h3>
                  <h3 className="h5 mb-0 fw-bold">
                    {total.toFixed(2)} SOLES
                  </h3>
                </div>

                {/* Botón de Registrar (Naranja Ladrillo) */}
                <button
                  type="submit"
                  className="btn btn-unitec-cta btn-lg mt-4"
                >
                  Registrar Productos
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Pre-visualización */}
        <div className="col-lg-4">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4">
              <h5 className="fw-bold">Pre-visualización de Boleta</h5>
              <div
                className="border-dashed mt-3"
                style={{
                  border: '2px dashed #BDBDBA',
                  borderRadius: '8px',
                  height: '400px',
                  padding: '1rem',
                  backgroundColor: '#f8f9fa'
                }}
              >
                {/* Aquí puedes mapear 'quantities' para mostrar un resumen */}
                <p className="text-muted">
                  {total > 0 ? 'Generando vista previa...' : 'El resumen del pedido aparecerá aquí.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}