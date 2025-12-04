import api from '../api/axiosConfig';
const CITA_ALL_URL = 'api/citas/employee/all'; 
const CITA_URL = 'api/citas/client';

export const getAllCitas = async () => {
  const response = await api.get(CITA_ALL_URL);
  return response.data;
};

export const createOrders = async (citasData) => {
  const response = await api.post(CITA_URL, citasData);
  return response.data;
};
/*
export const updateOrders = async (id, ordersData) => {
  const response = await api.put(`${ORDERS_URL}/${id}`, ordersData);
  return response.data;
};

export const deleteOrders = async (id) => {
  await api.delete(`${ORDERS_URL}/${id}`);
};*/