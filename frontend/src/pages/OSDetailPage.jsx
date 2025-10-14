import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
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
    const fetchOsDetails = async () => {
      try {
        const response = await api.get(`/os/${id}`);
        setOs(response.data);
      } catch (err) {
        setError('Falha ao buscar detalhes da OS.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOsDetails();
  }, [id]);

  const handleUpdateStatus = async (newStatus, reason = null) => {
    setIsSubmitting(true);
    try {
      await api.put(`/os/${id}/status`, { status: newStatus, rejectionReason: reason });
      toast.success(`OS ${newStatus.toLowerCase()} com sucesso!`);
      // Adicionamos um pequeno atraso para que o toast seja visível antes do redirecionamento
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500); // 1.5 segundos
    } catch (err) {
      toast.error('Ocorreu um erro ao atualizar a OS.');
      console.error(err);
      setIsSubmitting(false);
    } finally {
      // Movido para dentro do try/catch para não fechar em caso de erro
      // setIsSubmitting(false);
      setIsModalOpen(false);
    }
  };

  const handleReprovalSubmit = (event) => {
    event.preventDefault();
    if (!rejectionReason.trim()) {
      toast.warn('A justificativa é obrigatória.');
      return;
    }
    handleUpdateStatus('Reprovada', rejectionReason);
  };

  if (loading || !os) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <p className="text-center text-gray-500 mt-8">Carregando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <p className="text-center text-red-500 mt-8">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Detalhes da OS</h1>
            <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800 break-words">{os.title}</h3>
              <div className="mt-4 space-y-2 text-gray-600">
                <p><strong>Status:</strong> {os.status}</p>
                <p><strong>Solicitante:</strong> {os.solicitante.name}</p>
                <p><strong>Enviada em:</strong> {new Date(os.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
            {user.role === 'aprovador' && os.status === 'Pendente' && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Ações</h2>
                <div className="flex space-x-4">
                  <button
                    onClick={() => handleUpdateStatus('Aprovada')}
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-2 font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 transition-colors"
                  >
                    {isSubmitting ? 'Processando...' : 'Aprovar'}
                  </button>
                  <button
                    onClick={() => setIsModalOpen(true)}
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-2 font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-gray-400 transition-colors"
                  >
                    Reprovar
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="md:col-span-2">
            <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">Visualização do Documento</h2>
              </div>
              <div className="w-full h-[80vh]">
                <iframe
                  src={os.fileUrl}
                  className="w-full h-full border-none"
                  title="Visualizador de OS"
                >
                  <p>Seu navegador não suporta a visualização de PDFs.</p>
                </iframe>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Justificativa para Reprovação">
        <form onSubmit={handleReprovalSubmit} className="space-y-4">
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Descreva o motivo da reprovação aqui..."
            className="w-full h-32 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <div className="flex justify-end space-x-4 pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-gray-400"
            >
              {isSubmitting ? 'Enviando...' : 'Confirmar Reprovação'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default OSDetailPage;