import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Link, NavLink } from 'react-router-dom';
import api from '../services/api.js';
import NotificationPanel from './NotificationPanel.jsx'; // 1. Importamos nosso novo painel

const Navbar = () => {
  const { user, logout } = useAuth();
  
  // 2. Novos estados para as notificações e o painel
  const [notifications, setNotifications] = useState([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // 3. Efeito para buscar notificações
  useEffect(() => {
    if (!user) return; // Não faz nada se o usuário não estiver logado

    const fetchNotifications = async () => {
      try {
        const response = await api.get('/notifications');
        setNotifications(response.data);
      } catch (error) {
        console.error('Falha ao buscar notificações:', error);
      }
    };

    fetchNotifications(); // Busca imediatamente ao carregar

    // Configura o "polling": busca a cada 30 segundos
    const intervalId = setInterval(fetchNotifications, 30000);

    // Limpa o intervalo quando o componente for desmontado (boa prática)
    return () => clearInterval(intervalId);
  }, [user]); // Roda sempre que o usuário mudar (login/logout)


  // 4. Função para abrir o painel e marcar as notificações como lidas
  const handleBellClick = async () => {
    setIsPanelOpen(!isPanelOpen); // Abre ou fecha o painel

    // Se houver notificações não lidas e estivermos abrindo o painel
    if (notifications.length > 0 && !isPanelOpen) {
      try {
        await api.put('/notifications/mark-as-read');
        // Zera as notificações no estado local para o "badge" sumir instantaneamente
        setNotifications([]);
      } catch (error) {
        console.error('Falha ao marcar notificações como lidas:', error);
      }
    }
  };

  const activeLinkStyle = { color: '#2563EB', borderBottom: '2px solid #2563EB' };

  return (
    <nav className="w-full bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/dashboard" className="text-xl font-bold text-blue-600 flex-shrink-0">
              Sistema OS
            </Link>
            <div className="hidden md:flex md:space-x-8">
              <NavLink to="/dashboard" style={({ isActive }) => isActive ? activeLinkStyle : undefined} className="text-gray-500 ...">
                Dashboard
              </NavLink>
              <NavLink to="/historico" style={({ isActive }) => isActive ? activeLinkStyle : undefined} className="text-gray-500 ...">
                Histórico
              </NavLink>
            </div>
          </div>
          
          {user && (
            <div className="flex items-center space-x-6">
              <span className="text-gray-700">Olá, <span className="font-medium">{user.name}</span></span>
              
              {/* 5. ÍCONE DE SINO E LÓGICA DO PAINEL */}
              <div className="relative">
                <button onClick={handleBellClick} className="relative p-1 text-gray-600 hover:text-gray-800 focus:outline-none">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  {/* Badge de notificação (ponto vermelho) */}
                  {notifications.length > 0 && (
                    <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
                  )}
                </button>

                {/* Renderiza o painel se estiver aberto */}
                {isPanelOpen && <NotificationPanel notifications={notifications} onClose={() => setIsPanelOpen(false)} />}
              </div>

              <button onClick={logout} className="px-3 py-1 text-sm ...">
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