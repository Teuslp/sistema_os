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
      setOs(null);
      try {
        const res = await api.get(`/os/${id}`);
        setOs(res.data);
      } catch (err) {
        console.error('Erro ao buscar detalhes da OS:', err);
        setError('Falha ao buscar detalhes da OS. Verifique se a OS existe ou tente novamente.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchDetails();
    } else {
      setError('ID da OS não encontrado na URL.');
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
      toast.error('Erro ao atualizar OS.');
      console.error('Erro ao atualizar status:', err);
      setIsSubmitting(false);
    }
  };

  const handleReprovalSubmit = (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) return toast.warn('A justificativa é obrigatória.');
    handleUpdateStatus('Reprovada', rejectionReason);
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen text-gray-100 font-inter">
        <main className="max-w-7xl mx-auto py-10 px-6 pt-24">
          <p className="text-center text-gray-400 mt-10">Carregando...</p>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen text-gray-100 font-inter">
        <main className="max-w-7xl mx-auto py-10 px-6 pt-24">
          <p className="text-center text-red-500 mt-10">{error}</p>
        </main>
      </div>
    );
  }

  if (!os) {
    return (
      <div className="min-h-screen text-gray-100 font-inter">
        <main className="max-w-7xl mx-auto py-10 px-6 pt-24">
          <p className="text-center text-red-500 mt-10">
            Erro: Não foi possível carregar os dados da OS.
          </p>
        </main>
      </div>
    );
  }

  let expirationDate = null;
  if ((os.status === 'Aprovada' || os.status === 'Reprovada') && os.fileUrl) {
    const completionDate = new Date(os.updatedAt);
    completionDate.setDate(completionDate.getDate() + 180);
    expirationDate = completionDate.toLocaleDateString('pt-BR');
  }

  const apiRoot = baseURL.replace('/api', '');
  const fileToLoad = os.fileUrl
    ? `${apiRoot}/api/os/file-proxy?url=${encodeURIComponent(os.fileUrl)}&token=${user.token}`
    : null;

  return (
    <div className="text-gray-100 font-inter">
      <main className="max-w-7xl mx-auto py-10 px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:col-span-1 space-y-6"
          >
            <div className="bg-[#181818] border border-[#2a2a2a] p-6 rounded-xl shadow">
              <h1 className="text-2xl font-semibold mb-4 break-words">
                {os.title || 'Título Indefinido'}
              </h1>
              <p className="text-gray-400">
                <strong>Status:</strong> {os.status || 'N/A'}
              </p>
              <p className="text-gray-400">
                <strong>Solicitante:</strong> {os.solicitante?.name || 'Não informado'}
              </p>
              <p className="text-gray-400">
                <strong>Enviada em:</strong>{' '}
                {os.createdAt ? new Date(os.createdAt).toLocaleDateString() : '--/--/----'}
              </p>

              {os.observation && (
                <div className="mt-3 pt-3 border-t border-[#2a2a2a] text-gray-400">
                  <strong>Observação:</strong>
                  <p className="mt-1 text-gray-300 whitespace-pre-wrap">{os.observation}</p>
                </div>
              )}
            </div>

            {os.status === 'Reprovada' && os.rejectionReason && (
              <div className="bg-red-500/10 border-l-4 border-red-500 p-4 rounded-r-xl text-red-300">
                <strong>Justificativa da reprovação:</strong>
                <p className="mt-1 text-sm">{os.rejectionReason}</p>
              </div>
            )}

            {expirationDate && (
              <div className="bg-yellow-500/10 border-l-4 border-yellow-500 p-4 rounded-r-xl text-yellow-300">
                <strong>Válido até:</strong> {expirationDate}
              </div>
            )}

            {user.role === 'aprovador' && os.status === 'Pendente' && (
              <div className="flex gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  onClick={() => handleUpdateStatus('Aprovada')}
                  disabled={isSubmitting}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium"
                >
                  Aprovar
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setIsModalOpen(true)}
                  disabled={isSubmitting}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium"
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

            {fileToLoad ? (
              <iframe
                src={fileToLoad}
                className="w-full h-[80vh] border-none bg-white"
                title="Documento OS"
              ></iframe>
            ) : (
              <div className="w-full h-[80vh] flex items-center justify-center text-gray-500">
                Nenhum documento anexado.
              </div>
            )}
          </motion.div>
        </div>
      </main>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Justificativa para Reprovação"
      >
        <form onSubmit={handleReprovalSubmit} className="space-y-4">
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            className="w-full p-3 border border-gray-600 bg-[#121212] text-gray-200 rounded-lg"
            rows="4"
            placeholder="Descreva o motivo da reprovação..."
          ></textarea>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white"
            >
              Enviar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default OSDetailPage;
