import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import Navbar from '../components/Navbar.jsx';
import StatCard from '../components/StatCard.jsx'; // Seu StatCard já está correto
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

const DashboardPage = () => {
  const { user } = useAuth();
  const [osList, setOsList] = useState([]);
  const [stats, setStats] = useState(null); // Estado para as estatísticas
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // Adicionado estado de erro

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null); // Limpa erros anteriores
        const osResponse = await api.get('/os');
        setOsList(osResponse.data);
        // Busca estatísticas APENAS se for aprovador
        if (user.role === 'aprovador') {
          const statsResponse = await api.get('/os/stats');
          setStats(statsResponse.data);
        }
      } catch (err) {
        console.error("Erro ao buscar dados do dashboard:", err);
        setError("Não foi possível carregar os dados. Tente novamente."); // Define mensagem de erro
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchData();
  }, [user]);

  const pendingOS = useMemo(() => osList.filter(os => os.status === 'Pendente'), [osList]);
  const finishedOS = useMemo(() => osList.filter(os => os.status !== 'Pendente'), [osList]);

  const OSCard = ({ os }) => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
      className="p-5 bg-[#181818] border border-[#2a2a2a] rounded-xl shadow hover:shadow-lg transition-all"
    >
      <Link to={`/os/${os._id}`}>
        <div className="flex items-center justify-between">
          <p className="text-lg font-semibold text-gray-100 truncate pr-4">{os.title}</p>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium 
            ${os.status === 'Pendente' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30' :
            os.status === 'Aprovada' ? 'bg-green-500/10 text-green-400 border border-green-500/30' :
            'bg-red-500/10 text-red-400 border border-red-500/30'}`}>
            <StatusIcon status={os.status} />
            {os.status}
          </span>
        </div>
        <p className="text-sm text-gray-400 mt-2">
          Solicitante: <span className="text-gray-200">{os.solicitante.name}</span>
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Criada em {new Date(os.createdAt).toLocaleDateString()}
        </p>
         {os.status === 'Reprovada' && os.rejectionReason && (
          <div className="mt-3 pt-3 border-t border-[#2a2a2a]">
            <p className="text-sm text-red-400"><strong>Motivo:</strong> {os.rejectionReason}</p>
          </div>
        )}
      </Link>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-gray-100 font-inter">
      <Navbar />
      <main className="max-w-7xl mx-auto py-10 px-6 pt-24"> {/* Adicionado pt-24 para compensar Navbar fixa */}
        
        {/* ============================================================= */}
        {/* SEÇÃO DE MÉTRICAS (só para aprovadores) - INTEGRADA AQUI */}
        {/* ============================================================= */}
        {user.role === 'aprovador' && stats && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10"
          >
            <StatCard title="Pendentes" value={stats.pendingCount} />
            <StatCard title="Aprovadas (30 dias)" value={stats.approvedLast30Days} />
            <StatCard title="Reprovadas (30 dias)" value={stats.reprovedLast30Days} />
          </motion.div>
        )}

        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">
            {user.role === 'aprovador' ? 'Caixa de Entrada' : 'Minhas Solicitações'}
          </h1>
          {user.role === 'solicitante' && (
            <Link
              to="/os/new"
              className="px-4 py-2 text-sm font-semibold text-gray-100 bg-[#222] border border-[#333] 
                rounded-md hover:bg-[#2c2c2c] transition-all shadow-sm"
            >
              + Criar Nova OS
            </Link>
          )}
        </div>

        {loading ? (
          <p className="text-gray-400 text-center mt-10">Carregando...</p>
        ) : error ? ( // Adicionado tratamento de erro visual
           <p className="text-red-400 text-center mt-10">{error}</p>
        ) : (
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
        )}
      </main>
    </div>
  );
};

export default DashboardPage;