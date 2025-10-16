import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';

const OSForm = () => {
  const navigate = useNavigate();
  const [fileName, setFileName] = useState('Nenhum arquivo selecionado');
  const { register, handleSubmit, formState: { errors, isSubmitting }, watch } = useForm();

  const osFile = watch('osFile');
  useEffect(() => {
    if (osFile && osFile.length > 0) setFileName(osFile[0].name);
    else setFileName('Nenhum arquivo selecionado');
  }, [osFile]);

  const onSubmit = async (data) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('osFile', data.osFile[0]);
    if (data.observation) formData.append('observation', data.observation);

    try {
      await api.post('/os', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('OS criada com sucesso!');
      navigate('/dashboard');
    } catch {
      toast.error('Falha ao criar a OS.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-lg p-8 bg-[#181818] border border-[#2a2a2a] rounded-xl shadow-xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-semibold text-gray-200">
            Título da Ordem de Serviço
          </label>
          <input
            id="title"
            type="text"
            {...register('title', { required: 'O título é obrigatório.' })}
            className={`w-full px-4 py-2 mt-2 bg-[#111] text-gray-100 border rounded-md 
              ${errors.title ? 'border-red-500' : 'border-[#2a2a2a]'} focus:ring-gray-600`}
          />
          {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-200">Anexar Documento</label>
          <div className="mt-2 flex items-center">
            <input id="osFile" type="file" {...register('osFile', { required: 'Arquivo obrigatório.' })} className="sr-only" />
            <label htmlFor="osFile" className="cursor-pointer px-4 py-2 text-sm font-semibold bg-[#333] rounded-md hover:bg-[#3d3d3d]">
              Escolher arquivo
            </label>
            <span className="ml-4 text-sm text-gray-400 truncate">{fileName}</span>
          </div>
          {errors.osFile && <p className="text-red-500 text-sm mt-1">{errors.osFile.message}</p>}
        </div>

        <div>
          <label htmlFor="observation" className="block text-sm font-semibold text-gray-200">Observação (Opcional)</label>
          <textarea
            id="observation"
            {...register('observation')}
            rows="4"
            className="w-full px-4 py-2 mt-2 bg-[#111] border border-[#2a2a2a] rounded-md text-gray-100"
          />
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 font-semibold rounded-md bg-green-600 hover:bg-green-700 transition text-white"
        >
          {isSubmitting ? 'Enviando...' : 'Enviar Ordem de Serviço'}
        </motion.button>
      </form>
    </motion.div>
  );
};

export default OSForm;
