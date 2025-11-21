import api from '../api/axiosConfig';
const ORDERS_URL = '/api/orders'; 

export const getAllOrders = async () => {
  const response = await api.get(ORDERS_URL);
  return response.data;
};

export const createOrders = async (ordersData) => {
  const response = await api.post(ORDERS_URL, ordersData);
  return response.data;
};

export const updateOrders = async (id, ordersData) => {
  const response = await api.put(`${ORDERS_URL}/${id}`, ordersData);
  return response.data;
};

export const deleteOrders = async (id) => {
  await api.delete(`${ORDERS_URL}/${id}`);
};

export const getOrdersId = async (id) => {
  const response = await api.get(`${ORDERS_URL}/${id}`);
  return response.data;
};