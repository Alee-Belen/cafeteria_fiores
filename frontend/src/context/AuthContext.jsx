
import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

// Crear el contexto de autenticación
const AuthContext = createContext();

// Proveedor que comparte la sesión con toda la aplicación
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Consultar los datos del usuario conectado
  const cargarUsuario = async () => {
    try {
      const respuesta = await api.get('me/');
      setUsuario(respuesta.data);
    } catch (error) {
      setUsuario(null);
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
    } finally {
      setCargando(false);
    }
  };

  // Comprobar si ya existe una sesión guardada
  useEffect(() => {
    const token = localStorage.getItem('access');

    if (token) {
      cargarUsuario();
    } else {
      setCargando(false);
    }
  }, []);

  // Iniciar sesión
  const login = async (username, password) => {
    const respuesta = await api.post('auth/login/', {
      username,
      password,
    });

    localStorage.setItem('access', respuesta.data.access);
    localStorage.setItem('refresh', respuesta.data.refresh);

    const usuarioRespuesta = await api.get('me/');

    setUsuario(usuarioRespuesta.data);

    return usuarioRespuesta.data;
  };

  // Cerrar sesión
  const logout = () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    setUsuario(null);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        cargando,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook para utilizar la autenticación
export function useAuth() {
  return useContext(AuthContext);
}
