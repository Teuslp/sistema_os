import React from 'react';
// Importa o DetailRow que agora está na mesma pasta
import DetailRow from './DetailRow'; 

// Layout para OSs de tipos antigos/desconhecidos
const LegacyLayout = ({ os }) => {
  return (
    // Section principal com estilos de impressão
    <section className="bg-gray-50 p-6 rounded shadow-sm border border-gray-200 space-y-4 print:bg-transparent print:shadow-none print:border-none print:p-0">
      <h2 className="text-xl font-bold text-gray-700 border-b border-gray-200 pb-2 mb-4 print:text-black print:border-black">Detalhes da OS (Tipo Antigo/Desconhecido)</h2>
      
      {/* Mostra solicitante (se existir) */}
      <DetailRow label="Solicitante" value={`${os.solicitante?.name || 'N/A'} (${os.solicitante?.sector || 'N/A'})`} />
      
      {/* Mostra aprovador/status finalizado (se existir) */}
      {os.aprovador && (os.status === 'Aprovada' || os.status === 'Reprovada' || os.status === 'Finalizada') && (
         <DetailRow label={os.status} value={`${os.aprovador.name} em ${new Date(os.updatedAt).toLocaleDateString('pt-BR')}`} />
      )}
      
      {/* Mostra motivo da reprovação (se existir) */}
      {os.status === 'Reprovada' && os.rejectionReason && (
        <div className="mt-2 pt-2 border-t border-gray-200 text-red-700 print:text-black print:border-black">
           <strong>Motivo:</strong> {os.rejectionReason}
        </div>
      )}
      
      {/* Mostra descrição */}
      <div className="pt-2 border-t border-gray-200 print:border-black">
        <div className="font-semibold text-gray-700 mb-1 print:text-black">Descrição:</div>
        <p className="whitespace-pre-wrap text-gray-800 print:text-black">{os.description || 'Não informada'}</p>
      </div>
      
      {/* Mostra observações (se existir - usa generalObservations por padrão) */}
      {os.generalObservations && ( 
        <div className="pt-2 border-t border-gray-200 print:border-black">
           <div className="font-semibold text-gray-700 mb-1 print:text-black">Observações:</div>
           <p className="whitespace-pre-wrap text-gray-800 print:text-black">{os.generalObservations}</p>
        </div>
      )}
    </section>
  );
};

export default LegacyLayout;