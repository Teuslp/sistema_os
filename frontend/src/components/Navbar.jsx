import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Link, NavLink } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();

  // Estilos para o NavLink ativo
  const activeLinkStyle = {
    color: '#2563EB', // blue-600
    borderBottom: '2px solid #2563EB'
  };

  return (
    <nav className="w-full bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Lado Esquerdo: Logo e Navegação Principal */}
          <div className="flex items-center space-x-8">
            <Link to="/dashboard" className="text-xl font-bold text-blue-600 flex-shrink-0">
              Sistema OS
            </Link>
            {/* Links de Navegação */}
            <div className="hidden md:flex md:space-x-8">
              <NavLink 
                to="/dashboard" 
                className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium"
                style={({ isActive }) => isActive ? activeLinkStyle : undefined}
              >
                Dashboard
              </NavLink>
              <NavLink 
                to="/historico" 
                className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium"
                style={({ isActive }) => isActive ? activeLinkStyle : undefined}
              >
                Histórico
              </NavLink>
            </div>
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