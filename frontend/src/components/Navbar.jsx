import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { Link, NavLink } from 'react-router-dom';
import api from '../services/api.js';
import NotificationPanel from './NotificationPanel.jsx';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const panelRef = useRef(null);

  // Buscar notificações
  useEffect(() => {
    if (!user) return;

    const fetchNotifications = async () => {
      try {
        const response = await api.get('/notifications');
        setNotifications(response.data);
        setUnreadCount(response.data.length);
      } catch (error) {
        console.error('Falha ao buscar notificações:', error);
      }
    };

    fetchNotifications();
    const intervalId = setInterval(fetchNotifications, 30000);
    return () => clearInterval(intervalId);
  }, [user]);

  // Fechar painel ao clicar fora
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setIsPanelOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [panelRef]);

  // Abrir painel e marcar notificações como lidas
  const handleBellClick = async () => {
    const newPanelState = !isPanelOpen;
    setIsPanelOpen(newPanelState);

    if (unreadCount > 0 && newPanelState) {
      try {
        await api.put('/notifications/mark-as-read');
        setUnreadCount(0);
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
      className="w-full bg-[#181818] border-b border-[#2a2a2a] shadow-sm fixed top-0 z-40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* --- LOGO E LINKS --- */}
          <div className="flex items-center space-x-8">
            <Link
              to="/dashboard"
              className="text-xl font-bold text-gray-100 hover:text-gray-300 transition-colors"
            >
              Sistema <span className="text-gray-400">OS</span>
            </Link>

            <div className="hidden md:flex md:space-x-8 h-full">
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200 
                  ${isActive
                    ? 'border-gray-400 text-gray-100'
                    : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}`
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/historico"
                className={({ isActive }) =>
                  `inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200 
                  ${isActive
                    ? 'border-gray-400 text-gray-100'
                    : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}`
                }
              >
                Histórico
              </NavLink>
            </div>
          </div>

          {/* --- USUÁRIO, NOTIFICAÇÕES E LOGOUT --- */}
          {user && (
            <div className="flex items-center space-x-6 relative">
              <span className="hidden sm:block text-gray-300">
                Olá, <span className="font-medium text-gray-100">{user.name}</span>
              </span>

              {/* Ícone de sino */}
              <div className="relative" ref={panelRef}>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  onClick={handleBellClick}
                  className="relative p-2 text-gray-400 hover:text-gray-200 focus:outline-none rounded-full hover:bg-[#222] transition-colors"
                >
                  <span className="sr-only">Ver notificações</span>
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                  </svg>
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                  )}
                </motion.button>

                {isPanelOpen && (
                  <NotificationPanel
                    notifications={notifications}
                    onClose={() => setIsPanelOpen(false)}
                  />
                )}
              </div>

              {/* Botão de sair */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={logout}
                className="px-3 py-1 text-sm font-medium text-red-400 border border-red-500 rounded-md 
                           hover:bg-red-600 hover:text-white focus:outline-none transition-colors"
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
