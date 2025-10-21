import React, { useState, useEffect } from 'react'; // Adicionado useEffect
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion'; // <-- A IMPORTAÇÃO FALTANTE FOI ADICIONADA AQUI

// Definição dos tipos de OS e categorias para os dropdowns
const osTypes = ['Serviço com Custo', 'Compra de Material', 'Comunicado Interno [Ciência]', 'Solicitação de Acesso [Ciência]'];
const categories = ['Manutenção Predial', 'Marketing Digital', 'Equipamento TI', 'Benefícios RH', 'Financeiro', 'Outros'];
const urgencies = ['Baixa', 'Média', 'Alta'];

const OSForm = () => {
  const navigate = useNavigate();
  const [fileName, setFileName] = useState('Nenhum arquivo selecionado'); // Estado para nome do arquivo

  const { 
    register, 
    handleSubmit, 
    watch,
    formState: { errors, isSubmitting } 
  } = useForm({
    defaultValues: {
      type: osTypes[0],
      urgency: 'Média',
      // Não definimos default para category para ele começar vazio ou com placeholder se desejado
    }
  });

  const selectedType = watch('type');
  const requiresCost = selectedType === 'Serviço com Custo' || selectedType === 'Compra de Material';

  // Observa o campo de arquivo para atualizar o nome exibido
  const osFile = watch('osFile');
  useEffect(() => {
    if (osFile && osFile.length > 0) {
      setFileName(osFile[0].name);
    } else {
      setFileName('Nenhum arquivo selecionado');
    }
  }, [osFile]);


  const onSubmit = async (data) => {
    const formData = new FormData();

    formData.append('title', data.title);
    formData.append('type', data.type);
    formData.append('description', data.description);
    if (data.category) formData.append('category', data.category);
    if (data.costCenter) formData.append('costCenter', data.costCenter);
    if (data.estimatedValue) formData.append('estimatedValue', data.estimatedValue);
    if (data.urgency) formData.append('urgency', data.urgency);
    if (data.observation) formData.append('observation', data.observation);
    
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
      const message = error.response?.data?.message || 'Falha ao criar a OS. Verifique os dados e tente novamente.';
      toast.error(message);
      console.error("Erro ao criar OS:", error.response?.data || error.message);
    }
    // Não precisamos do finally(setLoading) pois isSubmitting já faz isso
  };

  return (
    <div className="w-full max-w-2xl p-8 mx-auto space-y-6 bg-[#181818] rounded-xl shadow-xl border border-[#2a2a2a]">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* --- CAMPO TIPO --- */}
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

        {/* --- CAMPO TÍTULO --- */}
        <div>
          <label htmlFor="title" className="block text-sm font-semibold text-gray-300">Título *</label>
          <input
            id="title" type="text"
            {...register('title', { required: 'O título é obrigatório.' })}
            className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border ${errors.title ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'} focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100`}
          />
          {errors.title && <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>}
        </div>

        {/* --- CAMPO DESCRIÇÃO --- */}
        <div>
          <label htmlFor="description" className="block text-sm font-semibold text-gray-300">Descrição Detalhada *</label>
          <textarea
            id="description" rows="5"
            {...register('description', { required: 'A descrição é obrigatória.' })}
            className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border ${errors.description ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'} focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100`}
          />
          {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>}
        </div>

        {/* --- LINHA COM CATEGORIA E URGÊNCIA --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="category" className="block text-sm font-semibold text-gray-300">Categoria</label>
            <select id="category" {...register('category')} className="w-full px-4 py-2 mt-2 rounded-md bg-[#111] border border-[#2a2a2a] focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100">
              <option value="">Selecione...</option> {/* Opção vazia */}
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="urgency" className="block text-sm font-semibold text-gray-300">Urgência</label>
            <select id="urgency" {...register('urgency')} className="w-full px-4 py-2 mt-2 rounded-md bg-[#111] border border-[#2a2a2a] focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100">
              {urgencies.map(urg => <option key={urg} value={urg}>{urg}</option>)}
            </select>
          </div>
        </div>

        {/* --- LINHA COM CENTRO DE CUSTO E VALOR (CONDICIONAL) --- */}
        {requiresCost && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[#2a2a2a] overflow-hidden" // Adicionado overflow-hidden
          >
            <div>
              <label htmlFor="costCenter" className="block text-sm font-semibold text-gray-300">Centro de Custo *</label>
              <input
                id="costCenter" type="text"
                {...register('costCenter', { required: requiresCost ? 'Centro de custo é obrigatório para este tipo.' : false })}
                className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border ${errors.costCenter ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'} focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100`}
              />
              {errors.costCenter && <p className="mt-1 text-sm text-red-500">{errors.costCenter.message}</p>}
            </div>
            <div>
              <label htmlFor="estimatedValue" className="block text-sm font-semibold text-gray-300">Valor Estimado (R$) *</label>
              <input
                id="estimatedValue" type="number" step="0.01" min="0.01"
                {...register('estimatedValue', { 
                    required: requiresCost ? 'Valor estimado é obrigatório.' : false,
                    valueAsNumber: true, 
                    min: { value: 0.01, message: 'O valor deve ser maior que zero.'} 
                })}
                className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border ${errors.estimatedValue ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'} focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100`}
              />
              {errors.estimatedValue && <p className="mt-1 text-sm text-red-500">{errors.estimatedValue.message}</p>}
            </div>
          </motion.div>
        )}

        {/* --- CAMPO OBSERVAÇÃO --- */}
        <div>
          <label htmlFor="observation" className="block text-sm font-semibold text-gray-300">Observação (Opcional)</label>
          <textarea id="observation" rows="3" {...register('observation')} className="w-full px-4 py-2 mt-2 rounded-md bg-[#111] border border-[#2a2a2a] focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100" />
        </div>

        {/* --- CAMPO ANEXO (OPCIONAL) --- */}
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
            {isSubmitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                <span>Enviando...</span>
              </>
            ) : (
              'Criar Ordem de Serviço'
            )}
          </motion.button>
        </div>
      </form>
    </div>
  );
};

export default OSForm;