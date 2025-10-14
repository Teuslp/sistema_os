import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify'; // Importamos o toast

const OSForm = () => {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title || !file) {
      toast.warn('Por favor, preencha o título e selecione um arquivo.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('osFile', file);

    setLoading(true);
    try {
      await api.post('/os', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('OS criada com sucesso!');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Falha ao criar a OS. Tente novamente.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    // Card do formulário
    <div className="w-full max-w-lg p-8 mx-auto space-y-6 bg-white rounded-lg shadow-md">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Campo de Título */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">
            Título da Ordem de Serviço
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        
        {/* Campo de Upload de Arquivo */}
        <div>
          <label htmlFor="osFile" className="block text-sm font-medium text-gray-700">
            Anexar Documento (PDF, DOCX, Imagem)
          </label>
          <input
            id="osFile"
            name="osFile"
            type="file"
            required
            className="w-full px-3 py-2 mt-1 text-gray-700 border border-gray-300 rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            onChange={(e) => setFile(e.target.files[0])}
          />
        </div>
        
        {/* Botão de Enviar */}
        <div>
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 transition-colors"
          >
            {loading ? 'Enviando...' : 'Enviar OS'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default OSForm;