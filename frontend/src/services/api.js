import axios from 'axios';

// 1. Define a baseURL a partir das variáveis de ambiente
export const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Cria a instância do Axios
const api = axios.create({
  baseURL: baseURL,
});

api.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;