import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import StatCard from '../components/StatCard.jsx'; // Assume StatCard adapts or pass light props
import { Link } from 'react-router-dom';

// --- (Componente StatusIcon atualizado para cores claras) ---
const StatusIcon = ({ status }) => {
  const base = "h-4 w-4 mr-1.5";
  // Cores ajustadas para melhor contraste no fundo claro dos badges
  if (status === 'Pendente Financeiro' || status === 'Aguardando Ciência')
    return <svg className={`${base} text-yellow-700`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>;
  if (status === 'Aprovada' || status === 'Finalizada')
    return <svg className={`${base} text-green-700`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>;
  if (status === 'Reprovada')
    return <svg className={`${base} text-red-700`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>;
  return null;
};


// --- Componente OSCard ATUALIZADO para tema claro ---
const OSCard = ({ os }) => {
    // Cores de fundo e texto para os badges de status no tema claro
    let statusClasses = 'bg-gray-100 text-gray-600 border border-gray-300'; // Default
    if (os.status === 'Pendente Financeiro' || os.status === 'Aguardando Ciência') {
        statusClasses = 'bg-yellow-100 text-yellow-700 border border-yellow-300';
    } else if (os.status === 'Aprovada' || os.status === 'Finalizada') {
        statusClasses = 'bg-green-100 text-green-700 border border-green-300';
    } else if (os.status === 'Reprovada') {
        statusClasses = 'bg-red-100 text-red-700 border border-red-300';
    }

    const isOSI = os.type === 'OSI - Ordem de Serviço Interna';

    return (
      <motion.div
        whileHover={{ scale: 1.02, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }} // Sombra no hover
        transition={{ duration: 0.2 }}
        // ESTILO: Fundo branco, borda cinza clara, sombra sutil, texto escuro
        className="p-5 bg-white border border-gray-200 rounded-xl shadow-sm transition-all text-gray-800"
      >
        <Link to={`/os/${os._id}`}>
          <div className="flex items-center justify-between">
            {/* ESTILO: Texto escuro, cor azul para número OSI */}
            <p className="text-lg font-semibold text-gray-900 truncate pr-4">
              {isOSI && os.osNumber ? (
                <span className="text-blue-600 mr-2">[{os.osNumber}]</span>
              ) : null}
              {os.title || 'Título Indefinido'}
            </p>
            {/* ESTILO: Badges claros */}
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${statusClasses}`}>
              <StatusIcon status={os.status} />
              {os.status || 'Status Indefinido'}
            </span>
          </div>
          <div className="mt-3 flex justify-between items-baseline">
             {/* ESTILO: Texto cinza escuro/médio */}
            <p className="text-sm text-gray-600">
              Solicitante: <span className="text-gray-800">{os.solicitante?.name || 'Não informado'}</span>
            </p>
            <p className="text-xs text-gray-500">
              {os.status === 'Aprovada' || os.status === 'Reprovada' || os.status === 'Finalizada' ? 'Atualizada em' : 'Criada em'} {new Date(os.updatedAt || os.createdAt).toLocaleDateString()}
            </p>
          </div>
           {os.status === 'Reprovada' && os.rejectionReason && (
            // ESTILO: Borda clara, texto vermelho escuro
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-sm text-red-700"><strong>Motivo:</strong> {os.rejectionReason}</p>
            </div>
          )}
        </Link>
      </motion.div>
    );
};

// =============================================================
// COMPONENTE PRINCIPAL (COM ESTILOS CLAROS)
// =============================================================
const DashboardPage = () => {
  const { user } = useAuth();
  const [pendingApprovalList, setPendingApprovalList] = useState([]);
  const [pendingAcknowledgementList, setPendingAcknowledgementList] = useState([]);
  const [solicitanteOsList, setSolicitanteOsList] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // useEffect e useMemo (filtros) permanecem os mesmos
  useEffect(() => {
    if (!user) { setLoading(false); return; }
    const fetchData = async () => {
      setLoading(true); setError(null);
      setPendingApprovalList([]); setPendingAcknowledgementList([]); setSolicitanteOsList([]); setStats(null);
      try {
        const osPromise = api.get('/os');
        const statsPromise = user.role === 'aprovador' ? api.get('/os/stats') : Promise.resolve(null);
        const [osResponse, statsResponse] = await Promise.all([osPromise, statsPromise]);
        if (user.role === 'solicitante') {
          setSolicitanteOsList(Array.isArray(osResponse?.data) ? osResponse.data : []);
        } else if (user.role === 'aprovador' || user.role === 'admin') {
          setPendingApprovalList(Array.isArray(osResponse?.data?.pendingApproval) ? osResponse.data.pendingApproval : []);
          setPendingAcknowledgementList(Array.isArray(osResponse?.data?.pendingAcknowledgement) ? osResponse.data.pendingAcknowledgement : []);
          if (user.role === 'aprovador' && statsResponse?.data) { setStats(statsResponse.data); }
        }
      } catch (err) { console.error("Erro dashboard:", err); setError("Falha ao carregar."); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [user]);

  const pendingOS = useMemo(() => solicitanteOsList.filter(os => os.status === 'Pendente Financeiro' || os.status === 'Aguardando Ciência'), [solicitanteOsList]);
  const finishedOS = useMemo(() => solicitanteOsList.filter(os => os.status !== 'Pendente Financeiro' && os.status !== 'Aguardando Ciência'), [solicitanteOsList]);


  // ESTILO: Fundo base claro, textos de erro/loading claros
  if (!user && loading) { return <div className="min-h-screen flex items-center justify-center text-gray-500 bg-gray-100 pt-16">Carregando usuário...</div>; }
  if (!user && !loading) { return <div className="min-h-screen flex items-center justify-center text-red-600 bg-gray-100 pt-16">Erro: Usuário não autenticado.</div>; }

  return (
    // ESTILO: Fundo base claro (do index.css), texto escuro padrão
    <div className="font-inter text-gray-800">
      {/* pt-16 (ou pt-24 se a navbar for mais alta) para compensar navbar fixa */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8 pt-24">
        <div className="px-4 sm:px-0">

          {/* ESTILO: Cores claras para loading/erro */}
          {loading && <p className="text-gray-500 text-center mt-10">Carregando dados...</p>}
          {error && <p className="text-red-600 text-center mt-10">{error}</p>}

          {!loading && !error && (
            <>
              {/* Métricas (só aprovador) */}
              {/* Assume que StatCard tem estilos claros ou adaptá-lo separadamente */}
              {user.role === 'aprovador' && stats && (
                 <motion.div
                    initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10"
                  >
                   {/* Certifique-se que StatCard usa props ou classes para tema claro */}
                   <StatCard title="Pendentes de Aprovação" value={stats.pendingCount ?? 0} />
                   <StatCard title="Aprovadas (30 dias)" value={stats.approvedLast30Days ?? 0} />
                   <StatCard title="Reprovadas (30 dias)" value={stats.reprovedLast30Days ?? 0} />
                 </motion.div>
              )}

              {/* Cabeçalho */}
              <div className="flex items-center justify-between mb-8">
                 {/* ESTILO: Texto escuro */}
                 <h1 className="text-3xl font-bold text-gray-900">
                   {user.role === 'aprovador' || user.role === 'admin' ? 'Seu Painel' : 'Minhas Solicitações'}
                 </h1>
                 {user.role === 'solicitante' && (
                   // ESTILO: Botão claro com borda
                   <Link to="/os/new" className="px-4 py-2 text-sm font-semibold text-blue-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-all shadow-sm">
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
                      {/* ESTILO: Cor do título da seção */}
                      <h2 className="text-xl font-semibold text-gray-700 mb-4">Pendentes ({pendingOS.length})</h2>
                      <div className="space-y-4">
                        {pendingOS.length > 0 ? (
                          pendingOS.map(os => <OSCard key={os._id} os={os} />) // OSCard já está estilizado
                        ) : (
                          // ESTILO: Mensagem clara
                          <p className="text-gray-500 p-4 bg-white rounded-md shadow-sm border border-gray-200">Nenhuma OS pendente.</p>
                        )}
                      </div>
                    </section>
                    <section>
                       {/* ESTILO: Cor do título da seção */}
                      <h2 className="text-xl font-semibold text-gray-700 mb-4">Finalizadas ({finishedOS.length})</h2>
                      <div className="space-y-4">
                        {finishedOS.length > 0 ? (
                          finishedOS.map(os => <OSCard key={os._id} os={os} />) // OSCard já está estilizado
                        ) : (
                           // ESTILO: Mensagem clara
                          <p className="text-gray-500 p-4 bg-white rounded-md shadow-sm border border-gray-200">Nenhuma OS finalizada.</p>
                        )}
                      </div>
                    </section>
                  </>
                )}

                {/* VISÃO APROVADOR / ADMIN */}
                {(user.role === 'aprovador' || user.role === 'admin') && (
                  <>
                    <section>
                       {/* ESTILO: Título azul escuro, borda cinza clara */}
                      <h2 className="text-2xl font-bold text-blue-700 pb-4 border-b border-gray-300">
                        Para sua Ciência ({pendingAcknowledgementList.length})
                      </h2>
                      <div className="mt-6 space-y-4">
                        {pendingAcknowledgementList.length > 0 ? (
                          pendingAcknowledgementList.map(os => <OSCard key={os._id} os={os} />) // OSCard já está estilizado
                        ) : (
                           // ESTILO: Mensagem clara
                          <p className="text-gray-500 p-4 bg-white rounded-md shadow-sm border border-gray-200">Nenhuma OS aguardando ciência.</p>
                        )}
                      </div>
                    </section>

                    <section>
                       {/* ESTILO: Título amarelo escuro, borda cinza clara */}
                       <h2 className="text-2xl font-bold text-yellow-700 pb-4 border-b border-gray-300">
                        Aguardando sua Aprovação ({pendingApprovalList.length})
                      </h2>
                      <div className="mt-6 space-y-4">
                         {pendingApprovalList.length > 0 ? (
                          pendingApprovalList.map(os => <OSCard key={os._id} os={os} />) // OSCard já está estilizado
                        ) : (
                           // ESTILO: Mensagem clara
                          <p className="text-gray-500 p-4 bg-white rounded-md shadow-sm border border-gray-200">Nenhuma OS pendente de aprovação.</p>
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