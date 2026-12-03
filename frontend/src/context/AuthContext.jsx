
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
  try {
    console.log('Paso 1: Enviando credenciales...');

    const respuesta = await api.post('auth/login/', {
      username,
      password,
    });

    console.log('Paso 2: Tokens recibidos correctamente');

    localStorage.setItem('access', respuesta.data.access);
    localStorage.setItem('refresh', respuesta.data.refresh);

    console.log('Paso 3: Consultando datos del usuario...');

    const usuarioRespuesta = await api.get('me/');

    console.log('Paso 4: Usuario recibido:', usuarioRespuesta.data);

    setUsuario(usuarioRespuesta.data);

    return usuarioRespuesta.data;

  } catch (error) {
    console.error('Error en AuthContext:', error);
    console.error('Respuesta:', error.response?.data);
    console.error('Estado:', error.response?.status);

    throw error;
  }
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
