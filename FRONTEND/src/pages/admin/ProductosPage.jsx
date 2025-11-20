import React, { useState, useEffect, useRef } from 'react';
import { getAllProducts, createProduct, updateProduct, deleteProduct } from '../../services/productService';
import toast from 'react-hot-toast';

const emptyForm = {
  id: null,
  name: '',
  description: '', // Antes era 'descripcion'
  price: 0,
  stock: 0,
  productC: ''     // Antes era 'producC'
  // Nota: No incluimos 'port' aquí porque no lo editamos
};
export default function ProductosPage() {
  const [products, setProducts] = useState([]);
  const modalRef = useRef(null);
  const [modalInstance, setModalInstance] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [modalMode, setModalMode] = useState('create');

  useEffect(() => {
    if (modalRef.current) {
      const modal = new window.bootstrap.Modal(modalRef.current);
      setModalInstance(modal);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await getAllProducts();
      setProducts(data);
    } catch (error) {
      console.error("Error cargando productos:", error);
      toast.error("Error al cargar la lista de productos.");
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreate = () => {
    setModalMode('create');
    const today = new Date().toISOString().split('T')[0];
    // Usamos 'productC'
    setFormData({ ...emptyForm, productC: today });
    if (modalInstance) modalInstance.show();
  };

  const handleEdit = (productId) => {
    const product = products.find(p => p.id === productId);
    if (product && modalInstance) {
      setModalMode('edit');
      // Al editar, cargamos todos los datos del producto en el formulario
      setFormData(product);
      modalInstance.show();
    }
  };

  const handleDelete = (productId) => {
    // Mostramos un toast personalizado
    toast((t) => (
      <div className="d-flex flex-column gap-2">
        <span className="fw-bold text-white">
          ¿Estás seguro de eliminar este producto?
        </span>
        <div className="d-flex justify-content-end gap-2">
          {/* Botón Cancelar: Solo cierra el toast */}
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => toast.dismiss(t.id)}
          >
            Cancelar
          </button>

          {/* Botón Eliminar: Ejecuta la acción y cierra el toast */}
          <button
            className="btn btn-sm btn-danger"
            onClick={() => {
              toast.dismiss(t.id); // Cierra el toast de pregunta
              executeDelete(productId); // Llama a la función real de borrado
            }}
          >
            Sí, eliminar
          </button>
        </div>
      </div>
    ), {
      duration: 5000, // Se queda 5 segundos esperando respuesta
      style: {
        border: '1px solid #333',
        padding: '16px',
        color: '#333',
      },
    });
  };

  // --- 2. FUNCIÓN QUE EJECUTA EL BORRADO (LÓGICA) ---
  const executeDelete = async (productId) => {
    // Aquí llamamos al servicio 'deleteProduct'
    const deletePromise = deleteProduct(productId);

    toast.promise(deletePromise, {
      loading: 'Eliminando...',
      success: 'Producto eliminado correctamente',
      error: 'Error al eliminar el producto',
    })
      .then(() => {
        loadProducts(); // Recargamos la tabla si tuvo éxito
      })
      .catch((err) => console.error("Error delete:", err));
  };

  const handleSave = (e) => { // Quitamos 'async' aquí porque usaremos promesas
    e.preventDefault();

    const dataToSend = {
      name: formData.name,
      description: formData.description,
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock),
      productC: formData.productC
    };

    // 1. Definimos la acción (Promesa) según el modo
    // NO usamos 'await' aquí para que toast pueda rastrear el estado (loading/success)
    const saveAction = modalMode === 'create'
      ? createProduct(dataToSend)
      : updateProduct(formData.id, dataToSend);

    // 2. Pasamos la acción al toast
    toast.promise(saveAction, {
      loading: 'Guardando...',
      success: modalMode === 'create' ? 'Producto creado con éxito!' : 'Producto actualizado!',
      error: 'Error al guardar el producto.',
    })
      .then(() => {
        // 3. Bloque .then(): Se ejecuta SOLO si el backend responde bien (200 OK)
        loadProducts(); // Recargamos la tabla
        if (modalInstance) modalInstance.hide(); // Cerramos modal
        setFormData(emptyForm); // Limpiamos
      })
      .catch((error) => {
        // 4. Bloque .catch(): Solo para loguear en consola, el toast ya mostró el error visualmente
        console.error("Error en la operación:", error);
      });
  };

  const transparentInputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: 'white'
  };

  return (
    <>
      <div className="container-fluid position-relative py-5" style={{ zIndex: 1 }}>
        <div className="d-flex justify-content-between align-items-center mb-4 text-white">
          <h1 className="h2 fw-bold ps-3">Gestión de Productos</h1>
          <button className="btn btn-unitec-success me-3" onClick={handleCreate}>Añadir Producto</button>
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
                  <th className="text-white fw-bold fs-4" style={{ width: '50px' }}>ID</th>
                  <th className="text-white fw-bold fs-4" style={{ width: '15%' }}>Nombre</th>
                  <th className="text-white" style={{ width: '35%' }}>Descripción</th>
                  <th className="text-white">Precio</th>
                  <th className="text-white text-center ">Stock</th>
                  <th className="text-white text-center">Fecha</th>
                  {/* Opcional: Si quieres ver el puerto solo para debug, descomenta esto */}
                  {/* <th className="text-white-50" style={{fontSize:'0.8rem'}}>Puerto</th> */}
                  <th className="text-center text-white fw-bold" style={{ width: '60px' }}>Editar</th>
                  <th className="text-center text-white fw-bold" style={{ width: '60px' }}>Eliminar</th>
                </tr>
              </thead>
              <tbody className='fw-light fs-5'>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td className="fw-bold">{product.id}</td>
                    <td>{product.name}</td>
                    <td>{product.description}</td>
                    <td>S/ {product.price.toFixed(2)}</td>
                    <td className='text-center'>{product.stock}</td>
                    <td className='text-center'>{product.productC}</td>
                    {/* Opcional: Mostrar puerto */}
                    {/* <td className="text-white-50 small">{product.port}</td> */}
                    <td className="text-center">
                      <button className="btn btn-outline-light btn-sm" onClick={() => handleEdit(product.id)}>
                        <i className="bi bi-pencil-square"></i>
                      </button>
                    </td>
                    <td className="text-center">
                      <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(product.id)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="modal fade" id="productModal" tabIndex="-1" aria-hidden="true" ref={modalRef}>
        <div className="modal-dialog">
          <div className="modal-content bg-dark text-white">
            <form onSubmit={handleSave}>
              <div className="modal-header">
                <h5 className="modal-title fw-bold">{modalMode === 'create' ? 'Añadir Producto' : 'Editar Producto'}</h5>
                <button type="button"
                  className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>

              <div className="modal-body">

                {modalMode === 'edit' && (
                  <div className="mb-3">
                    <label className="form-label text-white-50">ID</label>
                    <input
                      type="text"
                      className="form-control shadow-none"
                      value={formData.id || ''}
                      readOnly
                      disabled
                      style={{ ...transparentInputStyle, opacity: 0.6, cursor: 'not-allowed' }}
                    />
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label text-white-50">Nombre</label>
                  <input
                    type="text"
                    className="form-control shadow-none"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    style={transparentInputStyle}
                    required />
                </div>

                <div className="mb-3">
                  <label className="form-label text-white-50">Descripción</label>
                  {/* OJO: name="description" para coincidir con el backend */}
                  <textarea
                    className="form-control shadow-none"
                    name="description"
                    value={formData.description}
                    onChange={handleFormChange}
                    style={transparentInputStyle}
                    rows="2"></textarea>
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Precio (S/)</label>
                    <input
                      type="number"
                      className="form-control shadow-none"
                      name="price"
                      value={formData.price}
                      onChange={handleFormChange}
                      style={transparentInputStyle}
                      step="0.01"
                      min="0"
                      required />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white-50">Stock</label>
                    <input type="number" className="form-control shadow-none" name="stock" value={formData.stock} onChange={handleFormChange} style={transparentInputStyle} min="0" required />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label text-white-50">Fecha</label>
                  {/* OJO: name="productC" para coincidir con el backend */}
                  <input type="date" className="form-control shadow-none" name="productC" value={formData.productC} onChange={handleFormChange} style={transparentInputStyle} required />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline-light" data-bs-dismiss="modal">Cerrar</button>
                <button type="submit" className="btn btn-unitec-cta">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}