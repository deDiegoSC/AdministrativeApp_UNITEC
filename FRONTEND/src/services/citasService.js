import api from '../api/axiosConfig';

const CITA_ALL_URL = '/api/citas/employee/all'; 
const CITA_URL = '/api/citas/client';
const CITA_REJECT_URL = '/api/citas/client/reject';   
const CITA_USER_URL = '/api/citas/client/id';
const CITA_PATCH_URL = '/api/citas/edit';  
const CITA_ROL_URL = '/api/citas/employee/update'; 
const CITA_PAY_URL = '/api/citas/client/pay';

export const getAllCitas = async (filters = {}) => {
  const params = {};
  if (filters.status && filters.status !== 'ALL') {
    params.status = filters.status;
  }
  if (filters.startDate) {
    params.startDate = filters.startDate;
  }
  if (filters.endDate) {
    params.endDate = filters.endDate;
  }
  const response = await api.get(CITA_ALL_URL, { params });
  return response.data;
};

export const createCita = async (citasData) => {
  const response = await api.post(CITA_URL, citasData);
  return response.data;
};

// Actualizar Cita (Parcial)
export const updateCita = async (id, citasData) => {
  const response = await api.patch(`${CITA_PATCH_URL}/${id}`, citasData);
  return response.data;
};

// Rechazar Cita
export const deleteCita = async (id) => {
  const response = await api.put(`${CITA_REJECT_URL}/${id}`);
  return response.data;
};

// Editar estados / aprobar Cita por empleado
export const roleCita = async (id, citasData) => {
  const response = await api.put(`${CITA_ROL_URL}/${id}`, citasData);
  return response.data;
};

// Editar código de pago de Cita
export const payCita = async (id, codigoPay) => {
  const response = await api.put(`${CITA_PAY_URL}/${id}`, codigoPay);
  return response.data;
};

// Listar citas por cliente
export const getCitaUser = async (id) => {
  const response = await api.get(`${CITA_USER_URL}/${id}`);
  return response.data;
};
