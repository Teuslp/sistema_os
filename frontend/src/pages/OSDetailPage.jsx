import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api, { baseURL } from '../services/api.js';
import Navbar from '../components/Navbar.jsx';
import Modal from '../components/Modal.jsx';
import { toast } from 'react-toastify';

// --- Sub-componente para o Bloco de Detalhes OSI ---
// ATUALIZADO: Estrutura mais próxima do template [cite: 1-20]
const OSIDetails = ({ os }) => (
  <>
    <div className="pt-4 border-t border-[#2a2a2a]">
      <h3 className="text-lg font-semibold text-gray-300 mb-2">1. Solicitante</h3>
      <p><strong>Nome:</strong> {os.solicitante?.name || 'Não informado'}</p>
      <p><strong>Função:</strong> {os.solicitante?.position || 'Não informada'}</p>
      <p><strong>Setor:</strong> {os.solicitante?.sector || 'Não informado'}</p>
    </div>

    <div className="pt-4 border-t border-[#2a2a2a]">
      <h3 className="text-lg font-semibold text-gray-300 mb-2">2. Profissional Responsável</h3>
      <p><strong>Nome:</strong> {os.executor?.name || 'Não atribuído'}</p>
      <p><strong>Data Prevista:</strong> {os.expectedExecutionDate ? new Date(os.expectedExecutionDate).toLocaleDateString() : 'N/A'}</p>
    </div>

    <div className="pt-4 border-t border-[#2a2a2a]">
      <h3 className="text-lg font-semibold text-gray-300 mb-2">3. Descrição do Serviço</h3>
      <p><strong>Tipo:</strong> {os.serviceType}{os.serviceType === 'Outro' ? `: ${os.serviceTypeOther}` : ''}</p>
      <p><strong>Descrição:</strong></p>
      <p className="mt-1 text-gray-300 whitespace-pre-wrap">{os.description || 'Não informada'}</p>
    </div>
  </>
);

// --- Sub-componente para o Bloco de Custos OSI ---
// ATUALIZADO: Estrutura mais próxima do template [cite: 11-16]
const OSICosts = ({ costs, hasCost }) => (
  <div className="pt-4 border-t border-[#2a2a2a]">
    <h3 className="text-lg font-semibold text-gray-300 mb-2">4. Custos Envolvidos</h3>
    {!hasCost ? (
      <p className="text-gray-400">(X) Sem custos adicionais</p>
    ) : (
      <>
        <p className="text-gray-400 mb-2">(X) Com custos – Detalhar abaixo:</p>
        <div className="space-y-1 text-gray-300 pl-4">
          {costs?.dailyRate > 0 && <p>Diária de profissional: R$ {costs.dailyRate.toFixed(2)}</p>}
          {costs?.fuel > 0 && <p>Combustível/deslocamento: R$ {costs.fuel.toFixed(2)}</p>}
          {costs?.food > 0 && <p>Alimentação: R$ {costs.food.toFixed(2)}</p>}
          {costs?.others > 0 && <p>Outros: R$ {costs.others.toFixed(2)} {costs.othersDescription ? `(${costs.othersDescription})` : ''}</p>}
          <p className="font-bold pt-2 border-t border-[#2a2a2a] mt-2">
            Total Estimado: R$ {((costs?.dailyRate || 0) + (costs?.fuel || 0) + (costs?.food || 0) + (costs?.others || 0)).toFixed(2)}
          </p>
        </div>
      </>
    )}
  </div>
);

// --- Sub-componente para Ações (ambos os fluxos) ---
const OSIActions = ({ os, user, isOSI, isScience, isSubmitting, onApprove, onReject, onAcknowledge }) => {
    // FLUXO OSI (Financeiro/Aprovador)
  if (isOSI && os.status === 'Pendente Financeiro' && (user.role === 'aprovador' || user.role === 'admin')) {
    return (
      <div>
        <h2 className="text-xl font-bold text-gray-100 mb-4">Ações (Financeiro)</h2>
        <div className="flex gap-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={onApprove}
            disabled={isSubmitting}
            className="flex-1 bg-green-600 hover:bg-green-700 py-2 rounded-md text-white font-medium disabled:bg-gray-500 disabled:cursor-wait"
          >
            {isSubmitting ? 'Aprovando...' : 'Aprovar'}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={onReject}
            disabled={isSubmitting}
            className="flex-1 bg-red-600 hover:bg-red-700 py-2 rounded-md text-white font-medium disabled:bg-gray-500 disabled:cursor-wait"
          >
            Reprovar
          </motion.button>
        </div>
      </div>
    );
  }

  // FLUXO CIÊNCIA
  if (isScience && os.status === 'Aguardando Ciência' && (user.role === 'aprovador' || user.role === 'admin')) {
    return (
      <div>
        <h2 className="text-xl font-bold text-gray-100 mb-4">Ação Requerida</h2>
        <motion.button
          whileHover={{ scale: 1.02 }}
          onClick={onAcknowledge}
          disabled={isSubmitting}
          className="w-full bg-blue-600 hover:bg-blue-700 py-2 rounded-md text-white font-medium disabled:bg-gray-500 disabled:cursor-wait"
        >
          {isSubmitting ? 'Confirmando...' : 'Confirmar Ciência'}
        </motion.button>
      </div>
    );
  }
  
  return null; // Nenhuma ação disponível
};


// --- Função Helper para verificar se é imagem ---
const isImageUrl = (url) => {
  if (!url) return false;
  // Verifica extensões comuns de imagem no final da URL
  return /\.(jpg|jpeg|png|gif|bmp|webp|svg)(\?.*)?$/i.test(url);
};

// =============================================================
// COMPONENTE PRINCIPAL
// =============================================================
const OSDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [os, setOs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/os/${id}`);
        setOs(res.data);
      } catch (err) {
        console.error('Erro ao buscar detalhes da OS:', err);
        setError('Falha ao buscar detalhes da OS.');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDetails();
  }, [id]);

  // Handler para Aprovar/Reprovar (Fluxo OSI)
  const handleUpdateStatus = async (status, reason = null) => {
    setIsSubmitting(true);
    try {
      await api.put(`/os/${id}/status`, { status, rejectionReason: reason });
      toast.success(`OS ${status.toLowerCase()} com sucesso!`);
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      console.error('Erro ao atualizar status:', err);
      toast.error(err.response?.data?.message || 'Erro ao atualizar OS.');
      setIsSubmitting(false);
    }
  };

  // Handler para Ciência (Fluxo Ciência)
  const handleAcknowledge = async () => {
    setIsSubmitting(true);
    try {
      await api.put(`/os/${id}/acknowledge`); 
      toast.success('Ciência confirmada com sucesso!');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      console.error('Erro ao confirmar ciência:', err);
      toast.error(err.response?.data?.message || 'Erro ao processar a solicitação.');
      setIsSubmitting(false);
    }
  };

  const handleReprovalSubmit = (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) return toast.warn('A justificativa é obrigatória.');
    handleUpdateStatus('Reprovada', rejectionReason);
    setIsModalOpen(false); // Fecha o modal após submeter
  };

  // --- Telas de Loading e Erro ---
  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] text-gray-100 font-inter">
        <Navbar />
        <main className="max-w-7xl mx-auto py-10 px-6 pt-24">
          <p className="text-center text-gray-400 mt-10">Carregando...</p>
        </main>
      </div>
    );
  }

  if (error) {
     return (
      <div className="min-h-screen bg-[#0f0f0f] text-gray-100 font-inter">
        <Navbar />
        <main className="max-w-7xl mx-auto py-10 px-6 pt-24">
          <p className="text-center text-red-500 mt-10">{error}</p>
        </main>
      </div>
    );
  }
  if (!os) {
     return (
      <div className="min-h-screen bg-[#0f0f0f] text-gray-100 font-inter">
        <Navbar />
        <main className="max-w-7xl mx-auto py-10 px-6 pt-24">
           <p className="text-center text-red-500 mt-10">OS não encontrada.</p>
        </main>
      </div>
    );
  }

  // --- Definições de Variáveis ---
  const apiRoot = baseURL.replace('/api', '');
  const fileToLoad = os.fileUrl
    ? `${apiRoot}/api/os/file-proxy?url=${encodeURIComponent(os.fileUrl)}&token=${user.token}`
    : null;

  // Variáveis de fluxo
  const isOSI = os.type === 'OSI - Ordem de Serviço Interna';
  const isScience = os.type?.includes('[Ciência]');
  const isImage = isImageUrl(os.fileUrl); // <-- Verifica se é imagem

  // =============================================================
  // RENDERIZAÇÃO CONDICIONAL (OSI vs CIÊNCIA)
  // =============================================================

  // --- LAYOUT 1: FLUXO OSI ---
  if (isOSI) {
    return (
      <div className="text-gray-100 font-inter">
        <main className="max-w-7xl mx-auto py-10 px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Coluna da Esquerda: Detalhes e Ações */}
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="md:col-span-1 space-y-6"
            >
              {/* CARD PRINCIPAL DE DETALHES OSI */}
              <div className="bg-[#181818] border border-[#2a2a2a] p-6 rounded-xl shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                     <h1 className="text-2xl font-semibold break-words">{os.title}</h1>
                     <p className="text-xs text-gray-400">({os.type})</p>
                  </div>
                   <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full whitespace-nowrap ${
                     os.status === 'Pendente Financeiro' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30' :
                     os.status === 'Aprovada' ? 'bg-green-500/10 text-green-400 border border-green-500/30' :
                     os.status === 'Reprovada' ? 'bg-red-500/10 text-red-400 border border-red-500/30' :
                     'bg-gray-500/10 text-gray-400 border border-gray-500/30' // Outros status
                   }`}>{os.status}</span>
                </div>
                
                <div className="space-y-3 text-gray-400">
                  <p><strong>Nº da OS:</strong> {os.osNumber || 'N/A'}</p>
                  <p><strong>Data da Solicitação:</strong> {new Date(os.createdAt).toLocaleDateString()}</p>
                  
                  {/* Renderiza os blocos do template OSI */}
                  <OSIDetails os={os} />
                  <OSICosts costs={os.costs} hasCost={os.hasCost} />

                   {/* 5. Aprovações (Exibição)  */}
                  <div className="pt-4 border-t border-[#2a2a2a]">
                     <h3 className="text-lg font-semibold text-gray-300 mb-2">5. Aprovações</h3>
                      <p>
                        <strong>Financeiro:</strong> 
                        {os.status === 'Aprovada' ? ' Aprovado' : os.status === 'Reprovada' ? ' Reprovado' : ' Pendente'}
                        {os.aprovador ? ` por ${os.aprovador.name}` : ''}
                        {os.updatedAt && (os.status === 'Aprovada' || os.status === 'Reprovada') ? ` em ${new Date(os.updatedAt).toLocaleDateString()}` : ''}
                      </p>
                      {/* Adicionar Coordenação se necessário no futuro */}
                  </div>

                  {/* 6. Observações Gerais */}
                  {os.generalObservations && (
                    <div className="pt-4 border-t border-[#2a2a2a]">
                      <h3 className="text-lg font-semibold text-gray-300 mb-2">6. Observações Gerais</h3>
                      <p className="mt-1 text-gray-300 whitespace-pre-wrap">{os.generalObservations}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Motivo da Reprovação */}
              {os.status === 'Reprovada' && os.rejectionReason && (
                 <div className="p-4 bg-red-500/10 border-l-4 border-red-500 rounded-r-xl">
                  <h3 className="font-semibold text-red-400">Motivo da Reprovação (Financeiro)</h3>
                  <p className="mt-1 text-gray-300">{os.rejectionReason}</p>
                </div>
              )}
              
              {/* Ações (Aprovar/Reprovar OSI) */}
              <OSIActions os={os} user={user} isOSI={isOSI} isScience={isScience} isSubmitting={isSubmitting} onApprove={() => handleUpdateStatus('Aprovada')} onReject={() => setIsModalOpen(true)} onAcknowledge={handleAcknowledge}/>
            </motion.div>

            {/* Coluna Direita: Visualização do Arquivo */}
            {/* ================= CORREÇÃO IMAGEM/IFRAME ================= */}
            {fileToLoad ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="md:col-span-2 bg-[#181818] border border-[#2a2a2a] rounded-xl shadow overflow-hidden"
              >
                <div className="p-4 border-b border-[#2a2a2a]">
                  <h2 className="text-lg font-semibold">Visualização do Anexo</h2>
                </div>
                {isImage ? (
                  // Se for imagem, usa <img>
                  <img 
                    src={fileToLoad} 
                    alt="Anexo da OS" 
                    className="w-full h-auto object-contain p-4 bg-gray-200" // Fundo claro para imagens com transparência
                  />
                ) : (
                  // Caso contrário, usa <iframe> (sem bg-white)
                  <iframe
                    src={fileToLoad}
                    className="w-full h-[80vh] border-none" 
                    title="Documento OS"
                  />
                )}
              </motion.div>
            ) : (
              <div className="md:col-span-2 flex items-center justify-center h-[85vh] bg-[#181818] rounded-lg border-2 border-dashed border-[#2a2a2a]">
                 <div className="text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/> </svg>
                    <h3 className="mt-2 text-lg font-medium text-gray-300">Nenhum Documento Anexado</h3>
                 </div>
              </div>
            )}
            {/* ================= FIM CORREÇÃO ================= */}
          </div>
        </main>
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Justificativa para Reprovação"
        >
          <form onSubmit={handleReprovalSubmit} className="space-y-4">
             <textarea value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} className="w-full h-32 bg-[#111] border border-[#2a2a2a] text-gray-100 p-2 rounded-md focus:ring-2 focus:ring-gray-600" placeholder="Descreva o motivo..." required />
             <div className="flex justify-end gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-[#2a2a2a] rounded-md hover:bg-[#333]">Cancelar</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md text-white font-medium disabled:bg-gray-500"> {isSubmitting ? 'Confirmando...' : 'Confirmar'} </button>
             </div>
          </form>
        </Modal>
      </div>
    );
  }

  // --- LAYOUT 2: FLUXO CIÊNCIA (Layout Antigo, adaptado) ---
  return (
      <div className="text-gray-100 font-inter">
        <main className="max-w-7xl mx-auto py-10 px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Coluna da Esquerda: Detalhes e Ações */}
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="md:col-span-1 space-y-6"
            >
              {/* CARD PRINCIPAL DE DETALHES (SIMPLES) */}
              <div className="bg-[#181818] border border-[#2a2a2a] p-6 rounded-xl shadow">
                 <div className="flex justify-between items-start mb-4">
                     <div>
                       <h1 className="text-2xl font-semibold break-words">{os.title}</h1>
                       <p className="text-xs text-gray-400">({os.type})</p>
                     </div>
                     <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full whitespace-nowrap ${
                       os.status === 'Aguardando Ciência' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30' :
                       os.status === 'Finalizada' ? 'bg-green-500/10 text-green-400 border border-green-500/30' :
                       'bg-gray-500/10 text-gray-400 border border-gray-500/30' // Outros status
                     }`}>{os.status}</span>
                 </div>
                 <div className="space-y-3 text-gray-400 border-t border-[#2a2a2a] pt-4">
                    <p><strong>Solicitante:</strong> {os.solicitante?.name || 'Não informado'}</p>
                    <p><strong>Setor:</strong> {os.solicitante?.sector || 'Não informado'}</p>
                    <p><strong>Enviada em:</strong> {new Date(os.createdAt).toLocaleDateString()}</p>
                    {os.aprovador && os.status === 'Finalizada' && (
                       <p><strong>Ciência Confirmada por:</strong> {os.aprovador.name} em {new Date(os.updatedAt).toLocaleDateString()}</p>
                    )}
                    
                    <div className="pt-2">
                       <p><strong>Descrição:</strong></p>
                       <p className="mt-1 text-gray-300 whitespace-pre-wrap">{os.description}</p>
                    </div>
                    {os.generalObservations && (
                       <div className="pt-2">
                          <p><strong>Observações:</strong></p>
                          <p className="mt-1 text-gray-300 whitespace-pre-wrap">{os.generalObservations}</p>
                       </div>
                    )}
                 </div>
              </div>

              {/* Ações (Confirmar Ciência) */}
              <OSIActions os={os} user={user} isOSI={isOSI} isScience={isScience} isSubmitting={isSubmitting} onApprove={() => handleUpdateStatus('Aprovada')} onReject={() => setIsModalOpen(true)} onAcknowledge={handleAcknowledge} />
            </motion.div>

            {/* Coluna Direita: Visualização do Arquivo (COM CORREÇÃO IMAGEM/IFRAME) */}
             {/* ================= CORREÇÃO IMAGEM/IFRAME ================= */}
            {fileToLoad ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="md:col-span-2 bg-[#181818] border border-[#2a2a2a] rounded-xl shadow overflow-hidden"
              >
                <div className="p-4 border-b border-[#2a2a2a]">
                  <h2 className="text-lg font-semibold">Visualização do Anexo</h2>
                </div>
                {isImage ? (
                  <img src={fileToLoad} alt="Anexo da OS" className="w-full h-auto object-contain p-4 bg-gray-200"/>
                ) : (
                  <iframe src={fileToLoad} className="w-full h-[80vh] border-none" title="Documento OS"/>
                )}
              </motion.div>
            ) : (
               <div className="md:col-span-2 flex items-center justify-center h-[85vh] bg-[#181818] rounded-lg border-2 border-dashed border-[#2a2a2a]">
                 <div className="text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/> </svg>
                    <h3 className="mt-2 text-lg font-medium text-gray-300">Nenhum Documento Anexado</h3>
                 </div>
              </div>
            )}
             {/* ================= FIM CORREÇÃO ================= */}
          </div>
        </main>
        {/* O Modal não é usado no fluxo Ciência, mas o mantemos por segurança */}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Justificativa"> {/* ... */} </Modal>
      </div>
  );
};

export default OSDetailPage;