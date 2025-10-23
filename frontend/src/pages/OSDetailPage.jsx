import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api, { baseURL } from '../services/api.js';
import Navbar from '../components/Navbar.jsx';
import Modal from '../components/Modal.jsx';
import { toast } from 'react-toastify';
import { useReactToPrint } from 'react-to-print';

// --- IMPORTS DOS COMPONENTES DA SUBPASTA ---
import OSDetailHeader from './OSDetail/OSDetailHeader.jsx';
import OSILayout from './OSDetail/OSILayout.jsx';
import ScienceLayout from './OSDetail/ScienceLayout.jsx';
import LegacyLayout from './OSDetail/LegacyLayout.jsx';
import AttachmentViewer from './OSDetail/AttachmentViewer.jsx';
import OSIActions from './OSDetail/OSIActions.jsx';

// --- Helper ---
const isImageUrl = (url) => url ? /\.(jpg|jpeg|png|gif|bmp|webp|svg)(\?.*)?$/i.test(url) : false;

// --- Componente Principal Refatorado ---
const OSDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  // --- Estados ---
  const [os, setOs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  // --- REF E HOOK DE IMPRESSÃO (Usando contentRef) ---
  const componentRef = useRef();

  const handlePrint = useReactToPrint({
    contentRef: componentRef, // Passa a ref diretamente
    documentTitle: `OS_${os?.osNumber || os?.title || id}`,
    // Removemos pageStyle
    onBeforeGetContent: () => console.log('Print (contentRef): onBeforeGetContent - componentRef.current:', componentRef.current),
    onPrintError: (error) => console.error('Print Error (contentRef):', error),
  });

  // --- useEffect para buscar dados ---
  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true); setError(null);
      try {
        const res = await api.get(`/os/${id}`);
        setOs(res.data);
      } catch (err) { console.error(err); setError('Falha ao buscar detalhes da OS.'); }
      finally { setLoading(false); }
    };
    if (id) fetchDetails();
  }, [id]);

  // --- Handlers ---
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

  // --- Telas de Loading e Erro ---
  if (loading || !user) return <div className="min-h-screen flex items-center justify-center text-gray-500 bg-gray-100 pt-16">Carregando...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-600 bg-gray-100 pt-16">{error}</div>;
  if (!os) return <div className="min-h-screen flex items-center justify-center text-red-600 bg-gray-100 pt-16">OS não encontrada.</div>;

  // --- Definições de Variáveis ---
  const apiRoot = baseURL.replace('/api', '');
  const fileToLoad = os.fileUrl ? `${apiRoot}/api/os/file-proxy?url=${encodeURIComponent(os.fileUrl)}&token=${user.token}` : null;
  const isOSI = os.type === 'OSI - Ordem de Serviço Interna';
  const isScience = os.type?.includes('[Ciência]');

  // Cálculo da Data de Expiração
  let expirationDate = null;
  const targetStatuses = ['Aprovada', 'Reprovada', 'Finalizada'];
  if (targetStatuses.includes(os.status) && os.fileUrl) {
    const completionDate = new Date(os.updatedAt);
    completionDate.setDate(completionDate.getDate() + 180);
    expirationDate = completionDate.toLocaleDateString('pt-BR');
  }

  return (
    <div className="min-h-screen font-sans">
      <Navbar /> {/* Não impresso */}
      {/* Ajustado padding top para pt-20 */}
      <main className="py-10 px-6 flex justify-center pt-20">
        {/* ============================================== */}
        {/* CONTAINER IMPRIMÍVEL COM REF E ESTILOS PRINT SIMPLIFICADOS */}
        {/* ============================================== */}
        <motion.div
          ref={componentRef} // Ref aqui
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          // Estilos Tela: Fundo branco, padding grande, sombra
          // Estilos Print: Remove sombra, remove borda do card, PADDING REDUZIDO (p-6), margem adicionada (m-4), espaçamento reduzido
          className="bg-white text-gray-800 rounded-xl shadow-2xl w-full max-w-5xl p-10 space-y-6 print:shadow-none print:border-none print:p-6 print:m-4 print:space-y-4"
        >
          {/* ============================================== */}
          {/* FIM DA ALTERAÇÃO */}
          {/* ============================================== */}

          {/* Cabeçalho - O componente OSDetailHeader precisa ter seus print: styles internos */}
          <OSDetailHeader os={os} handlePrint={handlePrint} />

          {/* Renderização Condicional - Os layouts precisam ter seus print: styles internos */}
          {isOSI && <OSILayout os={os} />}
          {isScience && <ScienceLayout os={os} />}
          {!isOSI && !isScience && <LegacyLayout os={os} />}

          {/* Aviso de Expiração (print:hidden) */}
          {expirationDate && (
             <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r shadow-sm mt-6 print:hidden"> {/* Ajustado mt-6 */}
                <h3 className="font-semibold text-yellow-800">Aviso de Exclusão de Arquivo</h3>
                <p className="mt-1 text-sm text-yellow-700">
                  O arquivo anexado será excluído em <span className="font-bold">{expirationDate}</span>.
                </p>
             </div>
          )}

          {/* Ações (OSIActions já tem print:hidden internamente) */}
          <OSIActions
            os={os} user={user} isOSI={isOSI} isScience={isScience} isSubmitting={isSubmitting}
            onApprove={() => handleUpdateStatus('Aprovada')}
            onReject={() => setIsModalOpen(true)}
            onAcknowledge={handleAcknowledge}
          />

          {/* Anexo (AttachmentViewer já tem print:hidden internamente) */}
          <AttachmentViewer fileToLoad={fileToLoad} fileUrl={os.fileUrl} />

          {/* Footer (print:hidden) */}
          <footer className="mt-8 pt-4 border-t border-gray-300 text-gray-500 text-sm text-right print:hidden"> {/* Ajustado mt-8 */}
            Sistema OS - CAMESO
          </footer>
        </motion.div> {/* Fim do motion.div imprimível */}
      </main>

      {/* Modal de Reprovação (não impresso) */}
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