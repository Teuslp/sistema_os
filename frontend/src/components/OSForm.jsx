import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';

// --- (Definições osTypes e serviceTypes permanecem as mesmas) ---
const osTypes = [
  'OSI - Ordem de Serviço Interna', 
  'Comunicado Interno [Ciência]', 
  'Solicitação de Acesso [Ciência]', 
];
const serviceTypes = ['Documentação', 'Treinamento', 'Palestra', 'Visita Técnica', 'Outro'];

const OSForm = () => {
  const navigate = useNavigate();
  const [fileName, setFileName] = useState('Nenhum arquivo selecionado');
  
  // Lógica do useForm (sem alterações)
  const { 
    register, 
    handleSubmit, 
    watch,
    setValue, 
    formState: { errors, isSubmitting } 
  } = useForm({
    defaultValues: {
      type: osTypes[0],
      hasCost: false, 
      serviceType: serviceTypes[0],
    }
  });

  // Lógica de watch e condicionais (sem alterações)
  const selectedType = watch('type');
  const selectedServiceType = watch('serviceType');
  const hasCost = watch('hasCost');
  const isOSI = selectedType === 'OSI - Ordem de Serviço Interna';
  const isScience = selectedType.includes('[Ciência]');
  const osFile = watch('osFile');

  // Lógica useEffect para nome do arquivo (sem alterações)
  useEffect(() => {
    if (osFile && osFile.length > 0) {
      setFileName(osFile[0].name);
    } else {
      setFileName('Nenhum arquivo selecionado');
    }
  }, [osFile]);

  // Lógica onSubmit (sem alterações)
  const onSubmit = async (data) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('type', data.type);
    formData.append('description', data.description);
    if (data.generalObservations) {
      formData.append('generalObservations', data.generalObservations);
    }
    if (isOSI) {
      formData.append('serviceType', data.serviceType);
      if (data.serviceType === 'Outro') {
        formData.append('serviceTypeOther', data.serviceTypeOther);
      }
      formData.append('hasCost', data.hasCost);
      if (data.hasCost) {
        formData.append('costs', JSON.stringify({
          dailyRate: data.dailyRate, fuel: data.fuel, food: data.food,
          others: data.others, othersDescription: data.othersDescription
        }));
      }
      if (data.executor) formData.append('executor', data.executor);
      if (data.expectedExecutionDate) formData.append('expectedExecutionDate', data.expectedExecutionDate);
    }
    if (data.osFile && data.osFile.length > 0) {
      formData.append('osFile', data.osFile[0]);
    }
    try {
      await api.post('/os', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('OS criada com sucesso!');
      navigate('/dashboard');
    } catch (error) {
      const message = error.response?.data?.message || 'Falha ao criar a OS.';
      toast.error(message);
      console.error("Erro ao criar OS:", error.response?.data || error.message);
    }
  };

  // =============================================================
  // INÍCIO DAS ALTERAÇÕES DE ESTILO (APENAS CLASSES TAILWIND)
  // =============================================================
  return (
    // ESTILO: Fundo branco, borda cinza clara, sombra, texto escuro
    <div className="w-full max-w-2xl p-8 mx-auto space-y-6 bg-white rounded-xl shadow-xl border border-gray-200 text-gray-800"> 
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* --- CAMPO TIPO --- */}
        <div>
          {/* ESTILO: Cor do label */}
          <label htmlFor="type" className="block text-sm font-semibold text-gray-700">Tipo de OS *</label> 
          <select
            id="type"
            {...register('type', { required: 'O tipo é obrigatório.' })}
            // ESTILO: Usa estilo base de input (do index.css), ajusta borda de erro
            className={`w-full px-4 py-2 mt-2 ${errors.type ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
          >
            {osTypes.map(type => <option key={type} value={type}>{type}</option>)}
          </select>
          {errors.type && <p className="mt-1 text-sm text-red-500">{errors.type.message}</p>}
        </div>

        {/* --- CAMPO TÍTULO --- */}
        <div>
          {/* ESTILO: Cor do label */}
          <label htmlFor="title" className="block text-sm font-semibold text-gray-700">Título *</label> 
          <input
            id="title" type="text"
            {...register('title', { required: 'O título é obrigatório.' })}
            // ESTILO: Usa estilo base de input, ajusta borda de erro
            className={`w-full px-4 py-2 mt-2 ${errors.title ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
          />
          {errors.title && <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>}
        </div>

        {/* --- CAMPO DESCRIÇÃO --- */}
        <div>
           {/* ESTILO: Cor do label */}
          <label htmlFor="description" className="block text-sm font-semibold text-gray-700">
            {isOSI ? 'Descreva o serviço solicitado *' : 'Descrição Detalhada *'}
          </label>
          <textarea
            id="description" rows="5"
            {...register('description', { required: 'A descrição é obrigatória.' })}
             // ESTILO: Usa estilo base de input, ajusta borda de erro
            className={`w-full px-4 py-2 mt-2 ${errors.description ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
          />
          {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>}
        </div>
        
        {/* --- CAMPOS CONDICIONAIS OSI --- */}
        {isOSI && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            // ESTILO: Borda cinza clara
            className="space-y-6 pt-6 border-t border-gray-200" 
          >
            {/* TIPO DE SERVIÇO */}
            <div>
              {/* ESTILO: Cor do label */}
              <label htmlFor="serviceType" className="block text-sm font-semibold text-gray-700">Tipo de Serviço *</label> 
              <select
                id="serviceType"
                {...register('serviceType', { required: isOSI ? 'O tipo de serviço é obrigatório.' : false })}
                 // ESTILO: Usa estilo base de input, ajusta borda de erro
                className={`w-full px-4 py-2 mt-2 ${errors.serviceType ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
              >
                {serviceTypes.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
              {errors.serviceType && <p className="mt-1 text-sm text-red-500">{errors.serviceType.message}</p>}
            </div>

            {/* OUTRO TIPO */}
            {selectedServiceType === 'Outro' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {/* ESTILO: Cor do label */}
                <label htmlFor="serviceTypeOther" className="block text-sm font-semibold text-gray-700">Especifique o tipo de serviço *</label> 
                <input
                  id="serviceTypeOther" type="text"
                  {...register('serviceTypeOther', { required: selectedServiceType === 'Outro' ? 'Este campo é obrigatório.' : false })}
                  // ESTILO: Usa estilo base de input, ajusta borda de erro
                  className={`w-full px-4 py-2 mt-2 ${errors.serviceTypeOther ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
                />
                {errors.serviceTypeOther && <p className="mt-1 text-sm text-red-500">{errors.serviceTypeOther.message}</p>}
              </motion.div>
            )}

            {/* RESPONSÁVEL E DATA */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                {/* ESTILO: Cor do label */}
                <label htmlFor="executor" className="block text-sm font-semibold text-gray-700">Profissional Responsável (Opcional)</label> 
                <input
                  id="executor" type="text"
                  {...register('executor')}
                  placeholder="Nome ou ID do executor"
                  // ESTILO: Usa estilo base de input
                  className="w-full px-4 py-2 mt-2 border-gray-300 focus:border-blue-500 focus:ring-blue-500" 
                />
              </div>
              <div>
                {/* ESTILO: Cor do label */}
                <label htmlFor="expectedExecutionDate" className="block text-sm font-semibold text-gray-700">Data Prevista (Opcional)</label> 
                <input
                  id="expectedExecutionDate" type="date"
                  {...register('expectedExecutionDate')}
                  // ESTILO: Usa estilo base de input
                  className="w-full px-4 py-2 mt-2 border-gray-300 focus:border-blue-500 focus:ring-blue-500" 
                />
              </div>
            </div>

            {/* CHECKBOX CUSTOS */}
             {/* ESTILO: Borda clara, cor do texto */}
            <div className="pt-6 border-t border-gray-200"> 
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('hasCost')}
                  // ESTILO: Checkbox claro
                  className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" 
                />
                 {/* ESTILO: Cor do texto */}
                <span className="text-sm font-semibold text-gray-700">Custos Envolvidos</span>
              </label>
            </div>

            {/* DETALHES DE CUSTOS (CONDICIONAL) */}
            {hasCost && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                // ESTILO: Fundo cinza claro, borda clara
                className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-gray-50 rounded-md border border-gray-200 overflow-hidden" 
              >
                {/* Inputs de Custo */}
                {/* ESTILO: Cor do label e estilo do input */}
                <div>
                  <label htmlFor="dailyRate" className="block text-xs font-medium text-gray-600">Diária (R$)</label>
                  <input id="dailyRate" type="number" step="0.01" min="0" {...register('dailyRate', { valueAsNumber: true })} className="w-full px-3 py-2 mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"/>
                </div>
                <div>
                  <label htmlFor="fuel" className="block text-xs font-medium text-gray-600">Combustível (R$)</label>
                  <input id="fuel" type="number" step="0.01" min="0" {...register('fuel', { valueAsNumber: true })} className="w-full px-3 py-2 mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"/>
                </div>
                <div>
                  <label htmlFor="food" className="block text-xs font-medium text-gray-600">Alimentação (R$)</label>
                  <input id="food" type="number" step="0.01" min="0" {...register('food', { valueAsNumber: true })} className="w-full px-3 py-2 mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"/>
                </div>
                <div>
                  <label htmlFor="others" className="block text-xs font-medium text-gray-600">Outros Custos (R$)</label>
                  <input id="others" type="number" step="0.01" min="0" {...register('others', { valueAsNumber: true })} className="w-full px-3 py-2 mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"/>
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="othersDescription" className="block text-xs font-medium text-gray-600">Descrição de Outros Custos</label>
                  <input id="othersDescription" type="text" {...register('othersDescription')} className="w-full px-3 py-2 mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"/>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* --- CAMPO OBSERVAÇÃO --- */}
        <div>
          {/* ESTILO: Cor do label */}
          <label htmlFor="generalObservations" className="block text-sm font-semibold text-gray-700">Observações Gerais (Opcional)</label> 
          {/* ESTILO: Usa estilo base */}
          <textarea id="generalObservations" rows="3" {...register('generalObservations')} className="w-full px-4 py-2 mt-2 border-gray-300 focus:border-blue-500 focus:ring-blue-500" /> 
        </div>

        {/* --- CAMPO ANEXO --- */}
        <div>
          {/* ESTILO: Cor do label */}
          <label className="block text-sm font-semibold text-gray-700">Anexar Documento (Opcional)</label> 
          <div className="mt-2 flex items-center">
            <input id="osFile" type="file" {...register('osFile')} className="sr-only" />
             {/* ESTILO: Botão azul claro, texto cinza */}
            <label htmlFor="osFile" className="cursor-pointer px-4 py-2 text-sm font-semibold text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 transition-colors border border-blue-300"> 
              Escolher arquivo...
            </label>
            {/* ESTILO: Cor do texto */}
            <span className="ml-4 text-sm text-gray-500 truncate">{fileName}</span> 
          </div>
          {errors.osFile && <p className="mt-1 text-sm text-red-500">{errors.osFile.message}</p>}
        </div>

        {/* --- BOTÃO ENVIAR --- */}
        <div className="pt-4">
          <motion.button type="submit" disabled={isSubmitting} whileHover={{ scale: 1.02 }} 
             // ESTILO: Botão verde
            className="w-full flex justify-center items-center py-3 px-4 font-bold text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-wait transition-colors"> 
            {isSubmitting ? 'Enviando...' : 'Criar Ordem de Serviço'}
          </motion.button>
        </div>
      </form>
    </div>
  );
};

export default OSForm;