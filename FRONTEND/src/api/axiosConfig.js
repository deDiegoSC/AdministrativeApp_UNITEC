import axios from 'axios';

const BASE_URL = 'http://localhost:8090';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
// --- INTERCEPTOR (LA MAGIA) ---
// Antes de que salga cualquier petición, Axios ejecuta esto:
api.interceptors.request.use(
  (config) => {
    // 1. Busca el token en el "bolsillo" (localStorage)
    const token = localStorage.getItem('token');
    
    // 2. Si existe, se lo pega a la petición como un pase VIP
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;