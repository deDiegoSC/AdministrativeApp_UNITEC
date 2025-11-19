import api from '../api/axiosConfig';

const USERS_URL = '/api/users'; 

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