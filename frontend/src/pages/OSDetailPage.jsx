import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api, { baseURL } from '../services/api.js';
import Navbar from '../components/Navbar.jsx';
import Modal from '../components/Modal.jsx';
import { toast } from 'react-toastify';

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
        setError('Falha ao buscar detalhes da OS. Verifique se ela existe ou tente novamente.');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDetails();
    else {
      setError('ID da OS não encontrado.');
      setLoading(false);
    }
  }, [id]);

  const handleUpdateStatus = async (status, reason = null) => {
    setIsSubmitting(true);
    try {
      await api.put(`/os/${id}/status`, { status, rejectionReason: reason });
      toast.success(`OS ${status.toLowerCase()} com sucesso!`);
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      console.error('Erro ao atualizar status:', err);
      toast.error('Erro ao atualizar OS.');
      setIsSubmitting(false);
    }
  };

  // --- NOVA FUNÇÃO ---
  const handleAcknowledge = async () => {
    setIsSubmitting(true);
    try {
      // Chama a nova rota definida no osRoutes.js
      await api.put(`/os/${id}/acknowledge`); 
      toast.success('Ciência confirmada com sucesso!');
      setTimeout(() => navigate('/dashboard'), 1500); // Volta ao dashboard
    } catch (err) {
      console.error('Erro ao confirmar ciência:', err);
      toast.error('Erro ao processar a solicitação.');
      setIsSubmitting(false);
    }
  };
  // --- FIM DA NOVA FUNÇÃO ---

  const handleReprovalSubmit = (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) return toast.warn('A justificativa é obrigatória.');
    handleUpdateStatus('Reprovada', rejectionReason);
  };

  // Estados de carregamento e erro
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
          <p className="text-center text-red-500 mt-10">
            Erro: Não foi possível carregar os dados da OS.
          </p>
        </main>
      </div>
    );
  }

  // Cálculo da data de expiração do arquivo
  let expirationDate = null;
  if (['Aprovada', 'Reprovada', 'Finalizada'].includes(os.status) && os.fileUrl) {
    const completionDate = new Date(os.updatedAt);
    completionDate.setDate(completionDate.getDate() + 180);
    expirationDate = completionDate.toLocaleDateString('pt-BR');
  }

  const apiRoot = baseURL.replace('/api', '');
  const fileToLoad = os.fileUrl
    ? `${apiRoot}/api/os/file-proxy?url=${encodeURIComponent(os.fileUrl)}&token=${user.token}`
    : null;

  const isScienceType = os.type?.includes('[Ciência]');

  return (
    <div className="text-gray-100 font-inter">
      <main className="max-w-7xl mx-auto py-10 px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Coluna da Esquerda: Detalhes e Ações */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:col-span-1 space-y-6"
          >
            {/* CARD PRINCIPAL DE DETALHES */}
            <div className="bg-[#181818] border border-[#2a2a2a] p-6 rounded-xl shadow">
              <h1 className="text-2xl font-semibold mb-1 break-words">
                {os.title || 'Título Indefinido'}
              </h1>
              <p className="text-sm text-blue-400 mb-4">{os.type || 'Tipo não definido'}</p>

              <div className="space-y-3 text-gray-400 border-t border-[#2a2a2a] pt-4">
                <p>
                  <strong>Status:</strong> {os.status || 'N/A'}
                </p>
                <p>
                  <strong>Solicitante:</strong> {os.solicitante?.name || 'Não informado'}
                </p>
                <p>
                  <strong>Setor Solicitante:</strong> {os.solicitante?.sector || 'Não informado'}
                </p>
                <p>
                  <strong>Enviada em:</strong>{' '}
                  {os.createdAt ? new Date(os.createdAt).toLocaleDateString() : '--/--/----'}
                </p>
                <p>
                  <strong>Urgência:</strong> {os.urgency || 'Não informada'}
                </p>
                {os.category && (
                  <p>
                    <strong>Categoria:</strong> {os.category}
                  </p>
                )}
                {os.costCenter && (
                  <p>
                    <strong>Centro de Custo:</strong> {os.costCenter}
                  </p>
                )}
                {os.estimatedValue && (
                  <p>
                    <strong>Valor Estimado:</strong> R${' '}
                    {os.estimatedValue.toLocaleString('pt-BR', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                )}

                {/* Descrição */}
                <div className="pt-2">
                  <p>
                    <strong>Descrição:</strong>
                  </p>
                  <p className="mt-1 text-gray-300 whitespace-pre-wrap">
                    {os.description || 'Não informada'}
                  </p>
                </div>
              </div>
            </div>

            {/* Observação do Solicitante */}
            {os.observation && (
              <div className="p-4 bg-blue-500/10 border-l-4 border-blue-500 rounded-r-xl">
                <h3 className="font-semibold text-blue-400">Observação do Solicitante</h3>
                <p className="mt-1 text-gray-300 whitespace-pre-wrap">{os.observation}</p>
              </div>
            )}

            {/* Motivo da Reprovação */}
            {os.status === 'Reprovada' && os.rejectionReason && (
              <div className="p-4 bg-red-500/10 border-l-4 border-red-500 rounded-r-xl">
                <h3 className="font-semibold text-red-400">Motivo da Reprovação</h3>
                <p className="mt-1 text-gray-300">{os.rejectionReason}</p>
              </div>
            )}

            {/* Aviso de Expiração */}
            {expirationDate && (
              <div className="p-4 bg-yellow-500/10 border-l-4 border-yellow-500 rounded-r-xl">
                <h3 className="font-semibold text-yellow-400">Aviso de Exclusão de Arquivo</h3>
                <p className="mt-1 text-gray-300">
                  Este arquivo será excluído em{' '}
                  <span className="font-bold">{expirationDate}</span>.
                </p>
              </div>
            )}

            {/* --- BLOCO DE AÇÃO 1: APROVAR/REPROVAR --- */}
            {/* (Verificação atualizada para incluir admin) */}
            {(user.role === 'aprovador' || user.role === 'admin') && os.status === 'Pendente' && !isScienceType && (
              <div>
                <h2 className="text-xl font-bold text-gray-100 mb-4">Ações</h2>
                <div className="flex gap-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    onClick={() => handleUpdateStatus('Aprovada')}
                    disabled={isSubmitting}
                    className="flex-1 bg-green-600 hover:bg-green-700 py-2 rounded-md text-white font-medium disabled:bg-gray-500 disabled:cursor-wait"
                  >
                    {isSubmitting ? 'Aprovando...' : 'Aprovar'}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    onClick={() => setIsModalOpen(true)}
                    disabled={isSubmitting}
                    className="flex-1 bg-red-600 hover:bg-red-700 py-2 rounded-md text-white font-medium disabled:bg-gray-500 disabled:cursor-wait"
                  >
                    Reprovar
                  </motion.button>
                </div>
              </div>
            )}

            {/* --- BLOCO DE AÇÃO 2: CONFIRMAR CIÊNCIA (NOVO) --- */}
            {(user.role === 'aprovador' || user.role === 'admin') && os.status === 'Aguardando Ciência' && (
              <div>
                <h2 className="text-xl font-bold text-gray-100 mb-4">Ação Requerida</h2>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  onClick={handleAcknowledge}
                  disabled={isSubmitting}
                  className="w-full bg-blue-600 hover:bg-blue-700 py-2 rounded-md text-white font-medium disabled:bg-gray-500 disabled:cursor-wait"
                >
                  {isSubmitting ? 'Confirmando...' : 'Confirmar Ciência'}
                </motion.button>
              </div>
            )}
            {/* --- FIM DO NOVO BLOCO --- */}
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
                <svg
                  className="mx-auto h-12 w-12 text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <h3 className="mt-2 text-lg font-medium text-gray-300">Nenhum Documento Anexado</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Esta OS foi criada sem um arquivo complementar.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Modal de Reprovação */}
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
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-[#2a2a2a] rounded-md hover:bg-[#333]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md text-white font-medium disabled:bg-gray-500"
            >
              {isSubmitting ? 'Confirmando...' : 'Confirmar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default OSDetailPage;