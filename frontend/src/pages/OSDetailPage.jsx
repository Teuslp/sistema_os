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
      try {
        const res = await api.get(`/os/${id}`);
        setOs(res.data);
      } catch (err) {
        setError('Falha ao buscar detalhes da OS.');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleUpdateStatus = async (status, reason = null) => {
    setIsSubmitting(true);
    try {
      await api.put(`/os/${id}/status`, { status, rejectionReason: reason });
      toast.success(`OS ${status.toLowerCase()} com sucesso!`);
      setTimeout(() => navigate('/dashboard'), 1200);
    } catch {
      toast.error('Erro ao atualizar OS.');
      setIsSubmitting(false); // Garante que o botão seja reabilitado em caso de erro
    }
  };

  const handleReprovalSubmit = (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) return toast.warn('A justificativa é obrigatória.');
    handleUpdateStatus('Reprovada', rejectionReason);
  };

  if (loading || !user) return <div className="text-center text-gray-400 mt-10">Carregando...</div>;
  if (error) return <div className="text-center text-red-500 mt-10">{error}</div>;
  if (!os) return null;

  // =============================================================
  // 1. LÓGICA PARA CALCULAR A DATA DE EXPIRAÇÃO (REINTEGRADA)
  // =============================================================
  let expirationDate = null;
  if ((os.status === 'Aprovada' || os.status === 'Reprovada') && os.fileUrl) {
    const completionDate = new Date(os.updatedAt);
    completionDate.setDate(completionDate.getDate() + 180); // Adiciona 180 dias
    expirationDate = completionDate.toLocaleDateString('pt-BR');
  }

  const apiRoot = baseURL.replace('/api', '');
  const fileToLoad = `${apiRoot}/api/os/file-proxy?url=${encodeURIComponent(os.fileUrl)}&token=${user.token}`;

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-gray-100 font-inter">
      <Navbar />
      <main className="max-w-7xl mx-auto py-10 px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:col-span-1 space-y-6"
        >
          <div className="bg-[#181818] border border-[#2a2a2a] p-6 rounded-xl shadow">
            <h1 className="text-2xl font-semibold mb-4">{os.title}</h1>
            <p className="text-gray-400"><strong>Status:</strong> {os.status}</p>
            <p className="text-gray-400"><strong>Solicitante:</strong> {os.solicitante.name}</p>
            <p className="text-gray-400"><strong>Enviada em:</strong> {new Date(os.createdAt).toLocaleDateString()}</p>
            {os.observation && (
              <div className="mt-3 text-gray-400"><strong>Observação:</strong> {os.observation}</div>
            )}
          </div>

          {os.status === 'Reprovada' && os.rejectionReason && (
            <div className="bg-red-500/10 border-l-4 border-red-500 p-4 rounded-r-xl">
              <h3 className="font-semibold text-red-400">Motivo da Reprovação</h3>
              <p className="mt-1 text-gray-300">{os.rejectionReason}</p>
            </div>
          )}

          {/* ============================================================= */}
          {/* 2. CARD DE AVISO DE EXPIRAÇÃO DO ARQUIVO (REINTEGRADO E ESTILIZADO) */}
          {/* ============================================================= */}
          {expirationDate && (
            <div className="bg-yellow-500/10 border-l-4 border-yellow-500 p-4 rounded-r-xl">
                <h3 className="font-semibold text-yellow-400">Aviso de Exclusão de Arquivo</h3>
                <p className="mt-1 text-gray-300">
                  Para otimização de armazenamento, este arquivo será permanentemente excluído em <span className="font-bold">{expirationDate}</span>.
                </p>
            </div>
          )}

          {user.role === 'aprovador' && os.status === 'Pendente' && (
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
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:col-span-2 bg-[#181818] border border-[#2a2a2a] rounded-xl shadow overflow-hidden"
        >
          <div className="p-4 border-b border-[#2a2a2a]">
            <h2 className="text-lg font-semibold">Visualização do Documento</h2>
          </div>
          <iframe src={fileToLoad} className="w-full h-[80vh] border-none bg-white" title="Documento OS"></iframe>
        </motion.div>
      </main>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Justificativa para Reprovação">
        <form onSubmit={handleReprovalSubmit} className="space-y-4">
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            className="w-full h-32 bg-[#111] border border-[#2a2a2a] text-gray-100 p-2 rounded-md focus:ring-2 focus:ring-gray-600"
            placeholder="Descreva o motivo..."
          />
          <div className="flex justify-end gap-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-[#2a2a2a] rounded-md hover:bg-[#333]">
              Cancelar
            </button>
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