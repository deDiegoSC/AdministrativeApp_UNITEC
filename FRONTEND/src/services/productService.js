import api from '../api/axiosConfig';

// 👇 AJUSTA ESTA RUTA SEGÚN TU GATEWAY
// Ejemplo con prefijo: '/ms-productos/api/productos'
// Ejemplo directo: '/api/productos'
const PRODUCT_URL = '/api/products'; 
const IMPRESSIONS_URL = '/api/products/impressions';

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

export const getAllImpressions = async () => {
  const response = await api.get(IMPRESSIONS_URL);
  return response.data;
};

export const createImpressions = async (impressionsData) => {
  const response = await api.post(IMPRESSIONS_URL, impressionsData);
  return response.data;
};

export const updateImpressions = async (id, impressionsData) => {
  const response = await api.put(`${IMPRESSIONS_URL}/${id}`, impressionsData);
  return response.data;
};

export const deleteImpressions = async (id) => {
  await api.delete(`${IMPRESSIONS_URL}/${id}`);
};