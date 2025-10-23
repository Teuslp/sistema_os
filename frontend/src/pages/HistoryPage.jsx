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
    // ... (fetchHistory como antes) ...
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

  // =============================================================
  // INÍCIO DAS ALTERAÇÕES DE ESTILO
  // =============================================================
  return (
    // ESTILO: Fundo cinza claro (implícito do index.css), texto escuro padrão
    <div className="min-h-screen font-inter"> 
      <Navbar /> {/* Já estilizada */}
      <main className="max-w-7xl mx-auto py-10 px-6 pt-24"> {/* Adicionado pt-24 para compensar navbar fixa */}
        <motion.h1 
          initial={{ opacity: 0, y: 10 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.5 }}
           // ESTILO: Cor do título
          className="text-3xl font-bold mb-8 text-gray-900" 
        >
          Histórico de Ordens de Serviço
        </motion.h1>

        {loading && <p className="text-center text-gray-500 mt-10">Carregando...</p>}
        {error && <p className="text-center text-red-600 mt-10">{error}</p>}

        {!loading && historyList.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            // ESTILO: Fundo branco, borda cinza clara, sombra
            className="overflow-x-auto bg-white border border-gray-200 rounded-xl shadow-md" 
          >
            {/* ESTILO: Divisórias cinza claras */}
            <table className="min-w-full divide-y divide-gray-200"> 
              {/* ESTILO: Cabeçalho cinza claro, texto cinza escuro */}
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs"> 
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">Título</th> 
                  <th className="px-6 py-3 text-left font-semibold">Solicitante</th>
                  <th className="px-6 py-3 text-left font-semibold">Status</th>
                  <th className="px-6 py-3 text-left font-semibold">Conclusão</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
               {/* ESTILO: Divisórias cinza claras */}
              <tbody className="divide-y divide-gray-200">
                {historyList.map((os) => (
                  <motion.tr 
                    key={os._id}
                     // ESTILO: Hover cinza claro
                    whileHover={{ backgroundColor: "#f9fafb" }} // bg-gray-50
                    className="transition text-gray-800" // ESTILO: Texto padrão escuro
                  >
                    <td className="px-6 py-4 whitespace-nowrap">{os.title}</td> 
                     {/* ESTILO: Cor do texto secundário */}
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600"> 
                      {os.solicitante?.name || 'Não informado'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                       {/* ESTILO: Badges de status claras */}
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full 
                        ${(os.status === 'Aprovada' || os.status === 'Finalizada') 
                          ? 'bg-green-100 text-green-700 border border-green-300' // Verde claro
                          : 'bg-red-100 text-red-700 border border-red-300'}`}> {/* Vermelho claro */}
                        {os.status}
                      </span>
                    </td>
                     {/* ESTILO: Cor do texto secundário */}
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500"> 
                      {new Date(os.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                       {/* ESTILO: Cor do link */}
                      <Link to={`/os/${os._id}`} className="text-blue-600 hover:text-blue-800 transition">Ver</Link> 
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}

        {!loading && historyList.length === 0 && (
          // ESTILO: Cor do texto
          <p className="text-center text-gray-500 mt-10">Nenhum registro encontrado.</p> 
        )}

        {/* Paginação */}
        <div className="mt-8 flex items-center justify-between">
          <button
            onClick={handlePrevPage}
            disabled={currentPage === 1}
             // ESTILO: Botões claros
            className="px-4 py-2 text-sm bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed" 
          >
            Anterior
          </button>
          {/* ESTILO: Cor do texto */}
          <span className="text-sm text-gray-600"> 
            Página <strong>{currentPage}</strong> de {totalPages}
          </span>
          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
             // ESTILO: Botões claros
            className="px-4 py-2 text-sm bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed" 
          >
            Próxima
          </button>
        </div>
      </main>
    </div>
  );
};

export default HistoryPage;