import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Link, NavLink } from 'react-router-dom';
import api from '../services/api.js';
import NotificationPanel from './NotificationPanel.jsx';

const Navbar = () => {
  const { user, logout } = useAuth();
  
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0); // Estado para o contador
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const panelRef = useRef(null); // Ref para detectar cliques fora do painel

  // Efeito para buscar notificações
  useEffect(() => {
    if (!user) return;

    const fetchNotifications = async () => {
      try {
        const response = await api.get('/notifications');
        setNotifications(response.data);
        setUnreadCount(response.data.length); // Atualiza o contador
      } catch (error) {
        console.error('Falha ao buscar notificações:', error);
      }
    };

    fetchNotifications();
    const intervalId = setInterval(fetchNotifications, 30000);
    return () => clearInterval(intervalId);
  }, [user]);
  
  // Efeito para fechar o painel ao clicar fora dele
  useEffect(() => {
    function handleClickOutside(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setIsPanelOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [panelRef]);

  // Função para abrir o painel e marcar as notificações como lidas
  const handleBellClick = async () => {
    const newPanelState = !isPanelOpen;
    setIsPanelOpen(newPanelState);

    // Se houver notificações não lidas e estivermos ABRINDO o painel
    if (unreadCount > 0 && newPanelState) {
      try {
        await api.put('/notifications/mark-as-read');
        // Zera o contador visualmente, mas mantém a lista para exibição
        setUnreadCount(0);
      } catch (error) {
        console.error('Falha ao marcar notificações como lidas:', error);
      }
    }
  };

  return (
    <nav className="w-full bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          <div className="flex items-center space-x-8">
            <Link to="/dashboard" className="text-xl font-bold text-blue-600 flex-shrink-0 hover:text-blue-700 transition-colors">
              Sistema OS
            </Link>
            <div className="hidden md:flex md:space-x-8 h-full">
              <NavLink 
                to="/dashboard" 
                className={({ isActive }) => `inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${isActive ? 'border-blue-500 text-gray-900' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}`}
              >
                Dashboard
              </NavLink>
              <NavLink 
                to="/historico" 
                className={({ isActive }) => `inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${isActive ? 'border-blue-500 text-gray-900' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}`}
              >
                Histórico
              </NavLink>
            </div>
          </div>
          
          {user && (
            <div className="flex items-center space-x-6">
              <span className="hidden sm:block text-gray-700">
                Olá, <span className="font-medium">{user.name}</span>
              </span>
              
              <div className="relative" ref={panelRef}>
                <button onClick={handleBellClick} className="relative p-2 text-gray-600 hover:text-gray-800 focus:outline-none rounded-full hover:bg-gray-100 transition-colors">
                  <span className="sr-only">Ver notificações</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                  )}
                </button>

                {isPanelOpen && <NotificationPanel notifications={notifications} onClose={() => setIsPanelOpen(false)} />}
              </div>

              <button onClick={logout} className="px-3 py-1 text-sm font-medium text-red-600 border border-red-500 rounded-md hover:bg-red-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors">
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