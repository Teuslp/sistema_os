import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    // 'w-full' -> Largura total
    // 'bg-white' -> Fundo branco
    // 'shadow-md' -> Sombra sutil
    <nav className="w-full bg-white shadow-md">
      {/* 'max-w-7xl' -> Largura máxima para telas grandes
          'mx-auto' -> Centraliza horizontalmente
          'px-4 sm:px-6 lg:px-8' -> Padding horizontal responsivo */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 'flex items-center justify-between' -> Cria o layout flexbox
            'h-16' -> Altura fixa */}
        <div className="flex items-center justify-between h-16">
          {/* Lado Esquerdo: Logo/Título */}
          <div className="flex-shrink-0">
            <Link to="/dashboard" className="text-xl font-bold text-blue-600">
              Sistema OS
            </Link>
          </div>

          {/* Lado Direito: Informações do Usuário e Botão Sair */}
          {user && (
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">
                Olá, <span className="font-medium">{user.name}</span>
              </span>
              <button
                onClick={logout}
                className="px-3 py-1 text-sm font-medium text-white bg-red-500 rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
              >
                Sair
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;