import React from 'react';
// Importa o DetailRow que agora está na mesma pasta (ou ajuste o caminho se necessário)
import DetailRow from './DetailRow'; 

// Componente para a seção de custos (lógica movida para cá)
const OSICostsSection = ({ costs, hasCost }) => {
  const safeCosts = costs || {};
  const total = (safeCosts.dailyRate || 0) + (safeCosts.fuel || 0) + (safeCosts.food || 0) + (safeCosts.others || 0);

  return (
    // Section com estilos de impressão
    <section className="bg-gray-50 p-4 rounded shadow-sm border border-gray-200 print:bg-transparent print:shadow-none print:border-none print:p-0 print:mb-4">
      <h2 className="bg-gray-200 px-2 py-1 font-semibold rounded text-gray-700 mb-3 print:bg-transparent print:text-black print:text-lg print:border-b print:border-black print:rounded-none print:mb-2">4. Custos Envolvidos</h2>
      {!hasCost ? (
        <p className="text-gray-500 italic mt-2 print:text-black">(X) Sem custos adicionais</p>
      ) : (
        <div className="space-y-1 mt-2">
           <p className="text-gray-500 mb-2 print:text-black">(X) Com custos – Detalhar abaixo:</p>
          {safeCosts.dailyRate > 0 && <DetailRow label="Diária" value={`R$ ${safeCosts.dailyRate.toFixed(2)}`} />}
          {safeCosts.fuel > 0 && <DetailRow label="Combustível/Deslocamento" value={`R$ ${safeCosts.fuel.toFixed(2)}`} />}
          {safeCosts.food > 0 && <DetailRow label="Alimentação" value={`R$ ${safeCosts.food.toFixed(2)}`} />}
          {safeCosts.others > 0 && <DetailRow label="Outros" value={`R$ ${safeCosts.others.toFixed(2)} ${safeCosts.othersDescription ? `(${safeCosts.othersDescription})` : ''}`} />}
          <div className="pt-2 mt-2 border-t border-gray-200 print:border-black">
            <DetailRow label="Total Estimado" value={`R$ ${total.toFixed(2)}`} />
          </div>
        </div>
      )}
    </section>
  );
};


// Layout principal para OSI
const OSILayout = ({ os }) => {
  return (
    <>
      {/* Detalhes específicos da OSI (Solicitante, Responsável, Descrição) */}
      <div className="space-y-6">
        {/* Seção 1: Solicitante */}
        <section className="bg-gray-50 p-4 rounded shadow-sm border border-gray-200 print:bg-transparent print:shadow-none print:border-none print:p-0 print:mb-4">
          <h2 className="bg-gray-200 px-2 py-1 font-semibold rounded text-gray-700 mb-3 print:bg-transparent print:text-black print:text-lg print:border-b print:border-black print:rounded-none print:mb-2">1. Solicitante</h2>
          <div className="space-y-1">
            <DetailRow label="Nome" value={os.solicitante?.name} />
            <DetailRow label="Função" value={os.solicitante?.position} />
            <DetailRow label="Setor" value={os.solicitante?.sector} />
          </div>
        </section>
        
        {/* Seção 2: Responsável */}
        <section className="bg-gray-50 p-4 rounded shadow-sm border border-gray-200 print:bg-transparent print:shadow-none print:border-none print:p-0 print:mb-4">
          <h2 className="bg-gray-200 px-2 py-1 font-semibold rounded text-gray-700 mb-3 print:bg-transparent print:text-black print:text-lg print:border-b print:border-black print:rounded-none print:mb-2">2. Profissional Responsável</h2>
          <div className="space-y-1">
            <DetailRow label="Nome" value={os.executor?.name} />
            <DetailRow label="Data Prevista" value={os.expectedExecutionDate ? new Date(os.expectedExecutionDate).toLocaleDateString('pt-BR') : 'N/A'} />
          </div>
        </section>
        
        {/* Seção 3: Descrição */}
        <section className="bg-gray-50 p-4 rounded shadow-sm border border-gray-200 print:bg-transparent print:shadow-none print:border-none print:p-0 print:mb-4">
          <h2 className="bg-gray-200 px-2 py-1 font-semibold rounded text-gray-700 mb-3 print:bg-transparent print:text-black print:text-lg print:border-b print:border-black print:rounded-none print:mb-2">3. Descrição do Serviço</h2>
          <div className="space-y-1">
            <DetailRow label="Tipo" value={os.serviceType === 'Outro' ? `${os.serviceType}: ${os.serviceTypeOther || ''}` : os.serviceType} />
          </div>
          <div className="mt-3 pt-2 border-t border-gray-200 print:border-black">
            <div className="font-semibold text-gray-700 mb-1 print:text-black">Descrição Detalhada:</div>
            <p className="whitespace-pre-wrap text-gray-800 print:text-black">{os.description || 'Não informada'}</p>
          </div>
        </section>
      </div>

      {/* Seção 4: Custos (usando o subcomponente) */}
      <OSICostsSection costs={os.costs} hasCost={os.hasCost} />

      {/* Seção 5: Aprovações */}
      <section className="bg-gray-50 p-4 rounded shadow-sm border border-gray-200 print:bg-transparent print:shadow-none print:border-none print:p-0 print:mb-4">
        <h2 className="bg-gray-200 px-2 py-1 font-semibold rounded text-gray-700 mb-3 print:bg-transparent print:text-black print:text-lg print:border-b print:border-black print:rounded-none print:mb-2">5. Aprovações</h2>
        <DetailRow
          label="Financeiro"
          value={`${os.status === 'Aprovada' ? 'Aprovado' : os.status === 'Reprovada' ? 'Reprovado' : 'Pendente'} ${os.aprovador ? `por ${os.aprovador.name}` : ''} ${os.updatedAt && (os.status === 'Aprovada' || os.status === 'Reprovada') ? ` em ${new Date(os.updatedAt).toLocaleDateString('pt-BR')}` : ''}`}
        />
        {os.status === 'Reprovada' && os.rejectionReason && (
          <div className="mt-2 pt-2 border-t border-gray-200 text-red-700 print:text-black print:border-black">
            <strong>Motivo:</strong> {os.rejectionReason}
          </div>
        )}
      </section>

      {/* Seção 6: Observações */}
      {os.generalObservations && (
        <section className="bg-gray-50 p-4 rounded shadow-sm border border-gray-200 print:bg-transparent print:shadow-none print:border-none print:p-0 print:mb-4">
          <h2 className="bg-gray-200 px-2 py-1 font-semibold rounded text-gray-700 mb-2 print:bg-transparent print:text-black print:text-lg print:border-b print:border-black print:rounded-none print:mb-2">6. Observações Gerais</h2>
          <p className="whitespace-pre-wrap mt-2 print:text-black">{os.generalObservations}</p>
        </section>
      )}
    </>
  );
};

export default OSILayout;