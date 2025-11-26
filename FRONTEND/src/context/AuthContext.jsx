import React, { createContext, useState, useContext, useEffect } from 'react';
import { loginService } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Al cargar la página (F5), verificamos si ya había sesión
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  // --- FUNCIÓN DE LOGIN ---
  const login = async (email, password) => {
    try {
      // 1. Pedimos el token al backend
      const data = await loginService({ email, password });
      
      // 2. Guardamos el Token (La llave maestra)
      localStorage.setItem('token', data.token);
      
      // 3. Preparamos los datos del usuario para guardar
      // IMPORTANTE: Asegúrate de que 'data.role' venga del backend. 
      // Si viene como lista 'data.roles', toma el primero o procésalo.
      const userData = { 
        email: data.email, 
        // Si tu backend devuelve una lista de roles, tomamos el nombre del primero, sino el rol directo
        role: Array.isArray(data.roles) ? data.roles[0].name : data.role 
      };
      
      localStorage.setItem('user', JSON.stringify(userData));

      // 4. Actualizamos el estado de la app
      setUser(userData);
      setIsAuthenticated(true);
      
      // Devolvemos el rol para saber a dónde redirigir
      return userData.role; 

    } catch (error) {
      console.error("Error de login:", error);
      throw error;
    }
  };

  // --- FUNCIÓN DE LOGOUT ---
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};