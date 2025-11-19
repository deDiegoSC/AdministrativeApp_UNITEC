import api from '../api/axiosConfig';

// 👇 AJUSTA ESTA RUTA SEGÚN TU GATEWAY
// Ejemplo con prefijo: '/ms-productos/api/productos'
// Ejemplo directo: '/api/productos'
const PRODUCT_URL = '/api/products'; 

export const getAllProducts = async () => {
  const response = await api.get(PRODUCT_URL);
  return response.data;
};

export const createProduct = async (productData) => {
  const response = await api.post(PRODUCT_URL, productData);
  return response.data;
};

export const updateProduct = async (id, productData) => {
  const response = await api.put(`${PRODUCT_URL}/${id}`, productData);
  return response.data;
};

export const deleteProduct = async (id) => {
  await api.delete(`${PRODUCT_URL}/${id}`);
};