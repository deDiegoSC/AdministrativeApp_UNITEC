import api from '../api/axiosConfig';

const USERS_URL = '/api/users/role/USER';
const EDITUSER_URL = '/api/users'
const EDITUSER_PATCH_URL = '/api/users/profile'
const EMPLOYEE_URL = '/api/users/employees';
const USERS_EMAIL_URL = '/api/users/email';
const CREATE_USER = 'api/users/register';

//lista todos los usuario Clietnes
export const getAllUsers = async () => {
  const response = await api.get(USERS_URL);
  return response.data;
};
// crea cualquier usuario
export const createUser = async (userData) => {
  const response = await api.post(EDITUSER_URL, userData);
  return response.data;
};
// crea cualquier usuario
export const createUserPublic = async (userData) => {
  const response = await api.post(CREATE_USER, userData);
  return response.data;
};


//edita cualquier usuario
export const updateUser = async (id, userData) => {
  const response = await api.put(`${EDITUSER_URL}/${id}`, userData);
  return response.data;
};
//editar usuario con patch
export const updateUserPatch = async (id, userData) => {
  const response = await api.patch(`${EDITUSER_PATCH_URL}/${id}`, userData);
  return response.data;
};
//elimina usuarios por id
export const deleteUser = async (id) => {
  await api.delete(`${EDITUSER_URL}/${id}`);
};

//lista todos los trabajadores
export const getAllEmployee = async () => {
  const response = await api.get(EMPLOYEE_URL);
  return response.data;
}
//busca usuario por id
export const getUserId = async (id) => {
  const response = await api.get(`${EDITUSER_URL}/${id}`);
  return response.data;
};
//busca por email
export const getUserEmail = async (email) => {
  const response = await api.get(`${USERS_EMAIL_URL}/${email}`);
  return response.data;
};