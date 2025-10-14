import React, { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

// 1. Cria o Contexto
const AuthContext = createContext(null);

// 2. Cria o Provedor do Contexto
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // Efeito para carregar o usuário do localStorage ao iniciar a aplicação
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Função de Login
  const login = async (email, password) => {
    try {
      const response = await api.post('/users/login', { email, password });
      if (response.data) {
        // Salva o usuário no localStorage
        localStorage.setItem('user', JSON.stringify(response.data));
        // Atualiza o estado da aplicação
        setUser(response.data);
        // Redireciona para o dashboard
        navigate('/dashboard');
      }
    } catch (error) {
      console.error("Falha no login", error);
      // Aqui você poderia definir uma mensagem de erro para exibir na tela
      alert('Email ou senha inválidos!');
    }
  };

  // Função de Logout
  const logout = () => {
    // Limpa o localStorage
    localStorage.removeItem('user');
    // Limpa o estado
    setUser(null);
    // Redireciona para a página de login
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// 3. Cria um Hook customizado para facilitar o uso do contexto
export const useAuth = () => {
  return useContext(AuthContext);
};