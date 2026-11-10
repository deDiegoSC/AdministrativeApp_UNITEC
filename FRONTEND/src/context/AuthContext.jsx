import React, { createContext, useState, useContext, useEffect } from 'react';
import { loginService } from '../services/authService';
import { getUserEmail, getUserId } from '../services/userService';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Función auxiliar para limpiar el rol (Quitar 'ROLE_')
  const cleanRole = (role) => {
    if (!role) return '';
    return String(role).replace('ROLE_', '');
  };

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        parsedUser.role = cleanRole(parsedUser.role);

        setUser(parsedUser);
        setIsAuthenticated(true);

        // Si la sesión guardada no tenía el nombre o estado enabled actualizado, lo consultamos al backend
        if (parsedUser.email && (!parsedUser.name || parsedUser.enabled === undefined)) {
          getUserEmail(parsedUser.email)
            .then((freshUser) => {
              if (freshUser) {
                const updated = {
                  ...parsedUser,
                  id: freshUser.id ?? parsedUser.id,
                  name: freshUser.name || parsedUser.name,
                  enabled: freshUser.enabled ?? true,
                };
                localStorage.setItem('user', JSON.stringify(updated));
                setUser(updated);
              }
            })
            .catch(() => {});
        }
      } catch (e) {
        console.error('Error parsing user from storage', e);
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

      console.log('Datos recibidos del Backend:', data);

      let roleName = 'USER';

      if (data.roles && Array.isArray(data.roles) && data.roles.length > 0) {
        const rawRole = data.roles[0];
        const roleString =
          typeof rawRole === 'object'
            ? rawRole.name || rawRole.authority || rawRole.role
            : rawRole;

        roleName = cleanRole(roleString);
      } else if (data.role) {
        roleName = cleanRole(data.role);
      }

      let userName = data.name;
      let userEnabled = data.enabled ?? true;
      let userId = data.id;

      // Fallback por si auth-service no incluyó el nombre en la respuesta
      if (!userName && data.email) {
        try {
          const profile = userId ? await getUserId(userId) : await getUserEmail(data.email);
          if (profile) {
            userName = profile.name;
            userEnabled = profile.enabled ?? true;
            userId = profile.id ?? userId;
          }
        } catch (err) {
          console.warn('No se pudo obtener perfil adicional:', err);
        }
      }

      const userData = {
        id: userId,
        email: data.email,
        name: userName || data.email,
        enabled: userEnabled,
        role: roleName,
      };

      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      setIsAuthenticated(true);

      return roleName;
    } catch (error) {
      console.error('Error de login:', error);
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
