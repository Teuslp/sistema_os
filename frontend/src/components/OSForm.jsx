import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';

// --- DEFINIÇÕES ATUALIZADAS ---
// Tipos de OS (do osModel.js)
const osTypes = [
  'OSI - Ordem de Serviço Interna', // Novo tipo principal
  'Comunicado Interno [Ciência]', // Tipo de Ciência
  'Solicitação de Acesso [Ciência]', // Tipo de Ciência
];
// Tipos de Serviço (do template OSI) [cite: 8]
const serviceTypes = ['Documentação', 'Treinamento', 'Palestra', 'Visita Técnica', 'Outro'];

const OSForm = () => {
  const navigate = useNavigate();
  const [fileName, setFileName] = useState('Nenhum arquivo selecionado');
  
  // (Opcional) Podemos buscar usuários para o campo "Executor"
  // const [users, setUsers] = useState([]); 

  const { 
    register, 
    handleSubmit, 
    watch,
    setValue, // Usado para limpar campos
    formState: { errors, isSubmitting } 
  } = useForm({
    defaultValues: {
      type: osTypes[0],
      hasCost: false, // Default para o checkbox [cite: 12]
      serviceType: serviceTypes[0],
    }
  });

  // --- LÓGICA CONDICIONAL ---
  const selectedType = watch('type');
  const selectedServiceType = watch('serviceType');
  const hasCost = watch('hasCost');

  // Observa o tipo de OS principal
  const isOSI = selectedType === 'OSI - Ordem de Serviço Interna';
  const isScience = selectedType.includes('[Ciência]');

  // Observa o campo de arquivo
  const osFile = watch('osFile');
  useEffect(() => {
    if (osFile && osFile.length > 0) {
      setFileName(osFile[0].name);
    } else {
      setFileName('Nenhum arquivo selecionado');
    }
  }, [osFile]);

  // (Opcional) Efeito para buscar usuários para o <select> de Executor
  // useEffect(() => {
  //   const fetchUsers = async () => {
  //     try {
  //       // (Precisaríamos criar essa rota no backend)
  //       const res = await api.get('/users/list'); 
  //       setUsers(res.data);
  //     } catch (err) {
  //       console.error("Falha ao buscar usuários", err);
  //     }
  //   };
  //   fetchUsers();
  // }, []);


  const onSubmit = async (data) => {
    const formData = new FormData();

    // 1. Adiciona campos comuns
    formData.append('title', data.title);
    formData.append('type', data.type);
    formData.append('description', data.description);
    if (data.generalObservations) {
      formData.append('generalObservations', data.generalObservations);
    }
    
    // 2. Adiciona campos do fluxo OSI
    if (isOSI) {
      formData.append('serviceType', data.serviceType);
      if (data.serviceType === 'Outro') {
        formData.append('serviceTypeOther', data.serviceTypeOther);
      }
      formData.append('hasCost', data.hasCost);
      if (data.hasCost) {
        // Envia o objeto 'costs' como JSON stringificado
        formData.append('costs', JSON.stringify({
          dailyRate: data.dailyRate,
          fuel: data.fuel,
          food: data.food,
          others: data.others,
          othersDescription: data.othersDescription
        }));
      }
      if (data.executor) formData.append('executor', data.executor);
      if (data.expectedExecutionDate) formData.append('expectedExecutionDate', data.expectedExecutionDate);
    }
    
    // 3. Adiciona arquivo (se houver)
    if (data.osFile && data.osFile.length > 0) {
      formData.append('osFile', data.osFile[0]);
    }

    try {
      await api.post('/os', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('OS criada com sucesso!');
      navigate('/dashboard');
    } catch (error) {
      const message = error.response?.data?.message || 'Falha ao criar a OS.';
      toast.error(message);
      console.error("Erro ao criar OS:", error.response?.data || error.message);
    }
  };

  return (
    <div className="w-full max-w-2xl p-8 mx-auto space-y-6 bg-[#181818] rounded-xl shadow-xl border border-[#2a2a2a]">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* --- CAMPO TIPO (O SELETOR MESTRE) --- */}
        <div>
          <label htmlFor="type" className="block text-sm font-semibold text-gray-300">Tipo de OS *</label>
          <select
            id="type"
            {...register('type', { required: 'O tipo é obrigatório.' })}
            className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border ${errors.type ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'} focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100`}
          >
            {osTypes.map(type => <option key={type} value={type}>{type}</option>)}
          </select>
          {errors.type && <p className="mt-1 text-sm text-red-500">{errors.type.message}</p>}
        </div>

        {/* --- CAMPO TÍTULO (COMUM) --- */}
        <div>
          <label htmlFor="title" className="block text-sm font-semibold text-gray-300">Título *</label>
          <input
            id="title" type="text"
            {...register('title', { required: 'O título é obrigatório.' })}
            className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border ${errors.title ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'} focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100`}
          />
          {errors.title && <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>}
        </div>

        {/* --- CAMPO DESCRIÇÃO (COMUM) --- */}
        <div>
          {/* O label muda dependendo do fluxo */}
          <label htmlFor="description" className="block text-sm font-semibold text-gray-300">
            {isOSI ? 'Descreva o serviço solicitado *' : 'Descrição Detalhada *'}
          </label>
          <textarea
            id="description" rows="5"
            {...register('description', { required: 'A descrição é obrigatória.' })}
            className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border ${errors.description ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'} focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100`}
          />
          {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>}
        </div>
        
        {/* ============================================================= */}
        {/* --- CAMPOS CONDICIONAIS DO FLUXO OSI --- */}
        {/* ============================================================= */}
        {isOSI && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="space-y-6 pt-6 border-t border-[#2a2a2a]"
          >
            {/* --- TIPO DE SERVIÇO (OSI) [cite: 8] --- */}
            <div>
              <label htmlFor="serviceType" className="block text-sm font-semibold text-gray-300">Tipo de Serviço *</label>
              <select
                id="serviceType"
                {...register('serviceType', { required: isOSI ? 'O tipo de serviço é obrigatório.' : false })}
                className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border ${errors.serviceType ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'} focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100`}
              >
                {serviceTypes.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
              {errors.serviceType && <p className="mt-1 text-sm text-red-500">{errors.serviceType.message}</p>}
            </div>

            {/* --- OUTRO TIPO (OSI) --- */}
            {selectedServiceType === 'Outro' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <label htmlFor="serviceTypeOther" className="block text-sm font-semibold text-gray-300">Especifique o tipo de serviço *</label>
                <input
                  id="serviceTypeOther" type="text"
                  {...register('serviceTypeOther', { required: selectedServiceType === 'Outro' ? 'Este campo é obrigatório.' : false })}
                  className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border ${errors.serviceTypeOther ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'} focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100`}
                />
                {errors.serviceTypeOther && <p className="mt-1 text-sm text-red-500">{errors.serviceTypeOther.message}</p>}
              </motion.div>
            )}

            {/* --- RESPONSÁVEL E DATA (OSI) [cite: 6] --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="executor" className="block text-sm font-semibold text-gray-300">Profissional Responsável (Opcional)</label>
                {/* Idealmente, este <select> seria populado com uma lista de usuários vinda da API */}
                <input
                  id="executor" type="text"
                  {...register('executor')} // TODO: Mudar para <select> quando a API de usuários estiver pronta
                  placeholder="Nome ou ID do executor"
                  className="w-full px-4 py-2 mt-2 rounded-md bg-[#111] border border-[#2a2a2a] focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100"
                />
              </div>
              <div>
                <label htmlFor="expectedExecutionDate" className="block text-sm font-semibold text-gray-300">Data Prevista (Opcional)</label>
                <input
                  id="expectedExecutionDate" type="date"
                  {...register('expectedExecutionDate')}
                  className="w-full px-4 py-2 mt-2 rounded-md bg-[#111] border border-[#2a2a2a] focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100"
                />
              </div>
            </div>

            {/* --- CUSTOS (OSI) [cite: 12] --- */}
            <div className="pt-6 border-t border-[#2a2a2a]">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('hasCost')}
                  className="h-5 w-5 rounded bg-[#111] border-[#2a2a2a] text-blue-500 focus:ring-blue-500"
                />
                <span className="text-sm font-semibold text-gray-300">Custos Envolvidos</span>
              </label>
            </div>

            {/* --- DETALHES DE CUSTOS (CONDICIONAL)  --- */}
            {hasCost && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-[#111] rounded-md border border-[#2a2a2a] overflow-hidden"
              >
                <div>
                  <label htmlFor="dailyRate" className="block text-xs font-medium text-gray-400">Diária (R$)</label>
                  <input
                    id="dailyRate" type="number" step="0.01" min="0" {...register('dailyRate', { valueAsNumber: true })}
                    className="w-full px-3 py-2 mt-1 rounded-md bg-[#0f0f0f] border border-[#2a2a2a] focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100"
                  />
                </div>
                <div>
                  <label htmlFor="fuel" className="block text-xs font-medium text-gray-400">Combustível (R$)</label>
                  <input
                    id="fuel" type="number" step="0.01" min="0" {...register('fuel', { valueAsNumber: true })}
                    className="w-full px-3 py-2 mt-1 rounded-md bg-[#0f0f0f] border border-[#2a2a2a] focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100"
                  />
                </div>
                <div>
                  <label htmlFor="food" className="block text-xs font-medium text-gray-400">Alimentação (R$)</label>
                  <input
                    id="food" type="number" step="0.01" min="0" {...register('food', { valueAsNumber: true })}
                    className="w-full px-3 py-2 mt-1 rounded-md bg-[#0f0f0f] border border-[#2a2a2a] focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100"
                  />
                </div>
                <div>
                  <label htmlFor="others" className="block text-xs font-medium text-gray-400">Outros Custos (R$)</label>
                  <input
                    id="others" type="number" step="0.01" min="0" {...register('others', { valueAsNumber: true })}
                    className="w-full px-3 py-2 mt-1 rounded-md bg-[#0f0f0f] border border-[#2a2a2a] focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100"
                  />
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="othersDescription" className="block text-xs font-medium text-gray-400">Descrição de Outros Custos</label>
                  <input
                    id="othersDescription" type="text" {...register('othersDescription')}
                    className="w-full px-3 py-2 mt-1 rounded-md bg-[#0f0f0f] border border-[#2a2a2a] focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100"
                  />
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
        {/* ============================================================= */}
        {/* --- FIM DOS CAMPOS CONDICIONAIS OSI --- */}
        {/* ============================================================= */}


        {/* --- CAMPO OBSERVAÇÃO (COMUM) --- */}
        <div>
          <label htmlFor="generalObservations" className="block text-sm font-semibold text-gray-300">Observações Gerais (Opcional)</label>
          <textarea id="generalObservations" rows="3" {...register('generalObservations')} className="w-full px-4 py-2 mt-2 rounded-md bg-[#111] border border-[#2a2a2a] focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100" />
        </div>

        {/* --- CAMPO ANEXO (COMUM) --- */}
        <div>
          <label className="block text-sm font-semibold text-gray-300">Anexar Documento (Opcional)</label>
          <div className="mt-2 flex items-center">
            <input
              id="osFile" type="file"
              {...register('osFile')}
              className="sr-only" 
            />
            <label htmlFor="osFile" className="cursor-pointer px-4 py-2 text-sm font-semibold text-blue-300 bg-blue-500/10 rounded-md hover:bg-blue-500/20 transition-colors border border-blue-500/30">
              Escolher arquivo...
            </label>
            <span className="ml-4 text-sm text-gray-400 truncate">{fileName}</span>
          </div>
          {errors.osFile && <p className="mt-1 text-sm text-red-500">{errors.osFile.message}</p>}
        </div>

        {/* --- BOTÃO ENVIAR --- */}
        <div className="pt-4">
          <motion.button type="submit" disabled={isSubmitting} whileHover={{ scale: 1.02 }} className="w-full flex justify-center items-center py-3 font-bold text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-500 disabled:cursor-wait transition-colors">
            {isSubmitting ? 'Enviando...' : 'Criar Ordem de Serviço'}
          </motion.button>
        </div>
      </form>
    </div>
  );
};

export default OSForm;