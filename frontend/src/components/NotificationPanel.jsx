import React from 'react';
import { Link } from 'react-router-dom';

const NotificationPanel = ({ notifications, onClose }) => {
  return (
    // Container do painel, posicionado absolutamente em relação à Navbar
    <div className="absolute right-0 mt-2 w-80 max-w-sm bg-white rounded-lg shadow-xl border border-gray-200 z-50">
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800">Notificações</h3>
      </div>
      
      {/* Lista de notificações */}
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <p className="text-center text-gray-500 py-6">Nenhuma nova notificação.</p>
        ) : (
          notifications.map((notif) => (
            <Link
              to={notif.link}
              key={notif._id}
              onClick={onClose} // Fecha o painel ao clicar em uma notificação
              className="block px-4 py-3 hover:bg-gray-100 transition-colors"
            >
              <p className="text-sm text-gray-700">{notif.message}</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(notif.createdAt).toLocaleString('pt-BR')}
              </p>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationPanel;