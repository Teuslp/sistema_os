import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";
import Navbar from "../components/Navbar.jsx";
import { toast } from 'react-toastify';

const OSDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [os, setOs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchOsDetails = async () => {
      try {
        const response = await api.get(`/os/${id}`);
        setOs(response.data);
      } catch (err) {
        setError("Falha ao buscar detalhes da OS.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOsDetails();
  }, [id]);

  const handleUpdateStatus = async (newStatus) => {
    let rejectionReason = null;

    if (newStatus === "Reprovada") {
      rejectionReason = window.prompt("Por favor, insira a justificativa para a reprovação:");
      if (!rejectionReason) {
        toast.info('A justificativa é obrigatória para reprovar. Ação cancelada.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await api.put(`/os/${id}/status`, { status: newStatus, rejectionReason });
      toast.success(`OS ${newStatus.toLowerCase()} com sucesso!`);
      navigate("/dashboard");
    } catch (err) {
      toast.error('Ocorreu um erro ao atualizar a OS.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || !os) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <p className="text-center text-gray-500 mt-8">Carregando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <p className="text-center text-red-500 mt-8">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Layout de duas colunas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Coluna da Esquerda: Detalhes e Ações */}
          <div className="md:col-span-1 space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Detalhes da OS</h1>

            {/* Card de Informações */}
            <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800 break-words">
                {os.title}
              </h3>
              <div className="mt-4 space-y-2 text-gray-600">
                <p>
                  <strong>Status:</strong> {os.status}
                </p>
                <p>
                  <strong>Solicitante:</strong> {os.solicitante?.name || "—"}
                </p>
                <p>
                  <strong>Enviada em:</strong>{" "}
                  {new Date(os.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Card de Ações do Aprovador */}
            {user?.role === "aprovador" && os.status === "Pendente" && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Ações</h2>
                <div className="flex space-x-4">
                  <button
                    onClick={() => handleUpdateStatus("Aprovada")}
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-2 font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 transition-colors"
                  >
                    {isSubmitting ? "Processando..." : "Aprovar"}
                  </button>
                  <button
                    onClick={() => handleUpdateStatus("Reprovada")}
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-2 font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-gray-400 transition-colors"
                  >
                    {isSubmitting ? "Processando..." : "Reprovar"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Coluna da Direita: Visualizador do Documento */}
          <div className="md:col-span-2">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Visualização do Documento
            </h2>
            <div className="w-full h-[85vh] bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
              <iframe
                src={os.fileUrl}
                className="w-full h-full border-none"
                title="Visualizador de OS"
              >
                <p>Seu navegador não suporta a visualização de PDFs.</p>
              </iframe>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OSDetailPage;
