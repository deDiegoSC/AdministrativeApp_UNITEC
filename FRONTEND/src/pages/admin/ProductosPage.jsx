import React, { useState, useEffect, useRef } from 'react';
import {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllImpressions,
  createImpressions,
  updateImpressions,
  deleteImpressions,
} from '../../services/productService';
import toast from 'react-hot-toast';

const emptyProductForm = {
  id: null,
  name: '',
  description: '',
  price: 0,
  stock: 0,
  productC: '',
};

const emptyImpressionForm = {
  id: null,
  format: 'A4',
  quantity: 0,
  priceBlackWhite: 0,
  priceColor: 0,
};

const FORMAT_OPTIONS = ['A4', 'A3', 'A2', 'A1', 'A0'];

// Extrae el mensaje real del backend (incluye errores de validación por campo)
const getApiErrorMessage = (err, fallback) => {
  const data = err?.response?.data;
  if (data?.errors && typeof data.errors === 'object') {
    const details = Object.values(data.errors).join(' · ');
    if (details) return details;
  }
  return data?.message || fallback;
};

export default function ProductosPage() {
  const [activeTab, setActiveTab] = useState('products');

  // --- ESTADOS PRODUCTOS ---
  const [products, setProducts] = useState([]);
  const productModalRef = useRef(null);
  const [productModalInstance, setProductModalInstance] = useState(null);
  const [productFormData, setProductFormData] = useState(emptyProductForm);
  const [productModalMode, setProductModalMode] = useState('create');

  // --- ESTADOS IMPRESIONES ---
  const [impressions, setImpressions] = useState([]);
  const impressionModalRef = useRef(null);
  const [impressionModalInstance, setImpressionModalInstance] = useState(null);
  const [impressionFormData, setImpressionFormData] = useState(emptyImpressionForm);
  const [impressionModalMode, setImpressionModalMode] = useState('create');

  useEffect(() => {
    if (window.bootstrap) {
      if (productModalRef.current) {
        setProductModalInstance(new window.bootstrap.Modal(productModalRef.current));
      }
      if (impressionModalRef.current) {
        setImpressionModalInstance(new window.bootstrap.Modal(impressionModalRef.current));
      }
    }
  }, []);

  useEffect(() => {
    loadProducts();
    loadImpressions();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await getAllProducts();
      setProducts(data);
    } catch (error) {
      console.error('Error cargando productos:', error);
      toast.error('Error al cargar productos.');
    }
  };

  const handleProductFormChange = (e) => {
    const { name, value } = e.target;
    setProductFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProductCreate = () => {
    setProductModalMode('create');
    const today = new Date().toISOString().split('T')[0];
    setProductFormData({ ...emptyProductForm, productC: today });
    productModalInstance?.show();
  };

  const handleProductEdit = (productId) => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      setProductModalMode('edit');
      setProductFormData(product);
      productModalInstance?.show();
    }
  };

  const handleProductDelete = (productId) => {
    toast(
      (t) => (
        <div className="d-flex flex-column gap-2">
          <span className="fw-bold text-dark">¿Eliminar este producto?</span>
          <div className="d-flex justify-content-end gap-2">
            <button className="btn btn-sm btn-secondary" onClick={() => toast.dismiss(t.id)}>
              Cancelar
            </button>
            <button
              className="btn btn-sm btn-danger"
              onClick={() => {
                toast.dismiss(t.id);
                executeProductDelete(productId);
              }}
            >
              Sí, eliminar
            </button>
          </div>
        </div>
      ),
      { duration: 5000, style: { border: '1px solid #333', padding: '16px', color: '#333' } }
    );
  };

  const executeProductDelete = async (productId) => {
    toast
      .promise(deleteProduct(productId), {
        loading: 'Eliminando...',
        success: 'Producto eliminado',
        error: 'Error al eliminar',
      })
      .then(() => loadProducts());
  };

  const handleProductSave = (e) => {
    e.preventDefault();
    const data = {
      ...productFormData,
      price: parseFloat(productFormData.price),
      stock: parseInt(productFormData.stock),
    };

    const action =
      productModalMode === 'create'
        ? createProduct(data)
        : updateProduct(productFormData.id, data);
    toast
      .promise(action, {
        loading: 'Guardando...',
        success: '¡Producto guardado!',
        error: (err) => getApiErrorMessage(err, 'Error al guardar'),
      })
      .then(() => {
        loadProducts();
        productModalInstance?.hide();
      })
      .catch(() => {});
  };

  const loadImpressions = async () => {
    try {
      const data = await getAllImpressions();
      setImpressions(data);
    } catch (error) {
      console.error('Error cargando impresiones:', error);
      toast.error('Error al cargar impresiones.');
    }
  };

  const handleImpressionFormChange = (e) => {
    const { name, value } = e.target;
    setImpressionFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImpressionCreate = () => {
    setImpressionModalMode('create');
    setImpressionFormData(emptyImpressionForm);
    impressionModalInstance?.show();
  };

  const handleImpressionEdit = (id) => {
    const imp = impressions.find((i) => i.id === id);
    if (imp) {
      setImpressionModalMode('edit');
      setImpressionFormData(imp);
      impressionModalInstance?.show();
    }
  };

  const handleImpressionDelete = (id) => {
    toast(
      (t) => (
        <div className="d-flex flex-column gap-2">
          <span className="fw-bold text-dark">¿Eliminar esta impresión?</span>
          <div className="d-flex justify-content-end gap-2">
            <button className="btn btn-sm btn-secondary" onClick={() => toast.dismiss(t.id)}>
              Cancelar
            </button>
            <button
              className="btn btn-sm btn-danger"
              onClick={() => {
                toast.dismiss(t.id);
                executeImpressionDelete(id);
              }}
            >
              Sí, eliminar
            </button>
          </div>
        </div>
      ),
      { duration: 5000, style: { border: '1px solid #333', padding: '16px', color: '#333' } }
    );
  };

  const executeImpressionDelete = async (id) => {
    toast
      .promise(deleteImpressions(id), {
        loading: 'Eliminando...',
        success: 'Impresión eliminada',
        error: 'Error al eliminar',
      })
      .then(() => loadImpressions());
  };

  const handleImpressionSave = (e) => {
    e.preventDefault();
    const data = {
      ...impressionFormData,
      quantity: parseInt(impressionFormData.quantity),
      priceBlackWhite: parseFloat(impressionFormData.priceBlackWhite),
      priceColor: parseFloat(impressionFormData.priceColor),
    };

    const action =
      impressionModalMode === 'create'
        ? createImpressions(data)
        : updateImpressions(impressionFormData.id, data);

    toast
      .promise(action, {
        loading: 'Guardando...',
        success: '¡Impresión guardada!',
        error: 'Error al guardar',
      })
      .then(() => {
        loadImpressions();
        impressionModalInstance?.hide();
      });
  };

  const transparentInputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white',
  };

  const tableStyle = {
    '--bs-table-bg': 'transparent',
    '--bs-table-hover-bg': 'rgba(255, 255, 255, 0.25)',
    '--bs-table-border-color': 'rgba(255, 255, 255, 0.4)',
    '--bs-table-color': 'white',
  };

  return (
    <>
      <div className="container-fluid position-relative py-4 py-md-5 px-3 px-md-4" style={{ zIndex: 1 }}>
        {/* Header con Pestañas */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h1 className="h2 fw-bold text-white ps-2 mb-3">Gestión de Catálogo</h1>
            <ul className="nav nav-pills ps-2">
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === 'products' ? 'active bg-unitec-success' : 'text-white'}`}
                  onClick={() => setActiveTab('products')}
                >
                  <i className="bi bi-box-seam me-2"></i>Productos
                </button>
              </li>
              <li className="nav-item ms-2">
                <button
                  className={`nav-link ${activeTab === 'impressions' ? 'active bg-unitec-success' : 'text-white'}`}
                  onClick={() => setActiveTab('impressions')}
                >
                  <i className="bi bi-printer me-2"></i>Impresiones
                </button>
              </li>
            </ul>
          </div>

          <button
            className="btn btn-unitec-cta"
            onClick={() => (activeTab === 'products' ? handleProductCreate() : handleImpressionCreate())}
          >
            <i className="bi bi-plus-lg me-2"></i>
            {activeTab === 'products' ? 'Añadir Producto' : 'Añadir Impresión'}
          </button>
        </div>

        {/* Contenedor de Tablas */}
        <div className="card shadow-lg border-0 bg-transparent" style={{ backdropFilter: 'blur(10px)' }}>
          <div className="card-body p-2 p-md-3">
            <div className="table-responsive">
              {activeTab === 'products' && (
                <table className="table table-hover align-middle fs-6 mb-0" style={tableStyle}>
                  <thead style={{ backgroundColor: 'rgba(255, 255, 255, 0.35)' }}>
                    <tr>
                      <th className="text-white fw-bold ps-3">ID</th>
                      <th className="text-white fw-bold">Nombre</th>
                      <th className="text-white">Descripción</th>
                      <th className="text-white">Precio</th>
                      <th className="text-white">Stock</th>
                      <th className="text-white">Fecha</th>
                      <th className="text-center text-white fw-bold" style={{ width: '70px' }}>Editar</th>
                      <th className="text-center text-white fw-bold pe-3" style={{ width: '70px' }}>Eliminar</th>
                    </tr>
                  </thead>
                  <tbody className="fw-light">
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td className="fw-bold ps-3">{p.id}</td>
                        <td>{p.name}</td>
                        <td>{p.description}</td>
                        <td>S/ {p.price.toFixed(2)}</td>
                        <td>{p.stock}</td>
                        <td>{p.productC}</td>
                        <td className="text-center">
                          <button
                            className="btn btn-outline-light btn-sm"
                            onClick={() => handleProductEdit(p.id)}
                          >
                            <i className="bi bi-pencil-square"></i>
                          </button>
                        </td>
                        <td className="text-center">
                          <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => handleProductDelete(p.id)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeTab === 'impressions' && (
                <table className="table table-hover align-middle fs-6 mb-0" style={tableStyle}>
                  <thead style={{ backgroundColor: 'rgba(255, 255, 255, 0.35)' }}>
                    <tr>
                      <th className="text-white fw-bold ps-3">ID</th>
                      <th className="text-white fw-bold">Formato</th>
                      <th className="text-white">Cantidad</th>
                      <th className="text-white">Precio B/N</th>
                      <th className="text-white">Precio Color</th>
                      <th className="text-white">Fecha Crea</th>
                      <th className="text-white text-center">Estado</th>
                      <th className="text-center text-white fw-bold" style={{ width: '70px' }}>Editar</th>
                      <th className="text-center text-white fw-bold pe-3" style={{ width: '70px' }}>Eliminar</th>
                    </tr>
                  </thead>
                  <tbody className="fw-light">
                    {impressions.map((imp) => (
                      <tr key={imp.id}>
                        <td className="fw-bold ps-3">{imp.id}</td>
                        <td>{imp.format}</td>
                        <td>{imp.quantity}</td>
                        <td>S/ {imp.priceBlackWhite?.toFixed(2)}</td>
                        <td>S/ {imp.priceColor?.toFixed(2)}</td>
                        <td>{imp.createdAt}</td>
                        <td className="text-center">
                          {imp.active ? (
                            <span className="badge bg-success">Activo</span>
                          ) : (
                            <span className="badge bg-secondary">Inactivo</span>
                          )}
                        </td>
                        <td className="text-center">
                          <button
                            className="btn btn-outline-light btn-sm"
                            onClick={() => handleImpressionEdit(imp.id)}
                          >
                            <i className="bi bi-pencil-square"></i>
                          </button>
                        </td>
                        <td className="text-center">
                          <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => handleImpressionDelete(imp.id)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* === MODAL DE PRODUCTOS === */}
      <div className="modal fade" id="productModal" tabIndex="-1" aria-hidden="true" ref={productModalRef}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content bg-dark text-white" style={{ backdropFilter: 'blur(10px)' }}>
            <form onSubmit={handleProductSave}>
              <div className="modal-header border-secondary">
                <h5 className="modal-title fw-bold">
                  {productModalMode === 'create' ? 'Nuevo Producto' : 'Editar Producto'}
                </h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="text-white-50">Nombre</label>
                  <input
                    type="text"
                    className="form-control shadow-none"
                    name="name"
                    value={productFormData.name || ''}
                    onChange={handleProductFormChange}
                    style={transparentInputStyle}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="text-white-50">Descripción</label>
                  <textarea
                    className="form-control shadow-none"
                    name="description"
                    value={productFormData.description || ''}
                    onChange={handleProductFormChange}
                    style={transparentInputStyle}
                    rows="2"
                    required
                    minLength={10}
                    maxLength={500}
                    placeholder="Mínimo 10 caracteres"
                  ></textarea>
                </div>
                <div className="row">
                  <div className="col-6 mb-3">
                    <label className="text-white-50">Precio (S/)</label>
                    <input
                      type="number"
                      className="form-control shadow-none"
                      name="price"
                      value={productFormData.price || 0}
                      onChange={handleProductFormChange}
                      style={transparentInputStyle}
                      step="0.01"
                      min="0.01"
                      required
                    />
                  </div>
                  <div className="col-6 mb-3">
                    <label className="text-white-50">Stock</label>
                    <input
                      type="number"
                      className="form-control shadow-none"
                      name="stock"
                      value={productFormData.stock || 0}
                      onChange={handleProductFormChange}
                      style={transparentInputStyle}
                      required
                    />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="text-white-50">Fecha</label>
                  <input
                    type="date"
                    className="form-control shadow-none"
                    name="productC"
                    value={productFormData.productC || ''}
                    onChange={handleProductFormChange}
                    style={transparentInputStyle}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer border-secondary">
                <button type="button" className="btn btn-outline-light" data-bs-dismiss="modal">
                  Cerrar
                </button>
                <button type="submit" className="btn btn-unitec-cta">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* === MODAL DE IMPRESIONES === */}
      <div className="modal fade" id="impressionModal" tabIndex="-1" aria-hidden="true" ref={impressionModalRef}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content bg-dark text-white" style={{ backdropFilter: 'blur(10px)' }}>
            <form onSubmit={handleImpressionSave}>
              <div className="modal-header border-secondary">
                <h5 className="modal-title fw-bold">
                  {impressionModalMode === 'create' ? 'Nueva Impresión' : 'Editar Impresión'}
                </h5>
                <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="text-white-50">Formato</label>
                  <select
                    className="form-select bg-dark text-white border-secondary shadow-none"
                    name="format"
                    value={impressionFormData.format || 'A4'}
                    onChange={handleImpressionFormChange}
                    style={{ ...transparentInputStyle, cursor: 'pointer' }}
                    required
                  >
                    {FORMAT_OPTIONS.map((format) => (
                      <option key={format} value={format}>
                        {format}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="text-white-50">Cantidad Base</label>
                  <input
                    type="number"
                    className="form-control shadow-none"
                    name="quantity"
                    value={impressionFormData.quantity || 0}
                    onChange={handleImpressionFormChange}
                    style={transparentInputStyle}
                    required
                  />
                </div>
                <div className="row">
                  <div className="col-6 mb-3">
                    <label className="text-white-50">Precio B/N (S/)</label>
                    <input
                      type="number"
                      className="form-control shadow-none"
                      name="priceBlackWhite"
                      value={impressionFormData.priceBlackWhite || 0}
                      onChange={handleImpressionFormChange}
                      style={transparentInputStyle}
                      step="0.01"
                      required
                    />
                  </div>
                  <div className="col-6 mb-3">
                    <label className="text-white-50">Precio Color (S/)</label>
                    <input
                      type="number"
                      className="form-control shadow-none"
                      name="priceColor"
                      value={impressionFormData.priceColor || 0}
                      onChange={handleImpressionFormChange}
                      style={transparentInputStyle}
                      step="0.01"
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer border-secondary">
                <button type="button" className="btn btn-outline-light" data-bs-dismiss="modal">
                  Cerrar
                </button>
                <button type="submit" className="btn btn-unitec-cta">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
