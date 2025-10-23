import React from 'react';
import { motion } from 'framer-motion';

// Recebe 'os' e 'handlePrint' como props
const OSDetailHeader = ({ os, handlePrint }) => {

  // Lógica para determinar as classes de cor do status (copiada do OSDetailPage)
  let statusColorClasses = 'bg-gray-200 text-gray-700';
  if (os.status === 'Pendente Financeiro' || os.status === 'Aguardando Ciência') statusColorClasses = 'bg-yellow-100 text-yellow-700 border border-yellow-300';
  else if (os.status === 'Aprovada' || os.status === 'Finalizada') statusColorClasses = 'bg-green-100 text-green-700 border border-green-300';
  else if (os.status === 'Reprovada') statusColorClasses = 'bg-red-100 text-red-700 border border-red-300';

  const isOSI = os.type === 'OSI - Ordem de Serviço Interna';

  // Não precisamos mais do onButtonClick com log extra
  // const onButtonClick = () => { ... }

  return (
    // Código original do <header>, com classes de impressão
    <header className="border-b border-gray-300 pb-4 flex justify-between items-start flex-wrap gap-4 print:border-black">
      <div>
        <h1 className="text-3xl font-bold break-words print:text-black">{os.title}</h1>
        <p className="text-gray-600 mt-1 print:text-black">{os.type || 'Tipo não especificado'}</p>
        {isOSI && os.osNumber && <p className="text-gray-600 mt-1 print:text-black">Nº OS: {os.osNumber}</p>}
        <p className="text-sm text-gray-500 mt-2 print:text-black">
          Solicitado por: {os.solicitante?.name || 'N/A'} em {new Date(os.createdAt).toLocaleDateString('pt-BR')}
        </p>
      </div>
      <div className="flex items-center gap-4"> {/* Container para status e botão */}
        <span className={`inline-block px-3 py-1 text-sm font-semibold rounded-full whitespace-nowrap ${statusColorClasses} print:border print:border-black print:text-black print:bg-transparent`}>
          {os.status}
        </span>
        {/* BOTÃO IMPRIMIR chama handlePrint diretamente */}
        <button
          onClick={handlePrint} // <--- Chama diretamente a prop
          className="ml-auto p-2 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 print:hidden" // Esconde na impressão
          title="Imprimir OS"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
        </button>
      </div>
    </header>
  );
};

export default OSDetailHeader;