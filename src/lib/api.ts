import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ecomconnect_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !String(error.config?.url).includes('/auth/login')) {
      localStorage.removeItem('ecomconnect_token');
      window.dispatchEvent(new Event('ecomconnect:unauthorized'));
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error: unknown, fallback = 'No se pudo completar la operación.') {
  if (axios.isAxiosError(error)) return error.response?.data?.message || fallback;
  return fallback;
}

export default api;
