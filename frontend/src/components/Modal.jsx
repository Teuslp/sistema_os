import React from 'react';

const Modal = ({ isOpen, onClose, title, children }) => {
  // Se o modal não estiver aberto, não renderiza nada.
  if (!isOpen) {
    return null;
  }

  return (
    // Fundo semi-transparente que cobre a tela inteira
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={onClose} // Permite fechar o modal clicando fora dele
    >
      {/* O "card" do modal */}
      <div
        className="relative w-full max-w-lg p-6 mx-4 bg-white rounded-lg shadow-xl"
        onClick={(e) => e.stopPropagation()} // Impede que o clique dentro do card feche o modal
      >
        {/* Cabeçalho do Modal com Título e Botão de Fechar */}
        <div className="flex items-start justify-between pb-4 border-b rounded-t">
          <h3 className="text-xl font-semibold text-gray-900">
            {title}
          </h3>
          <button
            type="button"
            className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ml-auto inline-flex justify-center items-center"
            onClick={onClose}
          >
            {/* Ícone "X" para fechar */}
            <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
              <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/>
            </svg>
            <span className="sr-only">Fechar modal</span>
          </button>
        </div>

        {/* Corpo do Modal (onde nosso formulário de justificativa entrará) */}
        <div className="pt-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;