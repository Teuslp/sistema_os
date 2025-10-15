import React, { useState, useEffect } from 'react';
import api from '../services/api.js';
import Navbar from '../components/Navbar.jsx';
import { Link } from 'react-router-dom';

const HistoryPage = () => {
  // 1. NOVOS ESTADOS PARA PAGINAÇÃO
  const [historyList, setHistoryList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. useEffect AGORA DEPENDE DE 'currentPage'
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        // A chamada à API agora envia o número da página
        const response = await api.get(`/os/historico?page=${currentPage}`);
        
        // 3. ATUALIZA TODOS OS ESTADOS COM A RESPOSTA DO BACKEND
        setHistoryList(response.data.historyList);
        setTotalPages(response.data.totalPages);
        setError(null);
      } catch (err) {
        setError('Falha ao buscar o histórico de Ordens de Serviço.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [currentPage]); // Re-executa a busca sempre que a página atual mudar

  // 4. FUNÇÕES PARA MUDAR DE PÁGINA
  const handleNextPage = () => {
    setCurrentPage((prevPage) => Math.min(prevPage + 1, totalPages));
  };

  const handlePrevPage = () => {
    setCurrentPage((prevPage) => Math.max(prevPage - 1, 1));
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="pb-5 border-b border-gray-200">
            <h1 className="text-3xl font-bold text-gray-900">Histórico de Ordens de Serviço</h1>
          </div>

          <div className="mt-8">
            {loading && <p className="text-center text-gray-500">Carregando...</p>}
            {error && <p className="text-center text-red-500">{error}</p>}
            
            {!loading && historyList.length === 0 && (
              <p className="text-center text-lg text-gray-600">Nenhum registro encontrado no histórico.</p>
            )}

            {!loading && historyList.length > 0 && (
              <>
                <div className="overflow-x-auto bg-white rounded-lg shadow">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Título</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Solicitante</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data de Conclusão</th>
                        <th scope="col" className="relative px-6 py-3"><span className="sr-only">Ver</span></th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {historyList.map((os) => (
                        <tr key={os._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{os.title}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{os.solicitante.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                os.status === 'Aprovada' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}>
                              {os.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(os.updatedAt).toLocaleDateString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <Link to={`/os/${os._id}`} className="text-blue-600 hover:text-blue-900">Ver Detalhes</Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* 5. SEÇÃO DE CONTROLES DE PAGINAÇÃO */}
                <div className="mt-6 flex items-center justify-between">
                  <button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Anterior
                  </button>
                  <span className="text-sm text-gray-700">
                    Página <span className="font-medium">{currentPage}</span> de <span className="font-medium">{totalPages}</span>
                  </span>
                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Próxima
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default HistoryPage;