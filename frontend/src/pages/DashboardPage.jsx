import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import Navbar from '../components/Navbar.jsx';
import StatCard from '../components/StatCard.jsx';
import { Link } from 'react-router-dom';

// Componente de Ícone para o Status
const StatusIcon = ({ status }) => {
  switch (status) {
    case 'Pendente':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case 'Aprovada':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case 'Reprovada':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    default:
      return null;
  }
};

const DashboardPage = () => {
  const { user } = useAuth();
  const [osList, setOsList] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const osResponse = await api.get('/os');
        setOsList(osResponse.data);
        if (user.role === 'aprovador') {
          const statsResponse = await api.get('/os/stats');
          setStats(statsResponse.data);
        }
        setError(null);
      } catch (err) {
        setError('Falha ao buscar os dados do dashboard.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchData();
  }, [user]);

  const pendingOS = useMemo(() => osList.filter(os => os.status === 'Pendente'), [osList]);
  const finishedOS = useMemo(() => osList.filter(os => os.status === 'Aprovada' || os.status === 'Reprovada'), [osList]);

  const OSCard = ({ os }) => (
    <Link to={`/os/${os._id}`} key={os._id} className="block">
      <div className="p-5 bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-200 border border-gray-200">
        <div className="flex items-center justify-between">
          <p className="text-lg font-semibold text-gray-800 truncate pr-4">{os.title}</p>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              os.status === 'Pendente' ? 'bg-yellow-200 text-yellow-900' :
              os.status === 'Aprovada' ? 'bg-green-200 text-green-900' :
              'bg-red-200 text-red-900'
            }`}>
            <StatusIcon status={os.status} />
            {os.status}
          </span>
        </div>
        <div className="mt-3 flex justify-between items-baseline">
          <p className="text-sm text-gray-600">
            Solicitante: <span className="font-medium text-gray-800">{os.solicitante.name}</span>
          </p>
          <p className="text-sm text-gray-500">
            Criada em: {new Date(os.createdAt).toLocaleDateString()}
          </p>
        </div>
        {os.status === 'Reprovada' && os.rejectionReason && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-sm text-red-700"><strong>Motivo:</strong> {os.rejectionReason}</p>
          </div>
        )}
      </div>
    </Link>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {user.role === 'aprovador' && stats && (
            <div className="mb-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="OSs Pendentes" value={stats.pendingCount} />
                <StatCard title="Aprovadas (Últimos 30 dias)" value={stats.approvedLast30Days} />
                <StatCard title="Reprovadas (Últimos 30 dias)" value={stats.reprovedLast30Days} />
              </div>
            </div>
          )}
          <div className="flex items-center justify-between pb-5">
            <h1 className="text-3xl font-bold text-gray-900">
              {user.role === 'aprovador' ? 'Caixa de Entrada' : 'Minhas Solicitações'}
            </h1>
            {user.role === 'solicitante' && (
              <Link
                to="/os/new"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                + Criar Nova OS
              </Link>
            )}
          </div>
          {loading && <p className="text-center text-gray-500 mt-8">Carregando...</p>}
          {error && <p className="text-center text-red-500 mt-8">{error}</p>}
          {!loading && (
            user.role === 'solicitante' ? (
              <div className="mt-8 space-y-12">
                <div>
                  <h2 className="text-2xl font-bold text-blue-700 pb-4 border-b border-gray-200">
                    Solicitações Pendentes ({pendingOS.length})
                  </h2>
                  <div className="mt-6 space-y-4">
                    {pendingOS.length > 0 ? (
                      pendingOS.map(os => <OSCard key={os._id} os={os} />)
                    ) : (
                      <p className="text-gray-500 p-4 bg-white rounded-md shadow-sm">Você não possui nenhuma OS pendente.</p>
                    )}
                  </div>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 pb-4 border-b border-gray-200">
                    Solicitações Finalizadas ({finishedOS.length})
                  </h2>
                  <div className="mt-6 space-y-4">
                    {finishedOS.length > 0 ? (
                      finishedOS.map(os => <OSCard key={os._id} os={os} />)
                    ) : (
                      <p className="text-gray-500 p-4 bg-white rounded-md shadow-sm">Nenhuma OS foi finalizada ainda.</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-8 space-y-4">
                {osList.length > 0 ? (
                  osList.map(os => <OSCard key={os._id} os={os} />)
                ) : (
                  <p className="text-center text-lg text-gray-600">Nenhuma Ordem de Serviço pendente.</p>
                )}
              </div>
            )
          )}
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;