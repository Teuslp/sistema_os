import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import Navbar from '../components/Navbar.jsx';
import { Link } from 'react-router-dom';

const DashboardPage = () => {
  const { user } = useAuth();
  const [osList, setOsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOSs = async () => {
      try {
        setLoading(true);
        const response = await api.get('/os');
        setOsList(response.data);
        setError(null);
      } catch (err) {
        setError('Falha ao buscar as Ordens de Serviço.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOSs();
  }, []);

  return (
    // Fundo cinza claro para toda a página
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      {/* Container principal */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Cabeçalho da página */}
          <div className="flex items-center justify-between pb-5 border-b border-gray-200">
            <h1 className="text-3xl font-bold text-gray-900">
              {user.role === 'aprovador' ? 'OSs Pendentes de Aprovação' : 'Minhas Ordens de Serviço'}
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

          {/* Conteúdo: Loading, Erro ou a Lista de OSs */}
          <div className="mt-8">
            {loading && <p className="text-center text-gray-500">Carregando...</p>}
            {error && <p className="text-center text-red-500">{error}</p>}

            {!loading && osList.length === 0 && (
              <div className="text-center">
                <p className="text-lg text-gray-600">Nenhuma Ordem de Serviço encontrada.</p>
              </div>
            )}

            {/* Lista de OSs em formato de cards */}
            <div className="space-y-4">
              {osList.map((os) => (
                <Link to={`/os/${os._id}`} key={os._id} className="block">
                  <div className="p-4 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 border border-gray-200">
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-semibold text-gray-800">{os.title}</p>
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${os.status === 'Pendente' ? 'bg-yellow-100 text-yellow-800' :
                        os.status === 'Aprovada' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                        {os.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">
                      Solicitante: <span className="font-medium">{os.solicitante.name}</span>
                    </p>
                    {os.status === 'Reprovada' && os.rejectionReason && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="text-sm text-red-700">
                          <strong>Motivo da Reprovação:</strong> {os.rejectionReason}
                        </p>
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;