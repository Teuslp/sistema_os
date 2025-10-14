import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form'; // 1. Importamos o hook

const OSForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // 2. Inicializamos o hook
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  // 3. Nossa função de submit agora recebe os dados validados
  const onSubmit = async (data) => {
    setLoading(true);

    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('osFile', data.osFile[0]); // O input de arquivo retorna uma FileList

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
    <div className="w-full max-w-lg p-8 mx-auto space-y-6 bg-white rounded-lg shadow-xl">
      {/* 4. Usamos o handleSubmit para envolver nossa função onSubmit */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Campo de Título */}
        <div>
          <label htmlFor="title" className="block text-sm font-semibold text-gray-700">
            Título da Ordem de Serviço
          </label>
          <input
            id="title"
            type="text"
            // 5. "Registramos" o input com a regra 'required'
            {...register('title', { required: 'O título é obrigatório.' })}
            className={`w-full px-4 py-2 mt-2 border rounded-md shadow-sm transition-colors
                        ${errors.title ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
                                       : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'} 
                        focus:outline-none focus:ring-1`}
          />
          {/* 6. Exibimos a mensagem de erro específica */}
          {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
        </div>
        
        {/* Campo de Upload de Arquivo */}
        <div>
          <label htmlFor="osFile" className="block text-sm font-semibold text-gray-700">
            Anexar Documento (PDF, DOCX, Imagem)
          </label>
          <input
            id="osFile"
            type="file"
            {...register('osFile', { required: 'É obrigatório anexar um arquivo.' })}
            className={`w-full mt-2 text-sm text-gray-500 border rounded-md
                        file:mr-4 file:py-2 file:px-4 file:rounded-l-md
                        file:border-0 file:text-sm file:font-semibold
                        file:bg-blue-50 file:text-blue-700
                        hover:file:bg-blue-100
                        ${errors.osFile ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.osFile && <p className="mt-1 text-sm text-red-600">{errors.osFile.message}</p>}
        </div>
        
        {/* Botão de Enviar */}
        <div>
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 font-bold text-white bg-green-600 rounded-md 
                       hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 
                       focus:ring-green-500 disabled:bg-gray-400 transition-colors"
          >
            {loading ? 'Enviando...' : 'Enviar OS'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default OSForm;