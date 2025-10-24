import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { Link, NavLink } from 'react-router-dom';
import api from '../services/api.js';
import NotificationPanel from './NotificationPanel.jsx'; // Certifique-se que este componente está estilizado para tema claro

const Navbar = () => {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const panelRef = useRef(null);

  // Buscar notificações (lógica existente)
  useEffect(() => {
    if (!user) return;
    const fetchNotifications = async () => {
      try {
        const response = await api.get('/notifications');
        const unread = response.data.filter(n => !n.isRead);
        setNotifications(response.data);
        setUnreadCount(unread.length);
      } catch (error) {
        console.error('Falha ao buscar notificações:', error);
      }
    };
    fetchNotifications();
    const intervalId = setInterval(fetchNotifications, 30000);
    return () => clearInterval(intervalId);
  }, [user]);

  // Fechar painel ao clicar fora (lógica existente)
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target) && !e.target.closest('button[aria-label="Ver notificações"]')) {
         setIsPanelOpen(false);
       }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [panelRef]);

  // Abrir painel e marcar como lidas (lógica existente)
  const handleBellClick = async () => {
    const newPanelState = !isPanelOpen;
    setIsPanelOpen(newPanelState);
    if (unreadCount > 0 && newPanelState) {
      try {
        await api.put('/notifications/mark-as-read');
        setUnreadCount(0);
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      } catch (error) {
        console.error('Falha ao marcar notificações como lidas:', error);
      }
    }
  };

  return (
    <motion.nav
      initial={{ opacity: 0, y: -15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      // --- ESTILO LIGHT SUAVE APLICADO ---
      className="w-full bg-white border-b border-gray-200 shadow-md fixed top-0 z-40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* --- LOGO E LINKS --- */}
          <div className="flex items-center space-x-8">
            <Link to="/dashboard" className="flex-shrink-0">
              <img className="h-20 w-auto" src="/logo.png" alt="Sistema OS Logo" />
            </Link>

            {/* Links de Navegação com Estilo Light */}
            <div className="hidden md:flex md:space-x-8 h-full">
              <NavLink
                to="/dashboard"
                end // Garante match exato
                className={({ isActive }) =>
                  `inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200
                  ${isActive
                    ? 'border-blue-600 text-blue-600 font-semibold' // Ativo: Azul
                    : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'}` // Inativo: Cinza
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/historico"
                className={({ isActive }) =>
                  `inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200
                  ${isActive
                    ? 'border-blue-600 text-blue-600 font-semibold' // Ativo: Azul
                    : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'}` // Inativo: Cinza
                }
              >
                Histórico
              </NavLink>

              {/* ============================================== */}
              {/* NOVO LINK CONDICIONAL PARA ADMIN ADICIONADO */}
              {/* ============================================== */}
              {user && user.role === 'admin' && (
                <NavLink
                  to="/admin/users" // Link para a página de gerenciamento
                  className={({ isActive }) =>
                    `inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200
                    ${isActive
                      ? 'border-purple-600 text-purple-600 font-semibold' // Cor roxa para Admin ativo
                      : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'}` // Inativo: Cinza
                  }
                >
                  Admin Usuários
                </NavLink>
              )}
              {/* ============================================== */}
              {/* FIM DO NOVO LINK */}
              {/* ============================================== */}

            </div>
          </div>

          {/* --- USUÁRIO, NOTIFICAÇÕES E LOGOUT --- */}
          {user && (
            <div className="flex items-center space-x-6 relative">
              {/* Nome do Usuário */}
              <span className="hidden sm:block text-gray-600">
                Olá, <span className="font-medium text-gray-900">{user.name}</span>
                 {/* Mostra o Papel (opcional) */}
                 <span className="ml-2 text-xs text-gray-500">({user.role})</span>
              </span>

              {/* Ícone de sino */}
              <div className="relative" ref={panelRef}>
                 <motion.button
                   whileHover={{ scale: 1.1 }}
                   whileTap={{ scale: 0.95 }}
                   onClick={handleBellClick}
                   aria-label="Ver notificações"
                   className="relative p-2 text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded-full hover:bg-gray-100 transition-colors"
                 >
                   <span className="sr-only">Ver notificações</span>
                   <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                   </svg>
                   {unreadCount > 0 && (
                     <span className="absolute top-1 right-1 flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span></span>
                   )}
                 </motion.button>
                 {/* Estilizar NotificationPanel para tema claro! */}
                 {isPanelOpen && <NotificationPanel notifications={notifications} onClose={() => setIsPanelOpen(false)} />}
              </div>

              {/* Botão de sair */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                onClick={logout}
                className="px-3 py-1 text-sm font-medium text-red-600 border border-red-500 rounded-md hover:bg-red-50 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
              >
                Sair
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;