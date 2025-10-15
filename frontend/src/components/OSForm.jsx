import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';

const OSForm = () => {
  const navigate = useNavigate();
  // Novo estado para guardar o nome do arquivo selecionado
  const [fileName, setFileName] = useState('Nenhum arquivo selecionado');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch // Hook para "observar" o valor de um campo
  } = useForm();

  // Observa o campo de arquivo para atualizar o nome exibido
  const osFile = watch('osFile');
  React.useEffect(() => {
    if (osFile && osFile.length > 0) {
      setFileName(osFile[0].name);
    } else {
      setFileName('Nenhum arquivo selecionado');
    }
  }, [osFile]);

  const onSubmit = async (data) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('osFile', data.osFile[0]);
    if (data.observation) {
      formData.append('observation', data.observation);
    }

    try {
      await api.post('/os', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('OS criada com sucesso!');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Falha ao criar a OS. Tente novamente.');
      console.error(error);
    }
  };

  return (
    <div className="w-full max-w-lg p-8 mx-auto space-y-6 bg-white rounded-lg shadow-xl border border-gray-200">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Campo de Título */}
        <div>
          <label htmlFor="title" className="block text-sm font-semibold text-gray-800">
            Título da Ordem de Serviço
          </label>
          <p className="mt-1 text-sm text-gray-500">Seja breve e descritivo. Ex: "Contratação de Serviço X".</p>
          <input
            id="title"
            type="text"
            {...register('title', { required: 'O título é obrigatório.' })}
            className={`w-full px-4 py-2 mt-2 border rounded-md shadow-sm transition-colors
                        ${errors.title ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
                                       : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'} 
                        focus:outline-none focus:ring-1`}
          />
          {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
        </div>
        
        {/* Campo de Upload de Arquivo Personalizado */}
        <div>
          <label className="block text-sm font-semibold text-gray-800">Anexar Documento</label>
          <p className="mt-1 text-sm text-gray-500">Formatos permitidos: PDF, DOCX, JPG, PNG.</p>
          <div className="mt-2 flex items-center">
            {/* O input de arquivo real, mas escondido */}
            <input
              id="osFile"
              type="file"
              {...register('osFile', { required: 'É obrigatório anexar um arquivo.' })}
              className="sr-only" // Classe do Tailwind que esconde o elemento visualmente
            />
            {/* O botão falso que ativa o input real */}
            <label htmlFor="osFile" className="cursor-pointer px-4 py-2 text-sm font-semibold text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 transition-colors">
              Escolher arquivo...
            </label>
            {/* Exibição do nome do arquivo selecionado */}
            <span className="ml-4 text-sm text-gray-600 truncate">{fileName}</span>
          </div>
          {errors.osFile && <p className="mt-1 text-sm text-red-600">{errors.osFile.message}</p>}
        </div>

        {/* Campo de Observação */}
        <div>
          <label htmlFor="observation" className="block text-sm font-semibold text-gray-800">Observação (Opcional)</label>
          <p className="mt-1 text-sm text-gray-500">Adicione qualquer informação relevante para o aprovador.</p>
          <textarea
            id="observation"
            {...register('observation')}
            rows="4"
            className="w-full px-4 py-2 mt-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Botão de Enviar */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full px-4 py-3 font-bold text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 transition-colors"
          >
            {isSubmitting ? 'Enviando...' : 'Enviar Ordem de Serviço'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default OSForm;