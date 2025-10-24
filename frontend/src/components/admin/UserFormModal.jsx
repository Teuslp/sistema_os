import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Modal from '../Modal'; // Ajuste o caminho se o Modal estiver em outro lugar
import api from '../../services/api'; // Ajuste o caminho se necessário
import { toast } from 'react-toastify';

// Lista de papéis (roles) permitidos
const roles = ['solicitante', 'aprovador', 'admin'];
// Lista de setores (baseado na nossa definição anterior)
const sectors = ['Comercial', 'Exames', 'Técnico', 'T.I'];

const UserFormModal = ({ isOpen, onClose, userToEdit, onSave }) => {
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm();
  const isEditing = Boolean(userToEdit); // Verifica se estamos editando ou criando

  // Efeito para preencher o formulário quando 'userToEdit' mudar (modo edição)
  // ou limpar o formulário (modo criação)
  useEffect(() => {
    if (isEditing && userToEdit) {
      // Preenche os campos com os dados do usuário a ser editado
      setValue('name', userToEdit.name);
      setValue('email', userToEdit.email);
      setValue('role', userToEdit.role);
      setValue('sector', userToEdit.sector);
      setValue('position', userToEdit.position || ''); // Usa string vazia se position for null/undefined
      // Não preenchemos a senha na edição por segurança
    } else {
      // Limpa o formulário quando o modal abre para criação ou fecha
      reset({
        name: '', email: '', password: '', role: roles[0], sector: sectors[0], position: ''
      });
    }
  }, [userToEdit, isEditing, setValue, reset, isOpen]); // Roda quando userToEdit ou isOpen muda

  const onSubmit = async (data) => {
    try {
      // Remove a senha do payload se não foi preenchida (na edição)
      if (isEditing && !data.password) {
        delete data.password;
      }
      // Chama a função onSave passada pelo AdminUsersPage
      await onSave(data, userToEdit?._id);
      onClose(); // Fecha o modal em caso de sucesso
    } catch (error) {
      // O erro já deve ser tratado na função onSave, mas podemos logar aqui também
      console.error("Erro no submit do UserFormModal:", error);
      // Mantém o modal aberto para o usuário ver o erro (geralmente via toast)
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEditing ? 'Editar Usuário' : 'Adicionar Novo Usuário'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Campo Nome */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">Nome *</label>
          <input
            id="name"
            type="text"
            {...register('name', { required: 'Nome é obrigatório' })}
            className={`w-full mt-1 ${errors.name ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
          />
          {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
        </div>

        {/* Campo Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email *</label>
          <input
            id="email"
            type="email"
            {...register('email', {
              required: 'Email é obrigatório',
              pattern: { value: /^\S+@\S+$/i, message: 'Email inválido' }
            })}
            className={`w-full mt-1 ${errors.email ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
          />
          {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
        </div>

        {/* Campo Senha (Obrigatório na criação, opcional na edição) */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700">
            Senha {isEditing ? '(Deixe em branco para não alterar)' : '*'}
          </label>
          <input
            id="password"
            type="password"
            {...register('password', { required: !isEditing ? 'Senha é obrigatória' : false })}
            className={`w-full mt-1 ${errors.password ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
          />
          {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
        </div>

        {/* Campo Setor */}
        <div>
          <label htmlFor="sector" className="block text-sm font-medium text-gray-700">Setor *</label>
          <select
            id="sector"
            {...register('sector', { required: 'Setor é obrigatório' })}
            className={`w-full mt-1 ${errors.sector ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
          >
            {sectors.map(sector => <option key={sector} value={sector}>{sector}</option>)}
          </select>
          {errors.sector && <p className="mt-1 text-sm text-red-500">{errors.sector.message}</p>}
        </div>
        
        {/* Campo Cargo/Position (Opcional) */}
        <div>
          <label htmlFor="position" className="block text-sm font-medium text-gray-700">Cargo/Função</label>
          <input
            id="position"
            type="text"
            {...register('position')} // Sem validação obrigatória
            className="w-full mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        {/* Campo Papel/Role */}
        <div>
          <label htmlFor="role" className="block text-sm font-medium text-gray-700">Papel *</label>
          <select
            id="role"
            {...register('role', { required: 'Papel é obrigatório' })}
            className={`w-full mt-1 ${errors.role ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
          >
            {roles.map(role => <option key={role} value={role}>{role}</option>)}
          </select>
          {errors.role && <p className="mt-1 text-sm text-red-500">{errors.role.message}</p>}
        </div>

        {/* Botões do Modal */}
        <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
          <button type="button" onClick={onClose} className="py-2 px-4 rounded bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors">
            Cancelar
          </button>
          <button type="submit" disabled={isSubmitting} className="py-2 px-6 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300 transition-colors">
            {isSubmitting ? 'Salvando...' : (isEditing ? 'Salvar Alterações' : 'Adicionar Usuário')}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default UserFormModal;