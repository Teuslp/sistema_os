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
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      toast.error('Ocorreu um erro ao atualizar a OS.');
      console.error(err);
      setIsSubmitting(false);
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

  // Lógica para calcular a data de expiração do arquivo
  let expirationDate = null;
  if ((os.status === 'Aprovada' || os.status === 'Reprovada') && os.fileUrl) {
    const completionDate = new Date(os.updatedAt);
    completionDate.setDate(completionDate.getDate() + 180); // Adiciona 180 dias
    expirationDate = completionDate.toLocaleDateString('pt-BR');
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Coluna da Esquerda: Detalhes e Ações */}
          <div className="md:col-span-1 space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Detalhes da OS</h1>
            <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800 break-words">{os.title}</h3>
              <div className="mt-4 space-y-2 text-gray-600">
                <p><strong>Status:</strong> {os.status}</p>
                <p><strong>Solicitante:</strong> {os.solicitante.name}</p>
                <p><strong>Enviada em:</strong> {new Date(os.createdAt).toLocaleDateString()}</p>
                {os.observation && <p><strong>Observação:</strong> {os.observation}</p>}
              </div>
            </div>

            {/* Card de Alerta com a Justificativa de Reprovação */}
            {os.status === 'Reprovada' && os.rejectionReason && (
              <div className="p-4 bg-red-50 border-l-4 border-red-400 rounded-r-lg">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-bold text-red-800">Motivo da Reprovação</h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p>{os.rejectionReason}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* NOVO: CARD DE AVISO DE EXPIRAÇÃO DO ARQUIVO */}
            {expirationDate && (
              <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-lg">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.487 0L14.86 11.7c.764 1.36-.217 3-1.743 3H6.883c-1.526 0-2.507-1.64-1.743-3L8.257 3.099zM10 13a1 1 0 100 2 1 1 0 000-2zm-1-8a1 1 112 0V7a1 1 0 11-2 0V5z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-bold text-yellow-800">Aviso de Exclusão de Arquivo</h3>
                    <div className="mt-2 text-sm text-yellow-700">
                      <p>Para otimização de armazenamento, este arquivo será permanentemente excluído em <span className="font-semibold">{expirationDate}</span>.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Ações do Aprovador */}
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
          
          {/* Coluna da Direita: Visualizador do Documento */}
          <div className="md:col-span-2">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Visualização do Documento</h2>
            {os.fileUrl ? (
              <div>
                <div className="w-full h-[85vh] bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
                  <iframe
                    src={os.fileUrl}
                    className="w-full h-full border-none"
                    title="Visualizador de OS"
                  >
                    <p>Seu navegador não suporta a visualização de PDFs.</p>
                  </iframe>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center w-full h-[85vh] bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <div className="text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                  <h3 className="mt-2 text-lg font-medium text-gray-900">Arquivo Arquivado</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Este documento já ultrapassou o tempo de vida de 180 dias e não está mais disponível.
                  </p>
                </div>
              </div>
            )}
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