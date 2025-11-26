import api from '../api/axiosConfig';

// 👇 Ajusta esta ruta según tu backend
const LOGIN_URL = '/api/auth/login'; 

export const loginService = async (credentials) => {
  // credentials es: { email: "...", password: "..." }
  const response = await api.post(LOGIN_URL, credentials);
  
  // El backend te devuelve: { token, email, role, expiration }
  return response.data; 
};