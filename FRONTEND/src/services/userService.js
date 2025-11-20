import api from '../api/axiosConfig';

const USERS_URL = '/api/users';
const EMPLOYEE_URL = '/api/users/role/employee';

export const getAllUsers = async () => {
  const response = await api.get(USERS_URL);
  return response.data;
};

export const createUser = async (userData) => {
  const response = await api.post(USERS_URL, userData);
  return response.data;
};

export const updateUser = async (id, userData) => {
  const response = await api.put(`${USERS_URL}/${id}`, userData);
  return response.data;
};

export const deleteUser = async (id) => {
  await api.delete(`${USERS_URL}/${id}`);
};

export const getAllEmployee = async () => {
  const response = await api.get(EMPLOYEE_URL);
  return response.data;
}
export const createEmployee = async (employeeData) => {
  const response = await api.post(EMPLOYEE_URL, employeeData);
  return response.data;
};

export const updateEmployee = async (id, employeeData) => {
  const response = await api.put(`${EMPLOYEE_URL}/${id}`, employeeData);
  return response.data;
};

export const deleteEmployee = async (id) => {
  await api.delete(`${EMPLOYEE_URL}/${id}`);
};