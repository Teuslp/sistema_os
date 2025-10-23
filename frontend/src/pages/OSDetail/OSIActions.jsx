import React from 'react';
import { motion } from 'framer-motion';

// Recebe todas as props necessárias para a lógica condicional e os handlers
const OSIActions = ({ os, user, isOSI, isScience, isSubmitting, onApprove, onReject, onAcknowledge }) => {

  // FLUXO OSI (Financeiro/Aprovador) - Lógica original
  if (isOSI && os.status === 'Pendente Financeiro' && ['aprovador', 'admin'].includes(user.role)) {
    return (
      // Section com print:hidden
      <section className="mt-8 pt-6 border-t border-gray-300 print:hidden"> 
        <h2 className="text-xl font-bold text-gray-700 mb-4">Ações Requeridas (Financeiro)</h2>
        <div className="flex gap-4">
          <motion.button 
            whileHover={{ scale: 1.03 }} 
            whileTap={{ scale: 0.98 }} 
            onClick={onApprove} 
            disabled={isSubmitting} 
            className="flex-1 bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 disabled:bg-gray-400 transition-colors"
          >
            {isSubmitting ? 'Aprovando...' : 'Aprovar'}
          </motion.button>
          <motion.button 
            whileHover={{ scale: 1.03 }} 
            whileTap={{ scale: 0.98 }} 
            onClick={onReject} 
            disabled={isSubmitting} 
            className="flex-1 bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 disabled:bg-gray-400 transition-colors"
          >
            Reprovar
          </motion.button>
        </div>
      </section>
    );
  }

  // FLUXO CIÊNCIA - Lógica original
  if (isScience && os.status === 'Aguardando Ciência' && ['aprovador', 'admin'].includes(user.role)) {
    return (
      // Section com print:hidden
       <section className="mt-8 pt-6 border-t border-gray-300 print:hidden"> 
         <h2 className="text-xl font-bold text-gray-700 mb-4">Ação Requerida</h2>
         <motion.button 
           whileHover={{ scale: 1.03 }} 
           whileTap={{ scale: 0.98 }} 
           onClick={onAcknowledge} 
           disabled={isSubmitting} 
           className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
         >
           {isSubmitting ? 'Confirmando...' : 'Confirmar Ciência'}
         </motion.button>
       </section>
    );
  }
  
  // Nenhuma ação disponível para outros status ou tipos antigos
  return null; 
};

export default OSIActions;