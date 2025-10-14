import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = () => {
  const { user } = useAuth();

  if (!user) {
    // Se não houver usuário logado, redireciona para /login
    return <Navigate to="/login" replace />;
  }

  // Se o usuário estiver logado, renderiza o conteúdo da rota filha
  return <Outlet />;
};

export default ProtectedRoute;