import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const NotificationPanel = ({ notifications, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute right-0 mt-3 w-80 max-w-sm bg-[#181818] border border-[#2a2a2a] 
                 rounded-xl shadow-xl z-50 text-gray-100 font-inter"
    >
      <div className="p-4 border-b border-[#2a2a2a]">
        <h3 className="text-lg font-semibold">Notificações</h3>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <p className="text-center text-gray-400 py-6">Nenhuma nova notificação.</p>
        ) : (
          notifications.map((notif) => (
            <Link
              to={notif.link}
              key={notif._id}
              onClick={onClose}
              className="block px-4 py-3 hover:bg-[#222] transition-colors"
            >
              <p className="text-sm text-gray-200">{notif.message}</p>
              <p className="text-xs text-gray-500 mt-1">
                {new Date(notif.createdAt).toLocaleString('pt-BR')}
              </p>
            </Link>
          ))
        )}
      </div>
    </motion.div>
  );
};

export default NotificationPanel;
