import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import StatCard from '../components/StatCard.jsx';
import { Link } from 'react-router-dom';

// --- (Componente StatusIcon permanece o mesmo) ---
const StatusIcon = ({ status }) => {
  const base = "h-4 w-4 mr-1.5";
  // ATUALIZADO: Inclui 'Pendente Financeiro'
  if (status === 'Pendente Financeiro' || status === 'Aguardando Ciência')
    return <svg className={`${base} text-yellow-400`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>;
  if (status === 'Aprovada' || status === 'Finalizada')
    return <svg className={`${base} text-green-400`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>;
  if (status === 'Reprovada')
    return <svg className={`${base} text-red-400`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>;
  return null;
};


// --- (Componente OSCard permanece o mesmo) ---
const OSCard = ({ os }) => {
    let statusBgColor = 'bg-gray-500/10 text-gray-400 border-gray-500/30'; // Default
    
    // ATUALIZADO: Inclui 'Pendente Financeiro'
    if (os.status === 'Pendente Financeiro' || os.status === 'Aguardando Ciência') {
        statusBgColor = 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30';
    } else if (os.status === 'Aprovada' || os.status === 'Finalizada') {
        statusBgColor = 'bg-green-500/10 text-green-400 border border-green-500/30';
    } else if (os.status === 'Reprovada') {
        statusBgColor = 'bg-red-500/10 text-red-400 border border-red-500/30';
    }

    const isOSI = os.type === 'OSI - Ordem de Serviço Interna';

    return (
      <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
        className="p-5 bg-[#181818] border border-[#2a2a2a] rounded-xl shadow hover:shadow-lg transition-all text-gray-100"
      >
        <Link to={`/os/${os._id}`}>
          <div className="flex items-center justify-between">
            <p className="text-lg font-semibold text-gray-100 truncate pr-4">
              {isOSI && os.osNumber ? (
                <span className="text-blue-400 mr-2">[{os.osNumber}]</span>
              ) : null}
              {os.title || 'Título Indefinido'}
            </p>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${statusBgColor}`}>
              <StatusIcon status={os.status} />
              {os.status || 'Status Indefinido'}
            </span>
          </div>
          <div className="mt-3 flex justify-between items-baseline">
            <p className="text-sm text-gray-400">
              Solicitante: <span className="text-gray-200">{os.solicitante?.name || 'Não informado'}</span>
            </p>
            <p className="text-xs text-gray-500">
              {os.status === 'Aprovada' || os.status === 'Reprovada' || os.status === 'Finalizada' ? 'Atualizada em' : 'Criada em'} {new Date(os.updatedAt || os.createdAt).toLocaleDateString()}
            </p>
          </div>
           {os.status === 'Reprovada' && os.rejectionReason && (
            <div className="mt-3 pt-3 border-t border-[#2a2a2a]">
              <p className="text-sm text-red-400"><strong>Motivo:</strong> {os.rejectionReason}</p>
            </div>
          )}
        </Link>
      </motion.div>
    );
};

// =============================================================
// COMPONENTE PRINCIPAL (COM FILTROS CORRIGIDOS E SEM ABREVIAÇÕES)
// =============================================================
const DashboardPage = () => {
  const { user } = useAuth();
  const [pendingApprovalList, setPendingApprovalList] = useState([]);
  const [pendingAcknowledgementList, setPendingAcknowledgementList] = useState([]);
  const [solicitanteOsList, setSolicitanteOsList] = useState([]); 
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // ... (fetchData como antes, está correto) ...
    if (!user) { setLoading(false); return; }
    
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      setPendingApprovalList([]); 
      setPendingAcknowledgementList([]);
      setSolicitanteOsList([]);
      setStats(null);

      try {
        const osPromise = api.get('/os'); 
        const statsPromise = user.role === 'aprovador' ? api.get('/os/stats') : Promise.resolve(null); 
        
        const [osResponse, statsResponse] = await Promise.all([osPromise, statsPromise]);
        
        if (user.role === 'solicitante') {
            setSolicitanteOsList(Array.isArray(osResponse?.data) ? osResponse.data : []);
        } else if (user.role === 'aprovador' || user.role === 'admin') {
            setPendingApprovalList(Array.isArray(osResponse?.data?.pendingApproval) ? osResponse.data.pendingApproval : []);
            setPendingAcknowledgementList(Array.isArray(osResponse?.data?.pendingAcknowledgement) ? osResponse.data.pendingAcknowledgement : []);
             if (user.role === 'aprovador' && statsResponse?.data) { 
                setStats(statsResponse.data);
            }
        }

      } catch (err) { 
          console.error("Erro ao buscar dados do dashboard:", err);
          setError("Não foi possível carregar os dados. Tente atualizar a página.");
      } 
      finally { setLoading(false); }
    };
    fetchData();
  }, [user]);

  // =============================================================
  // CORREÇÃO: Atualiza os filtros do Solicitante
  // =============================================================
  const pendingOS = useMemo(() =>
    solicitanteOsList.filter(os =>
      os.status === 'Pendente Financeiro' || // <-- ADICIONADO
      os.status === 'Aguardando Ciência'
    ), [solicitanteOsList]);

  const finishedOS = useMemo(() =>
    solicitanteOsList.filter(os =>
      os.status !== 'Pendente Financeiro' && // <-- ADICIONADO
      os.status !== 'Aguardando Ciência'
    ), [solicitanteOsList]);
  // =============================================================
  // FIM DA CORREÇÃO
  // =============================================================

  if (!user && loading) { return <div className="min-h-screen flex items-center justify-center text-gray-300 bg-[#0f0f0f]">Carregando usuário...</div>; }
  if (!user && !loading) { return <div className="min-h-screen flex items-center justify-center text-red-500 bg-[#0f0f0f]">Erro: Usuário não autenticado.</div>; }

  return (
    <div className="font-inter text-gray-100">
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 sm:px-0">
          
          {loading && <p className="text-gray-400 text-center mt-10">Carregando dados...</p>}
          {error && <p className="text-red-400 text-center mt-10">{error}</p>}

          {!loading && !error && (
            <>
              {/* Métricas (só aprovador) */}
              {user.role === 'aprovador' && stats && (
                 <motion.div 
                    initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10"
                  >
                   <StatCard title="Pendentes de Aprovação" value={stats.pendingCount ?? 0} />
                   <StatCard title="Aprovadas (30 dias)" value={stats.approvedLast30Days ?? 0} />
                   <StatCard title="Reprovadas (30 dias)" value={stats.reprovedLast30Days ?? 0} />
                 </motion.div>
              )}

              {/* Cabeçalho */}
              <div className="flex items-center justify-between mb-8">
                 <h1 className="text-3xl font-bold">
                   {user.role === 'aprovador' || user.role === 'admin' ? 'Seu Painel' : 'Minhas Solicitações'}
                 </h1>
                 {user.role === 'solicitante' && (
                   <Link to="/os/new" className="px-4 py-2 text-sm font-semibold text-gray-100 bg-[#222] border border-[#333] rounded-md hover:bg-[#2c2c2c] transition-all shadow-sm">
                     + Criar Nova OS
                   </Link>
                 )}
              </div>

              {/* Conteúdo Principal */}
              <div className="space-y-12">
                
                {/* VISÃO SOLICITANTE */}
                {user.role === 'solicitante' && (
                  <>
                    <section>
                      {/* USA A VARIÁVEL pendingOS CORRIGIDA */}
                      <h2 className="text-xl font-semibold text-gray-200 mb-4">Pendentes ({pendingOS.length})</h2>
                      <div className="space-y-4">
                        {pendingOS.length > 0 ? (
                          pendingOS.map(os => <OSCard key={os._id} os={os} />) 
                        ) : (
                          <p className="text-gray-500 p-4 bg-[#181818] rounded-md shadow-sm border border-[#2a2a2a]">Nenhuma OS pendente.</p>
                        )}
                      </div>
                    </section>
                    <section>
                      {/* USA A VARIÁVEL finishedOS CORRIGIDA */}
                      <h2 className="text-xl font-semibold text-gray-200 mb-4">Finalizadas ({finishedOS.length})</h2>
                      <div className="space-y-4">
                        {finishedOS.length > 0 ? (
                          finishedOS.map(os => <OSCard key={os._id} os={os} />)
                        ) : (
                          <p className="text-gray-500 p-4 bg-[#181818] rounded-md shadow-sm border border-[#2a2a2a]">Nenhuma OS finalizada.</p>
                        )}
                      </div>
                    </section>
                  </>
                )}

                {/* VISÃO APROVADOR / ADMIN */}
                {(user.role === 'aprovador' || user.role === 'admin') && (
                  <>
                    <section>
                      <h2 className="text-2xl font-bold text-blue-400 pb-4 border-b border-[#2a2a2a]">
                        Para sua Ciência ({pendingAcknowledgementList.length})
                      </h2>
                      {/* ============================================== */}
                      {/* RENDERIZAÇÃO COMPLETA */}
                      {/* ============================================== */}
                      <div className="mt-6 space-y-4">
                        {pendingAcknowledgementList.length > 0 ? (
                          pendingAcknowledgementList.map(os => <OSCard key={os._id} os={os} />)
                        ) : (
                          <p className="text-gray-500 p-4 bg-[#181818] rounded-md shadow-sm border border-[#2a2a2a]">Nenhuma OS aguardando ciência.</p>
                        )}
                      </div>
                    </section>
                  
                    <section>
                       <h2 className="text-2xl font-bold text-yellow-400 pb-4 border-b border-[#2a2a2a]">
                        Aguardando sua Aprovação ({pendingApprovalList.length})
                      </h2>
                      {/* ============================================== */}
                      {/* RENDERIZAÇÃO COMPLETA */}
                      {/* ============================================== */}
                      <div className="mt-6 space-y-4">
                         {pendingApprovalList.length > 0 ? (
                          pendingApprovalList.map(os => <OSCard key={os._id} os={os} />)
                        ) : (
                          <p className="text-gray-500 p-4 bg-[#181818] rounded-md shadow-sm border border-[#2a2a2a]">Nenhuma OS pendente de aprovação.</p>
                        )}
                      </div>
                    </section>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;