import React, { useState, useEffect } from 'react';
import api from '../services/api.js';
import Navbar from '../components/Navbar.jsx';
import { Link } from 'react-router-dom';

const HistoryPage = () => {
  const [historyList, setHistoryList] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const response = await api.get('/os/historico');
        setHistoryList(response.data);
        setFilteredList(response.data); // Inicialmente, a lista filtrada é a lista completa
        setError(null);
      } catch (err) {
        setError('Falha ao buscar o histórico de Ordens de Serviço.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  // Efeito para filtrar a lista sempre que o termo de busca mudar
  useEffect(() => {
    const results = historyList.filter(os =>
      os.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      os.solicitante.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (os.aprovador && os.aprovador.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredList(results);
  }, [searchTerm, historyList]);

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex flex-col md:flex-row items-center justify-between pb-5 border-b border-gray-200">
            <h1 className="text-3xl font-bold text-gray-900 mb-4 md:mb-0">Histórico de Ordens de Serviço</h1>
            <input
              type="text"
              placeholder="Buscar por título, solicitante..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full md:w-1/3 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="mt-8">
            {loading && <p className="text-center text-gray-500">Carregando...</p>}
            {error && <p className="text-center text-red-500">{error}</p>}
            
            {!loading && filteredList.length === 0 && (
              <p className="text-center text-lg text-gray-600">Nenhum registro encontrado no histórico.</p>
            )}

            {!loading && filteredList.length > 0 && (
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
                    {filteredList.map((os) => (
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
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default HistoryPage;