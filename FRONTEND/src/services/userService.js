import api from '../api/axiosConfig';

const USERS_URL = '/api/users/role/USER';
const EDITUSER_URL = '/api/users';
const EDITUSER_PATCH_URL = '/api/users/profile';
const EMPLOYEE_URL = '/api/users/employees';
const USERS_EMAIL_URL = '/api/users/email';
const CREATE_USER = '/api/users/register';
const VERIFY_EMAIL_URL = '/api/users/verify-email';
const RESEND_VERIFICATION_URL = '/api/users/resend-verification';

// lista todos los usuarios Clientes
export const getAllUsers = async () => {
  const response = await api.get(USERS_URL);
  return response.data;
};

// crea cualquier usuario (desde panel Admin)
export const createUser = async (userData) => {
  const response = await api.post(EDITUSER_URL, userData);
  return response.data;
};

// registro público de usuario (envía email de verificación)
export const createUserPublic = async (userData) => {
  const response = await api.post(CREATE_USER, userData);
  return response.data;
};

// verifica el correo mediante el token enviado al email
export const verifyEmail = async (token) => {
  const response = await api.get(VERIFY_EMAIL_URL, {
    params: { token },
  });
  return response.data;
};

// reenvía el correo de verificación
export const resendVerificationEmail = async (email) => {
  const response = await api.post(RESEND_VERIFICATION_URL, { email });
  return response.data;
};

// edita cualquier usuario
export const updateUser = async (id, userData) => {
  const response = await api.put(`${EDITUSER_URL}/${id}`, userData);
  return response.data;
};

// editar usuario con patch
export const updateUserPatch = async (id, userData) => {
  const response = await api.patch(`${EDITUSER_PATCH_URL}/${id}`, userData);
  return response.data;
};

// elimina usuarios por id
export const deleteUser = async (id) => {
  await api.delete(`${EDITUSER_URL}/${id}`);
};

// lista todos los trabajadores
export const getAllEmployee = async () => {
  const response = await api.get(EMPLOYEE_URL);
  return response.data;
};

// busca usuario por id
export const getUserId = async (id) => {
  const response = await api.get(`${EDITUSER_URL}/${id}`);
  return response.data;
};

// busca por email
export const getUserEmail = async (email) => {
  const response = await api.get(`${USERS_EMAIL_URL}/${email}`);
  return response.data;
};
