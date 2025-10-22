import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api, { baseURL } from '../services/api.js';
import Navbar from '../components/Navbar.jsx';
import Modal from '../components/Modal.jsx';
import { toast } from 'react-toastify';

// --- Sub-componente para o Bloco de Detalhes OSI ---
const OSIDetails = ({ os }) => (
  <div className="space-y-4">
    <p><strong>Nº da OS:</strong> {os.osNumber || 'N/A'}</p>
    <p><strong>Data da Solicitação:</strong> {new Date(os.createdAt).toLocaleDateString()}</p>
    <p><strong>Setor Solicitante:</strong> {os.solicitante?.sector || 'Não informado'}</p>
    
    <h3 className="text-lg font-semibold text-gray-300 pt-4 border-t border-[#2a2a2a]">1. Solicitante</h3>
    <p><strong>Nome:</strong> {os.solicitante?.name || 'Não informado'}</p>
    <p><strong>Função:</strong> {os.solicitante?.position || 'Não informada'}</p>
    
    <h3 className="text-lg font-semibold text-gray-300 pt-4 border-t border-[#2a2a2a]">2. Profissional Responsável</h3>
    <p><strong>Nome:</strong> {os.executor?.name || 'Não atribuído'}</p>
    <p><strong>Data Prevista:</strong> {os.expectedExecutionDate ? new Date(os.expectedExecutionDate).toLocaleDateString() : 'N/A'}</p>

    <h3 className="text-lg font-semibold text-gray-300 pt-4 border-t border-[#2a2a2a]">3. Descrição do Serviço</h3>
    <p><strong>Tipo:</strong> {os.serviceType}{os.serviceType === 'Outro' ? `: ${os.serviceTypeOther}` : ''}</p>
    <p><strong>Descrição:</strong></p>
    <p className="mt-1 text-gray-300 whitespace-pre-wrap">{os.description || 'Não informada'}</p>
  </div>
);

// --- Sub-componente para o Bloco de Custos OSI ---
const OSICosts = ({ costs, hasCost }) => {
  if (!hasCost) {
    return (
      <>
        <h3 className="text-lg font-semibold text-gray-300 pt-4 border-t border-[#2a2a2a]">4. Custos Envolvidos</h3>
        <p className="text-gray-400">(X) Sem custos adicionais</p>
      </>
    );
  }
  
  const totalCost = (costs?.dailyRate || 0) + (costs?.fuel || 0) + (costs?.food || 0) + (costs?.others || 0);

  return (
    <>
      <h3 className="text-lg font-semibold text-gray-300 pt-4 border-t border-[#2a2a2a]">4. Custos Envolvidos</h3>
      <p className="text-gray-400 mb-2">(X) Com custos – Detalhar abaixo:</p>
      <div className="space-y-2 text-gray-300 pl-4">
        {costs?.dailyRate > 0 && <p>Diária de profissional: R$ {costs.dailyRate.toFixed(2)}</p>}
        {costs?.fuel > 0 && <p>Combustível/deslocamento: R$ {costs.fuel.toFixed(2)}</p>}
        {costs?.food > 0 && <p>Alimentação: R$ {costs.food.toFixed(2)}</p>}
        {costs?.others > 0 && <p>Outros: R$ {costs.others.toFixed(2)} {costs.othersDescription ? `(${costs.othersDescription})` : ''}</p>}
        <p className="font-bold pt-2 border-t border-[#2a2a2a]">Total Estimado: R$ {totalCost.toFixed(2)}</p>
      </div>
    </>
  );
};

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

  if (error) { /* ... (tela de erro) ... */ }
  if (!os) { /* ... (tela de OS não encontrada) ... */ }

  // --- Definições de Variáveis ---
  const apiRoot = baseURL.replace('/api', '');
  const fileToLoad = os.fileUrl
    ? `${apiRoot}/api/os/file-proxy?url=${encodeURIComponent(os.fileUrl)}&token=${user.token}`
    : null;

  // Variáveis de fluxo
  const isOSI = os.type === 'OSI - Ordem de Serviço Interna';
  const isScience = os.type?.includes('[Ciência]');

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
              {/* CARD PRINCIPAL DE DETALHES */}
              <div className="bg-[#181818] border border-[#2a2a2a] p-6 rounded-xl shadow">
                <h1 className="text-2xl font-semibold mb-1 break-words">{os.title}</h1>
                <p className="text-sm text-blue-400 mb-4">{os.type}</p>
                <div className="space-y-3 text-gray-400 border-t border-[#2a2a2a] pt-4">
                  <p><strong>Status:</strong> {os.status}</p>
                  
                  {/* Renderiza os blocos do template OSI */}
                  <OSIDetails os={os} />
                  <OSICosts costs={os.costs} hasCost={os.hasCost} />

                  {/* 6. Observações Gerais */}
                  {os.generalObservations && (
                    <>
                      <h3 className="text-lg font-semibold text-gray-300 pt-4 border-t border-[#2a2a2a]">6. Observações Gerais</h3>
                      <p className="mt-1 text-gray-300 whitespace-pre-wrap">{os.generalObservations}</p>
                    </>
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
              <OSIActions 
                os={os} user={user} isOSI={isOSI} isScience={isScience}
                isSubmitting={isSubmitting}
                onApprove={() => handleUpdateStatus('Aprovada')}
                onReject={() => setIsModalOpen(true)}
                onAcknowledge={handleAcknowledge}
              />
            </motion.div>

            {/* Coluna Direita: Visualização do Arquivo */}
            {fileToLoad ? (
              <motion.div /* ... (iframe de visualização) ... */>
                {/* ... (código do iframe como antes) ... */}
              </motion.div>
            ) : (
              <div className="md:col-span-2 ...">
                {/* ... (código "Nenhum Documento Anexado" como antes) ... */}
              </div>
            )}
          </div>
        </main>
        <Modal /* ... (modal de reprovação como antes) ... */>
          {/* ... (formulário do modal como antes) ... */}
        </Modal>
      </div>
    );
  }

  // --- LAYOUT 2: FLUXO CIÊNCIA (Layout Antigo) ---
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
              <h1 className="text-2xl font-semibold mb-1 break-words">{os.title}</h1>
              <p className="text-sm text-blue-400 mb-4">{os.type}</p>
              <div className="space-y-3 text-gray-400 border-t border-[#2a2a2a] pt-4">
                <p><strong>Status:</strong> {os.status}</p>
                <p><strong>Solicitante:</strong> {os.solicitante?.name || 'Não informado'}</p>
                <p><strong>Setor:</strong> {os.solicitante?.sector || 'Não informado'}</p>
                <p><strong>Enviada em:</strong> {new Date(os.createdAt).toLocaleDateString()}</p>
                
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
            <OSIActions 
              os={os} user={user} isOSI={isOSI} isScience={isScience}
              isSubmitting={isSubmitting}
              onApprove={() => handleUpdateStatus('Aprovada')}
              onReject={() => setIsModalOpen(true)}
              onAcknowledge={handleAcknowledge}
            />
          </motion.div>

          {/* Coluna Direita: Visualização do Arquivo */}
          {fileToLoad ? (
             <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="md:col-span-2 bg-[#181818] border border-[#2a2a2a] rounded-xl shadow overflow-hidden"
            >
              <div className="p-4 border-b border-[#2a2a2a]">
                <h2 className="text-lg font-semibold">Visualização do Documento Anexado</h2>
              </div>
              <iframe
                src={fileToLoad}
                className="w-full h-[80vh] border-none bg-white"
                title="Documento OS"
              />
            </motion.div>
          ) : (
            <div className="md:col-span-2 flex items-center justify-center h-[85vh] bg-[#181818] rounded-lg border-2 border-dashed border-[#2a2a2a]">
              <div className="text-center">
                 {/* ... (SVG e texto "Nenhum Documento Anexado") ... */}
                 <h3 className="mt-2 text-lg font-medium text-gray-300">Nenhum Documento Anexado</h3>
              </div>
            </div>
          )}
        </div>
      </main>
      {/* O Modal de Reprovação é o mesmo para o Fluxo OSI */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Justificativa para Reprovação"
      >
        <form onSubmit={handleReprovalSubmit} className="space-y-4">
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            className="w-full h-32 bg-[#111] border border-[#2a2a2a] text-gray-100 p-2 rounded-md focus:ring-2 focus:ring-gray-600"
            placeholder="Descreva o motivo..."
            required
          />
          <div className="flex justify-end gap-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-[#2a2a2a] rounded-md hover:bg-[#333]">Cancelar</button>
            <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md text-white font-medium disabled:bg-gray-500">
              {isSubmitting ? 'Confirmando...' : 'Confirmar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default OSDetailPage;