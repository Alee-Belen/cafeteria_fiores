import axios from 'axios';

// Dirección de nuestra API Django
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/';

// Conexión principal con Django
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Agregar automáticamente el token a cada petición
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Renovar el token cuando expire
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const solicitudOriginal = error.config;

    if (
      error.response?.status === 401 &&
      !solicitudOriginal._retry &&
      !solicitudOriginal.url.includes('auth/login/') &&
      !solicitudOriginal.url.includes('auth/refresh/')
    ) {
      solicitudOriginal._retry = true;

      const refresh = localStorage.getItem('refresh');

      if (refresh) {
        try {
          const respuesta = await axios.post(
            `${API_URL}auth/refresh/`,
            { refresh }
          );

          const nuevoToken = respuesta.data.access;

          localStorage.setItem('access', nuevoToken);

          solicitudOriginal.headers.Authorization =
            `Bearer ${nuevoToken}`;

          return api(solicitudOriginal);

        } catch (errorRefresh) {
          localStorage.removeItem('access');
          localStorage.removeItem('refresh');
          window.location.href = '/login';

          return Promise.reject(errorRefresh);
        }
      }

      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default api;
