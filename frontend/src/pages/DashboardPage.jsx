import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import Navbar from '../components/Navbar.jsx'; // Removido duplicado .jsx
import StatCard from '../components/StatCard.jsx';
import { Link } from 'react-router-dom';

const StatusIcon = ({ status }) => {
  const base = "h-4 w-4 mr-1.5";
  if (status === 'Pendente')
    return <svg className={`${base} text-yellow-400`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>;
  if (status === 'Aprovada')
    return <svg className={`${base} text-green-400`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>;
  if (status === 'Reprovada')
    return <svg className={`${base} text-red-400`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>;
  return null;
};

// =============================================================
// OSCard COM ESTILO DARK MODE CORRIGIDO
// =============================================================
const OSCard = ({ os }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    transition={{ duration: 0.2 }}
    // Classes de estilo dark mode restauradas
    className="p-5 bg-[#181818] border border-[#2a2a2a] rounded-xl shadow hover:shadow-lg transition-all text-gray-100" 
  >
    <Link to={`/os/${os._id}`}>
      <div className="flex items-center justify-between">
        <p className="text-lg font-semibold text-gray-100 truncate pr-4">{os.title || 'Título Indefinido'}</p>
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium 
          ${os.status === 'Pendente' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30' :
          os.status === 'Aprovada' ? 'bg-green-500/10 text-green-400 border border-green-500/30' :
          'bg-red-500/10 text-red-400 border border-red-500/30'}`}>
          <StatusIcon status={os.status} />
          {os.status || 'Status Indefinido'}
        </span>
      </div>
      <div className="mt-3 flex justify-between items-baseline">
        <p className="text-sm text-gray-400">
          Solicitante: <span className="text-gray-200">{os.solicitante?.name || 'Não informado'}</span>
        </p>
        <p className="text-xs text-gray-500">
          Criada em {os.createdAt ? new Date(os.createdAt).toLocaleDateString() : '--/--/----'}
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


const DashboardPage = () => {
  const { user } = useAuth();
  const [osList, setOsList] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setLoading(false); 
      return;
    }
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      setOsList([]); 
      setStats(null);
      try {
        const osPromise = api.get('/os');
        const statsPromise = user.role === 'aprovador' ? api.get('/os/stats') : Promise.resolve(null);
        const [osResponse, statsResponse] = await Promise.all([osPromise, statsPromise]);
        
        setOsList(Array.isArray(osResponse?.data) ? osResponse.data : []);
        
        if (statsResponse?.data) { 
          setStats(statsResponse.data);
        }
      } catch (err) {
        console.error("Erro ao buscar dados do dashboard:", err);
        setError("Não foi possível carregar os dados. Tente atualizar a página.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const pendingOS = useMemo(() => osList.filter(os => os.status === 'Pendente'), [osList]);
  const finishedOS = useMemo(() => osList.filter(os => os.status !== 'Pendente'), [osList]);

  if (!user && !loading) { 
       return <div className="text-center text-red-500 mt-10 pt-16">Erro: Usuário não autenticado.</div>; 
  }
  
  if (!user && loading) { 
    return <div className="text-center text-gray-400 mt-10 pt-16">Carregando usuário...</div>;
  }

  return (
    // Removido min-h-screen e text-gray-100 pois vêm do Layout
    <div className="font-inter">
      {/* Navbar já está no Layout */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 sm:px-0">
          
          {loading && <p className="text-gray-400 text-center mt-10">Carregando dados...</p>}
          {error && <p className="text-red-400 text-center mt-10">{error}</p>}

          {!loading && !error && (
            <>
              {user.role === 'aprovador' && stats && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10"
                >
                  <StatCard title="Pendentes" value={stats.pendingCount ?? 0} />
                  <StatCard title="Aprovadas (30 dias)" value={stats.approvedLast30Days ?? 0} />
                  <StatCard title="Reprovadas (30 dias)" value={stats.reprovedLast30Days ?? 0} />
                </motion.div>
              )}

              <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold text-gray-100"> {/* Cor do texto ajustada */}
                  {user.role === 'aprovador' ? 'Caixa de Entrada' : 'Minhas Solicitações'}
                </h1>
                {/* ============================================================= */}
                {/* BOTÃO "+ Criar Nova OS" RESTAURADO */}
                {/* ============================================================= */}
                {user.role === 'solicitante' && (
                  <Link
                    to="/os/new"
                    className="px-4 py-2 text-sm font-semibold text-gray-100 bg-[#222] border border-[#333] rounded-md hover:bg-[#2c2c2c] transition-all shadow-sm"
                  >
                    + Criar Nova OS
                  </Link>
                )}
              </div>

              <div className="space-y-8">
                {user.role === 'solicitante' && (
                  <>
                    <section>
                      <h2 className="text-xl font-semibold text-gray-200 mb-4">Pendentes ({pendingOS.length})</h2>
                      <div className="space-y-4">
                        {pendingOS.length ? pendingOS.map(os => <OSCard key={os._id} os={os} />) :
                          <p className="text-gray-500 p-4 bg-[#181818] rounded-md shadow-sm border border-[#2a2a2a]">Nenhuma OS pendente.</p>}
                      </div>
                    </section>
                    <section>
                      <h2 className="text-xl font-semibold text-gray-200 mb-4">Finalizadas ({finishedOS.length})</h2>
                      <div className="space-y-4">
                        {finishedOS.length ? finishedOS.map(os => <OSCard key={os._id} os={os} />) :
                          <p className="text-gray-500 p-4 bg-[#181818] rounded-md shadow-sm border border-[#2a2a2a]">Nenhuma OS finalizada.</p>}
                      </div>
                    </section>
                  </>
                )}
                {user.role === 'aprovador' && (
                  <div className="space-y-4">
                     {osList.length > 0 ? (
                      osList.map(os => <OSCard key={os._id} os={os} />)
                    ) : (
                      <p className="text-center text-lg text-gray-400">Nenhuma Ordem de Serviço pendente.</p>
                    )}
                  </div>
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