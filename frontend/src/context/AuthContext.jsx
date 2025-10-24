import React, { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); 
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Erro ao parsear usuário do localStorage:", e);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  // Função de login
  const login = async (email, password) => {
    setError(null);
    setLoading(true);

    try {
      const response = await api.post('/users/login', { email, password });
      const data = response.data;

      if (data.twoFactorRequired) {
        // Redireciona para página 2FA com tempToken e email
        navigate('/2fa', { state: { email, tempToken: data.tempToken } });
      } else {
        // Login normal
        localStorage.setItem('user', JSON.stringify(data));
        setUser(data);

        if (data.role === 'admin') navigate('/admin/users', { replace: true });
        else navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Email ou senha inválidos!';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  // Função de verificação 2FA
  const verify2FA = async (email, code, tempToken) => {
    setError(null);
    setLoading(true);

    try {
      const response = await api.post('/users/2fa/verify-login', { email, code, tempToken });
      const data = response.data;

      // Salva token final e dados do usuário
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);

      if (data.role === 'admin') navigate('/admin/users', { replace: true });
      else navigate('/dashboard', { replace: true });

    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Código inválido!';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setError(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout, verify2FA }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
