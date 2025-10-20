import React from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';

// Definição dos tipos de OS e categorias para os dropdowns
const osTypes = ['Serviço com Custo', 'Compra de Material', 'Comunicado Interno [Ciência]', 'Solicitação de Acesso [Ciência]'];
const categories = ['Manutenção Predial', 'Marketing Digital', 'Equipamento TI', 'Benefícios RH', 'Financeiro', 'Outros'];
const urgencies = ['Baixa', 'Média', 'Alta'];

const OSForm = () => {
  const navigate = useNavigate();
  const { 
    register, 
    handleSubmit, 
    watch, // Hook para observar campos
    formState: { errors, isSubmitting } 
  } = useForm({
    defaultValues: { // Valores padrão para os selects
      type: osTypes[0], // Começa com o primeiro tipo selecionado
      urgency: 'Média',
      category: categories[0]
    }
  });

  // Observa o valor do campo 'type' para a lógica condicional
  const selectedType = watch('type');
  const requiresCost = selectedType === 'Serviço com Custo' || selectedType === 'Compra de Material';

  const onSubmit = async (data) => {
    const formData = new FormData();

    // Adiciona todos os campos do formulário ao FormData
    formData.append('title', data.title);
    formData.append('type', data.type);
    formData.append('description', data.description);
    if (data.category) formData.append('category', data.category);
    if (data.costCenter) formData.append('costCenter', data.costCenter);
    if (data.estimatedValue) formData.append('estimatedValue', data.estimatedValue);
    if (data.urgency) formData.append('urgency', data.urgency);
    if (data.observation) formData.append('observation', data.observation);
    
    // Adiciona o arquivo apenas se ele foi selecionado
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
      // Tenta pegar a mensagem de erro específica do backend
      const message = error.response?.data?.message || 'Falha ao criar a OS. Verifique os dados e tente novamente.';
      toast.error(message);
      console.error("Erro ao criar OS:", error.response?.data || error.message);
    }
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
            className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border ${errors.title ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'} ...`}
          />
          {errors.title && <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>}
        </div>

        {/* --- CAMPO DESCRIÇÃO --- */}
        <div>
          <label htmlFor="description" className="block text-sm font-semibold text-gray-300">Descrição Detalhada *</label>
          <textarea
            id="description" rows="5"
            {...register('description', { required: 'A descrição é obrigatória.' })}
            className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border ${errors.description ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'} ...`}
          />
          {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>}
        </div>

        {/* --- LINHA COM CATEGORIA E URGÊNCIA --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="category" className="block text-sm font-semibold text-gray-300">Categoria</label>
            <select id="category" {...register('category')} className="w-full px-4 py-2 mt-2 rounded-md bg-[#111] border border-[#2a2a2a] ...">
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="urgency" className="block text-sm font-semibold text-gray-300">Urgência</label>
            <select id="urgency" {...register('urgency')} className="w-full px-4 py-2 mt-2 rounded-md bg-[#111] border border-[#2a2a2a] ...">
              {urgencies.map(urg => <option key={urg} value={urg}>{urg}</option>)}
            </select>
          </div>
        </div>

        {/* --- LINHA COM CENTRO DE CUSTO E VALOR (CONDICIONAL) --- */}
        {requiresCost && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#2a2a2a]">
            <div>
              <label htmlFor="costCenter" className="block text-sm font-semibold text-gray-300">Centro de Custo *</label>
              <input
                id="costCenter" type="text"
                {...register('costCenter', { required: requiresCost ? 'Centro de custo é obrigatório para este tipo.' : false })}
                className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border ${errors.costCenter ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'} ...`}
              />
              {errors.costCenter && <p className="mt-1 text-sm text-red-500">{errors.costCenter.message}</p>}
            </div>
            <div>
              <label htmlFor="estimatedValue" className="block text-sm font-semibold text-gray-300">Valor Estimado (R$) *</label>
              <input
                id="estimatedValue" type="number" step="0.01" min="0.01"
                {...register('estimatedValue', { 
                    required: requiresCost ? 'Valor estimado é obrigatório.' : false,
                    valueAsNumber: true, // Garante que o valor seja enviado como número
                    min: { value: 0.01, message: 'O valor deve ser maior que zero.'} 
                })}
                className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border ${errors.estimatedValue ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'} ...`}
              />
              {errors.estimatedValue && <p className="mt-1 text-sm text-red-500">{errors.estimatedValue.message}</p>}
            </div>
          </div>
        )}

        {/* --- CAMPO OBSERVAÇÃO --- */}
        <div>
          <label htmlFor="observation" className="block text-sm font-semibold text-gray-300">Observação (Opcional)</label>
          <textarea id="observation" rows="3" {...register('observation')} className="w-full px-4 py-2 mt-2 rounded-md bg-[#111] border border-[#2a2a2a] ..." />
        </div>

        {/* --- CAMPO ANEXO (OPCIONAL) --- */}
        <div>
          <label htmlFor="osFile" className="block text-sm font-semibold text-gray-300">Anexar Documento (Opcional)</label>
          <input
            id="osFile" type="file"
            {...register('osFile')} // Sem 'required'
            className="w-full mt-2 text-sm text-gray-400 border border-[#2a2a2a] rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-l-md file:border-0 file:text-sm file:font-semibold file:bg-[#222] file:text-gray-300 hover:file:bg-[#2c2c2c]"
          />
          {errors.osFile && <p className="mt-1 text-sm text-red-500">{errors.osFile.message}</p>}
        </div>

        {/* --- BOTÃO ENVIAR --- */}
        <div className="pt-4">
          <motion.button type="submit" disabled={isSubmitting} whileHover={{ scale: 1.02 }} className="w-full flex justify-center items-center py-3 font-bold text-white bg-green-600 rounded-md hover:bg-green-700 ...">
            {isSubmitting ? 'Enviando...' : 'Criar Ordem de Serviço'}
          </motion.button>
        </div>
      </form>
    </div>
  );
};

export default OSForm;