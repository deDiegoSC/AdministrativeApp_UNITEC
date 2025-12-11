import api from '../api/axiosConfig';

const USERS_URL = '/api/users/role/USER';
const EDITUSER_URL = '/api/users'
const EMPLOYEE_URL = '/api/users/employees';
const USERS_EMAIL_URL = '/api/users/email';

export const getAllUsers = async () => {
  const response = await api.get(USERS_URL);
  return response.data;
};

export const createUser = async (userData) => {
  const response = await api.post(EDITUSER_URL, userData);
  return response.data;
};

export const updateUser = async (id, userData) => {
  const response = await api.put(`${EDITUSER_URL}/${id}`, userData);
  return response.data;
};

export const deleteUser = async (id) => {
  await api.delete(`${EDITUSER_URL}/${id}`);
};

export const getAllEmployee = async () => {
  const response = await api.get(EMPLOYEE_URL);
  return response.data;
}
export const getUserId = async (id) => {
  const response = await api.get(`${EDITUSER_URL}/${id}`);
  return response.data;
};
export const getUserEmail = async (email) => {
  const response = await api.get(`${USERS_EMAIL_URL}/${email}`);
  return response.data;
};