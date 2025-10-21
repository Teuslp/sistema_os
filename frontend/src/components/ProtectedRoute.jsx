import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = () => {
  // Obter 'user' E 'loading' do hook
  const { user, loading } = useAuth();

  // 1. Se estivermos carregando, mostre uma tela de espera
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0f0f0f] text-gray-400">
        Carregando...
      </div>
    );
  }

  // 2. Se o carregamento terminou E não há usuário, redirecione
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 3. Se o carregamento terminou E há usuário, renderize a rota
  return <Outlet />;
};

export default ProtectedRoute;