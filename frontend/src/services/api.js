import axios from 'axios';

// Cria uma instância do Axios com a URL base do nosso backend
const api = axios.create({
  baseURL: 'http://localhost:5000/api', // Verifique se a porta está correta
});

// Isso é chamado de "Interceptor". É uma função que intercepta TODAS as requisições
// antes de elas serem enviadas. É o lugar perfeito para adicionar nosso token.
api.interceptors.request.use(
  (config) => {
    // 1. Pega os dados do usuário do localStorage (onde salvaremos após o login)
    const user = JSON.parse(localStorage.getItem('user'));

    // 2. Se o usuário e o token existirem, adiciona o cabeçalho de autorização
    if (user && user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }

    // 3. Retorna a configuração da requisição para que ela possa continuar
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;