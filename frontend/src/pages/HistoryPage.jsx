import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api.js';
import Navbar from '../components/Navbar.jsx';
import { Link } from 'react-router-dom';

const HistoryPage = () => {
  const [historyList, setHistoryList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/os/historico?page=${currentPage}`);
        setHistoryList(response.data.historyList);
        setTotalPages(response.data.totalPages);
        setError(null);
      } catch (err) {
        setError('Falha ao buscar o histórico de Ordens de Serviço.');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [currentPage]);

  const handleNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const handlePrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-gray-100 font-inter">
      <Navbar />
      <main className="max-w-7xl mx-auto py-10 px-6">
        <motion.h1 
          initial={{ opacity: 0, y: 10 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.5 }}
          className="text-3xl font-bold mb-8"
        >
          Histórico de Ordens de Serviço
        </motion.h1>

        {loading && <p className="text-center text-gray-400 mt-10">Carregando...</p>}
        {error && <p className="text-center text-red-500 mt-10">{error}</p>}

        {!loading && historyList.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="overflow-x-auto bg-[#181818] border border-[#2a2a2a] rounded-xl shadow"
          >
            <table className="min-w-full divide-y divide-[#2a2a2a]">
              <thead className="bg-[#1e1e1e] text-gray-300 uppercase text-xs">
                <tr>
                  <th className="px-6 py-3 text-left font-medium">Título</th>
                  <th className="px-6 py-3 text-left font-medium">Solicitante</th>
                  <th className="px-6 py-3 text-left font-medium">Status</th>
                  <th className="px-6 py-3 text-left font-medium">Conclusão</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a2a2a]">
                {historyList.map((os) => (
                  <motion.tr 
                    key={os._id}
                    whileHover={{ backgroundColor: "#222" }}
                    className="transition"
                  >
                    <td className="px-6 py-4">{os.title}</td>
                    {/* ============================================================= */}
                    {/* CORREÇÃO AQUI                                                 */}
                    {/* ============================================================= */}
                    <td className="px-6 py-4 text-gray-400">
                      {os.solicitante?.name || 'Não informado'}
                    </td>
                    {/* ============================================================= */}
                    <td className="px-6 py-4">
                      {/* Corrigido para incluir 'Finalizada' */}
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full 
                        ${(os.status === 'Aprovada' || os.status === 'Finalizada') 
                          ? 'bg-green-500/10 text-green-400 border border-green-500/30' 
                          : 'bg-red-500/10 text-red-400 border border-red-500/30'}`}>
                        {os.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(os.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link to={`/os/${os._id}`} className="text-gray-300 hover:text-gray-100 transition">Ver</Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}

        {!loading && historyList.length === 0 && (
          <p className="text-center text-gray-500 mt-10">Nenhum registro encontrado.</p>
        )}

        <div className="mt-8 flex items-center justify-between">
          <button
            onClick={handlePrevPage}
            disabled={currentPage === 1}
            className="px-4 py-2 text-sm bg-[#181818] border border-[#2a2a2a] rounded-md hover:bg-[#222] disabled:opacity-50"
          >
            Anterior
          </button>
          <span className="text-sm text-gray-400">
            Página <strong>{currentPage}</strong> de {totalPages}
          </span>
          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            className="px-4 py-2 text-sm bg-[#181818] border border-[#2a2a2a] rounded-md hover:bg-[#222] disabled:opacity-50"
          >
            Próxima
          </button>
        </div>
      </main>
    </div>
  );
};

export default HistoryPage;