import React, { createContext, useState, useContext, useEffect } from 'react';
import { loginService } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Función auxiliar para limpiar el rol (Quitar 'ROLE_')
  const cleanRole = (role) => {
    if (!role) return '';
    // Convertimos a string por seguridad y reemplazamos
    return String(role).replace('ROLE_', '');
  };

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        // ✨ CORRECCIÓN: Limpiamos el rol al cargar desde localStorage
        // Esto arregla el problema si tenías datos antiguos guardados
        parsedUser.role = cleanRole(parsedUser.role);
        
        setUser(parsedUser);
        setIsAuthenticated(true);
      } catch (e) {
        console.error("Error parsing user from storage", e);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const data = await loginService({ email, password });
      
      localStorage.setItem('token', data.token);
      
      // --- PROCESAMIENTO DE ROLES ROBUSTO ---
      console.log("Datos recibidos del Backend:", data); // Para depuración en consola

      let roleName = 'USER'; 

      // Caso 1: Viene como lista de roles
      if (data.roles && Array.isArray(data.roles) && data.roles.length > 0) {
          const rawRole = data.roles[0]; // Tomamos el primero
          
          // Buscamos el string del rol en las propiedades comunes de Spring Security
          const roleString = typeof rawRole === 'object' 
            ? (rawRole.name || rawRole.authority || rawRole.role) 
            : rawRole;
            
          roleName = cleanRole(roleString);
      } 
      // Caso 2: Viene como propiedad simple
      else if (data.role) {
          roleName = cleanRole(data.role);
      }

      const userData = { 
        email: data.email, 
        name: data.name,
        role: roleName // Ahora será "USER", "ADMIN" o "BOSS"
      };
      
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      setIsAuthenticated(true);
      
      return roleName; 

    } catch (error) {
      console.error("Error de login:", error);
      throw error;
    }
  };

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