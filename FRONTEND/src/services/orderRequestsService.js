import api from '../api/axiosConfig';
const ORDERS_URL = '/api/orders/requests'; 
const ORDERS_STATUS_URL = '/api/orders/requests/status';
const ORDERS_USER_URL= '/api/orders/requests/client';

export const getAllOrdersRequests = async () => {
  const response = await api.get(ORDERS_URL);
  return response.data;
};

export const createOrdersRequests = async (ordersData) => {
  const response = await api.post(ORDERS_URL, ordersData);
  return response.data;
};

export const updateOrdersRequests = async (id, ordersData) => {
  const response = await api.put(`${ORDERS_URL}/${id}`, ordersData);
  return response.data;
};

export const deleteOrdersRequests = async (id) => {
  await api.delete(`${ORDERS_URL}/${id}`);
};

export const updateOrdersRequestsStatus = async (id, ordersStatus) => {
  const response = await api.put(`${ORDERS_STATUS_URL}/${id}`, ordersStatus);
  return response.data;
};

export const getUserOrdersRequests = async (id) => {
  const response = await api.get(`${ORDERS_USER_URL}/${id}`);
  return response.data;
};