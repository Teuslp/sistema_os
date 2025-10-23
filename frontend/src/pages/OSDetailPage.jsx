import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api, { baseURL } from '../services/api.js';
import Navbar from '../components/Navbar.jsx';
import Modal from '../components/Modal.jsx';
import { toast } from 'react-toastify';

// --- Helper ---
const isImageUrl = (url) => url ? /\.(jpg|jpeg|png|gif|bmp|webp|svg)(\?.*)?$/i.test(url) : false;

// --- Subcomponentes ---
const DetailRow = ({ label, value }) => (
  <div className="grid grid-cols-3 gap-4 py-1">
    <div className="font-semibold text-gray-700">{label}</div>
    <div className="col-span-2 text-gray-800 break-words">{value || 'Não informado'}</div>
  </div>
);

const OSIDetails = ({ os }) => (
  <div className="space-y-6">
    <section className="bg-gray-50 p-4 rounded shadow-sm border border-gray-200">
      <h2 className="bg-gray-200 px-2 py-1 font-semibold rounded text-gray-700 mb-3">1. Solicitante</h2>
      <div className="space-y-1">
        <DetailRow label="Nome" value={os.solicitante?.name} />
        <DetailRow label="Função" value={os.solicitante?.position} />
        <DetailRow label="Setor" value={os.solicitante?.sector} />
      </div>
    </section>
    <section className="bg-gray-50 p-4 rounded shadow-sm border border-gray-200">
      <h2 className="bg-gray-200 px-2 py-1 font-semibold rounded text-gray-700 mb-3">2. Profissional Responsável</h2>
      <div className="space-y-1">
        <DetailRow label="Nome" value={os.executor?.name} />
        <DetailRow label="Data Prevista" value={os.expectedExecutionDate ? new Date(os.expectedExecutionDate).toLocaleDateString('pt-BR') : 'N/A'} />
      </div>
    </section>
    <section className="bg-gray-50 p-4 rounded shadow-sm border border-gray-200">
      <h2 className="bg-gray-200 px-2 py-1 font-semibold rounded text-gray-700 mb-3">3. Descrição do Serviço</h2>
      <div className="space-y-1">
        <DetailRow label="Tipo" value={os.serviceType === 'Outro' ? `${os.serviceType}: ${os.serviceTypeOther || ''}` : os.serviceType} />
      </div>
      <div className="mt-3 pt-2 border-t border-gray-200">
        <div className="font-semibold text-gray-700 mb-1">Descrição Detalhada:</div>
        <p className="whitespace-pre-wrap text-gray-800">{os.description || 'Não informada'}</p>
      </div>
    </section>
  </div>
);

const OSICosts = ({ costs, hasCost }) => {
  const safeCosts = costs || {};
  const total = (safeCosts.dailyRate || 0) + (safeCosts.fuel || 0) + (safeCosts.food || 0) + (safeCosts.others || 0);

  return (
    <section className="bg-gray-50 p-4 rounded shadow-sm border border-gray-200">
      <h2 className="bg-gray-200 px-2 py-1 font-semibold rounded text-gray-700 mb-3">4. Custos Envolvidos</h2>
      {!hasCost ? (
        <p className="text-gray-500 italic mt-2">Sem custos adicionais informados.</p>
      ) : (
        <div className="space-y-1 mt-2">
          {safeCosts.dailyRate > 0 && <DetailRow label="Diária" value={`R$ ${safeCosts.dailyRate.toFixed(2)}`} />}
          {safeCosts.fuel > 0 && <DetailRow label="Combustível/Deslocamento" value={`R$ ${safeCosts.fuel.toFixed(2)}`} />}
          {safeCosts.food > 0 && <DetailRow label="Alimentação" value={`R$ ${safeCosts.food.toFixed(2)}`} />}
          {safeCosts.others > 0 && <DetailRow label="Outros" value={`R$ ${safeCosts.others.toFixed(2)} ${safeCosts.othersDescription ? `(${safeCosts.othersDescription})` : ''}`} />}
          <div className="pt-2 mt-2 border-t border-gray-200">
            <DetailRow label="Total Estimado" value={`R$ ${total.toFixed(2)}`} />
          </div>
        </div>
      )}
    </section>
  );
};

const OSIActions = ({ os, user, isOSI, isScience, isSubmitting, onApprove, onReject, onAcknowledge }) => {
  // Only show actions for specific statuses and roles
  if (isOSI && os.status === 'Pendente Financeiro' && ['aprovador', 'admin'].includes(user.role)) {
    return (
      <section className="mt-8 pt-6 border-t border-gray-300">
        <h2 className="text-xl font-bold text-gray-700 mb-4">Ações Requeridas (Financeiro)</h2>
        <div className="flex gap-4">
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} onClick={onApprove} disabled={isSubmitting} className="flex-1 bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 disabled:bg-gray-400 transition-colors">
            {isSubmitting ? 'Aprovando...' : 'Aprovar'}
          </motion.button>
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} onClick={onReject} disabled={isSubmitting} className="flex-1 bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 disabled:bg-gray-400 transition-colors">
            Reprovar
          </motion.button>
        </div>
      </section>
    );
  }

  if (isScience && os.status === 'Aguardando Ciência' && ['aprovador', 'admin'].includes(user.role)) {
    return (
      <section className="mt-8 pt-6 border-t border-gray-300">
        <h2 className="text-xl font-bold text-gray-700 mb-4">Ação Requerida</h2>
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} onClick={onAcknowledge} disabled={isSubmitting} className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:bg-gray-400 transition-colors">
          {isSubmitting ? 'Confirmando...' : 'Confirmar Ciência'}
        </motion.button>
      </section>
    );
  }

  // No actions shown for old types or other statuses
  return null;
};

// --- Componente Principal ---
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
        console.error(err);
        setError('Falha ao buscar detalhes da OS.');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDetails();
  }, [id]);

  const handleUpdateStatus = async (status, reason = null) => {
    setIsSubmitting(true);
    try {
      await api.put(`/os/${id}/status`, { status, rejectionReason: reason });
      toast.success(`OS ${status.toLowerCase()} com sucesso!`);
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Erro ao atualizar OS.');
      setIsSubmitting(false);
    }
  };

  const handleAcknowledge = async () => {
    setIsSubmitting(true);
    try {
      await api.put(`/os/${id}/acknowledge`);
      toast.success('Ciência confirmada com sucesso!');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Erro ao processar a solicitação.');
      setIsSubmitting(false);
    }
  };

  const handleReprovalSubmit = (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) return toast.warn('A justificativa é obrigatória.');
    handleUpdateStatus('Reprovada', rejectionReason);
    setIsModalOpen(false);
  };

  // --- Telas de Loading e Erro (com fundo claro) ---
  if (loading || !user) return <div className="min-h-screen flex items-center justify-center text-gray-500 bg-gray-100 pt-16">Carregando...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-600 bg-gray-100 pt-16">{error}</div>;
  if (!os) return <div className="min-h-screen flex items-center justify-center text-red-600 bg-gray-100 pt-16">OS não encontrada.</div>;

  // --- Definições de Variáveis (como antes) ---
  const apiRoot = baseURL.replace('/api', '');
  const fileToLoad = os.fileUrl ? `${apiRoot}/api/os/file-proxy?url=${encodeURIComponent(os.fileUrl)}&token=${user.token}` : null;
  const isOSI = os.type === 'OSI - Ordem de Serviço Interna';
  const isScience = os.type?.includes('[Ciência]');
  const isImage = isImageUrl(os.fileUrl);

  // Status Color Logic (como antes)
  let statusColorClasses = 'bg-gray-200 text-gray-700';
  if (os.status === 'Pendente Financeiro' || os.status === 'Aguardando Ciência') statusColorClasses = 'bg-yellow-100 text-yellow-700 border border-yellow-300';
  else if (os.status === 'Aprovada' || os.status === 'Finalizada') statusColorClasses = 'bg-green-100 text-green-700 border border-green-300';
  else if (os.status === 'Reprovada') statusColorClasses = 'bg-red-100 text-red-700 border border-red-300';

  // ==============================================
  // CÁLCULO DA DATA DE EXPIRAÇÃO (REINTRODUZIDO)
  // ==============================================
  let expirationDate = null;
  const targetStatuses = ['Aprovada', 'Reprovada', 'Finalizada'];
  if (targetStatuses.includes(os.status) && os.fileUrl) {
    const completionDate = new Date(os.updatedAt);
    completionDate.setDate(completionDate.getDate() + 180); // Adiciona 180 dias
    expirationDate = completionDate.toLocaleDateString('pt-BR');
  }
  // ==============================================
  // FIM DO CÁLCULO
  // ==============================================


  // =============================================================
  // CORREÇÃO: Removido bg-[#0f0f0f] e text-gray-100 do container
  // =============================================================
  return (
    <div className="min-h-screen font-sans"> {/* Fundo virá do body/Layout */}
      <Navbar />
      {/* pt-24 para compensar navbar fixa */}
      <main className="py-10 px-6 flex justify-center pt-24">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white text-gray-800 rounded-xl shadow-2xl w-full max-w-5xl p-10 space-y-8">

          {/* Cabeçalho Comum */}
          <header className="border-b border-gray-300 pb-4 flex justify-between items-start flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold break-words">{os.title}</h1>
              <p className="text-gray-600 mt-1">{os.type || 'Tipo não especificado'}</p>
              {isOSI && os.osNumber && <p className="text-gray-600 mt-1">Nº OS: {os.osNumber}</p>}
              <p className="text-sm text-gray-500 mt-2">
                Solicitado por: {os.solicitante?.name || 'N/A'} em {new Date(os.createdAt).toLocaleDateString('pt-BR')}
              </p>
            </div>
            <span className={`inline-block px-3 py-1 text-sm font-semibold rounded-full whitespace-nowrap ${statusColorClasses}`}>
              {os.status}
            </span>
          </header>

          {/* ============================================================= */}
          {/* RENDERIZAÇÃO CONDICIONAL COM FALLBACK */}
          {/* ============================================================= */}

          {/* --- BLOCO OSI --- */}
          {isOSI && (
            <>
              <OSIDetails os={os} />
              <OSICosts costs={os.costs} hasCost={os.hasCost} />
              {/* Seção 5: Aprovações (OSI) */}
              <section className="bg-gray-50 p-4 rounded shadow-sm border border-gray-200">
                <h2 className="bg-gray-200 px-2 py-1 font-semibold rounded text-gray-700 mb-3">5. Aprovações</h2>
                <DetailRow
                  label="Financeiro"
                  value={`${os.status === 'Aprovada' ? 'Aprovado' : os.status === 'Reprovada' ? 'Reprovado' : 'Pendente'} ${os.aprovador ? `por ${os.aprovador.name}` : ''} ${os.updatedAt && (os.status === 'Aprovada' || os.status === 'Reprovada') ? ` em ${new Date(os.updatedAt).toLocaleDateString('pt-BR')}` : ''}`}
                />
                {os.status === 'Reprovada' && os.rejectionReason && (
                  <div className="mt-2 pt-2 border-t border-gray-200 text-red-700">
                    <strong>Motivo:</strong> {os.rejectionReason}
                  </div>
                )}
              </section>
              {/* Seção 6: Observações (OSI) */}
              {os.generalObservations && (
                <section className="bg-gray-50 p-4 rounded shadow-sm border border-gray-200">
                  <h2 className="bg-gray-200 px-2 py-1 font-semibold rounded text-gray-700 mb-2">6. Observações Gerais</h2>
                  <p className="whitespace-pre-wrap mt-2">{os.generalObservations}</p>
                </section>
              )}
            </>
          )}

          {/* --- BLOCO CIÊNCIA --- */}
          {isScience && (
            <section className="bg-gray-50 p-6 rounded shadow-sm border border-gray-200 space-y-4">
              <h2 className="text-xl font-bold text-gray-700 border-b border-gray-200 pb-2 mb-4">Detalhes da Comunicação</h2>
              <DetailRow label="Solicitante" value={`${os.solicitante?.name || 'N/A'} (${os.solicitante?.sector || 'N/A'})`} />
              {os.aprovador && os.status === 'Finalizada' && (
                <DetailRow label="Ciência Confirmada" value={`${os.aprovador.name} em ${new Date(os.updatedAt).toLocaleDateString('pt-BR')}`} />
              )}
              <div className="pt-2 border-t border-gray-200">
                <div className="font-semibold text-gray-700 mb-1">Descrição:</div>
                <p className="whitespace-pre-wrap text-gray-800">{os.description || 'Não informada'}</p>
              </div>
              {os.generalObservations && (
                <div className="pt-2 border-t border-gray-200">
                  <div className="font-semibold text-gray-700 mb-1">Observações:</div>
                  <p className="whitespace-pre-wrap text-gray-800">{os.generalObservations}</p>
                </div>
              )}
            </section>
          )}

          {/* --- BLOCO FALLBACK (Para Tipos Antigos) --- */}
          {!isOSI && !isScience && (
              <section className="bg-gray-50 p-6 rounded shadow-sm border border-gray-200 space-y-4">
                 <h2 className="text-xl font-bold text-gray-700 border-b border-gray-200 pb-2 mb-4">Detalhes da OS (Tipo Antigo/Desconhecido)</h2>
                 <DetailRow label="Solicitante" value={`${os.solicitante?.name || 'N/A'} (${os.solicitante?.sector || 'N/A'})`} />
                  {os.aprovador && (os.status === 'Aprovada' || os.status === 'Reprovada' || os.status === 'Finalizada') && (
                     <DetailRow label={os.status} value={`${os.aprovador.name} em ${new Date(os.updatedAt).toLocaleDateString('pt-BR')}`} />
                 )}
                 {os.status === 'Reprovada' && os.rejectionReason && (
                    <div className="mt-2 pt-2 border-t border-gray-200 text-red-700">
                       <strong>Motivo:</strong> {os.rejectionReason}
                    </div>
                  )}
                 <div className="pt-2 border-t border-gray-200">
                    <div className="font-semibold text-gray-700 mb-1">Descrição:</div>
                    <p className="whitespace-pre-wrap text-gray-800">{os.description || 'Não informada'}</p>
                 </div>
                 {os.generalObservations && (
                    <div className="pt-2 border-t border-gray-200">
                       <div className="font-semibold text-gray-700 mb-1">Observações:</div>
                       <p className="whitespace-pre-wrap text-gray-800">{os.generalObservations}</p>
                    </div>
                 )}
            </section>
          )}
          {/* ============================================================= */}
          {/* FIM DA RENDERIZAÇÃO CONDICIONAL */}
          {/* ============================================================= */}

          {/* ============================================== */}
          {/* AVISO DE EXPIRAÇÃO (REINTRODUZIDO) */}
          {/* ============================================== */}
          {expirationDate && (
            <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r shadow-sm mt-8"> {/* Adicionado mt-8 */}
              <h3 className="font-semibold text-yellow-800">Aviso de Exclusão de Arquivo</h3>
              <p className="mt-1 text-sm text-yellow-700">
                O arquivo anexado a esta OS será excluído automaticamente em{' '}
                <span className="font-bold">{expirationDate}</span> (180 dias após a conclusão).
              </p>
            </div>
          )}
          {/* ============================================== */}
          {/* FIM DO AVISO */}
          {/* ============================================== */}

          {/* Ações (Comum a todos os tipos agora) */}
          <OSIActions os={os} user={user} isOSI={isOSI} isScience={isScience} isSubmitting={isSubmitting}
            onApprove={() => handleUpdateStatus('Aprovada')}
            onReject={() => setIsModalOpen(true)}
            onAcknowledge={handleAcknowledge} />

          {/* Anexo (Comum a todos os tipos) */}
          {fileToLoad ? (
            <section className="mt-8 pt-6 border-t border-gray-300">
              <h2 className="text-xl font-bold text-gray-700 mb-4">Anexo</h2>
              <div className="relative mx-auto bg-white border border-gray-200 shadow-lg rounded-lg overflow-hidden max-w-3xl">
                {isImage ? (
                  <img src={fileToLoad} alt="Anexo da OS" className="block w-full h-auto object-contain max-h-[70vh]" />
                ) : (
                  <iframe src={fileToLoad} title="Documento OS" className="w-full h-[80vh] border-none" />
                )}
              </div>
            </section>
          ) : (
            <div className="mt-8 pt-6 border-t border-gray-300 border-dashed border-gray-300 rounded p-8 text-center text-gray-500 italic">
              Nenhum Documento Anexado
            </div>
          )}

          <footer className="mt-10 pt-4 border-t border-gray-300 text-gray-500 text-sm text-right">
            Sistema OS - CAMESO
          </footer>
        </motion.div>
      </main>

      {/* Modal de Reprovação */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Justificativa para Reprovação">
        <form onSubmit={handleReprovalSubmit} className="space-y-4">
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Informe a justificativa para reprovação..."
            className="w-full p-3 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-red-400 text-gray-800"
            rows={5}
            required
          />
          <div className="flex justify-end gap-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="py-2 px-4 rounded bg-gray-300 text-gray-800 hover:bg-gray-400 transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={isSubmitting} className="py-2 px-6 rounded bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300 transition-colors">
              {isSubmitting ? 'Enviando...' : 'Enviar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default OSDetailPage;