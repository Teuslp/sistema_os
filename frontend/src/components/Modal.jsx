import React from 'react';
import { motion } from 'framer-motion';

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    // Fundo semi-transparente (sem alteração)
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70"
      onClick={onClose} // Fecha ao clicar fora
    >
      {/* Container do Modal */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.2 }}
        // ESTILO: Fundo branco, borda cinza, sombra, texto escuro
        className="relative w-full max-w-lg p-6 mx-4 bg-white border border-gray-200 rounded-xl shadow-xl text-gray-800" 
        onClick={(e) => e.stopPropagation()} // Impede fechar ao clicar dentro
      >
        {/* Cabeçalho do Modal */}
        <div className="flex items-start justify-between pb-4 border-b border-gray-300"> 
          {/* ESTILO: Cor do título */}
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3> 
          {/* ESTILO: Cor do botão fechar */}
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition"> 
            ✕
          </button>
        </div>
        {/* Conteúdo (recebido via children, será estilizado onde for usado) */}
        <div className="pt-4">{children}</div> 
      </motion.div>
    </motion.div>
  );
};

export default Modal;