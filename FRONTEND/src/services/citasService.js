import api from '../api/axiosConfig';

const CITA_ALL_URL = 'api/citas/employee/all'; 
const CITA_URL = 'api/citas/client';
const BASE_CITA_URL = 'api/citas/employee/update';   

export const getAllCitas = async () => {
  const response = await api.get(CITA_ALL_URL);
  return response.data;
};

export const createCita = async (citasData) => {
  const response = await api.post(CITA_URL, citasData);
  return response.data;
};
// Actualizar Cita (Añadido)
export const updateCita = async (id, citasData) => {
  const response = await api.put(`${BASE_CITA_URL}/${id}`, citasData);
  return response.data;
};

// Eliminar Cita (Añadido)
export const deleteCita = async (id) => {
  await api.delete(`${BASE_CITA_URL}/${id}`);
  return response.data;
};

export const updateCitasStatus = async (id, ordersStatus) => {
  const response = await api.put(`${ORDERS_STATUS_URL}/${id}`, ordersStatus);
  return response.data;
};
