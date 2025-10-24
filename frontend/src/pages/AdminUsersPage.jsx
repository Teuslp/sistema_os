import React, { useState, useEffect, useCallback } from 'react'; // Adicionado useCallback
import { motion } from 'framer-motion';
import api from '../services/api.js';
import UserListTable from '../components/admin/UserListTable'; // Importa a tabela
import UserFormModal from '../components/admin/UserFormModal'; // Importa o modal
import { toast } from 'react-toastify'; // Para feedback

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- ESTADOS PARA O MODAL ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null); // Guarda dados do usuário em edição ou null para criação

  // --- FUNÇÃO PARA BUSCAR USUÁRIOS (Usaremos useCallback para evitar recriação) ---
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true); setError(null);
      console.log("AdminUsersPage: Buscando lista de usuários...");
      const response = await api.get('/users');
      setUsers(response.data || []);
      console.log("AdminUsersPage: Usuários recebidos:", response.data);
    } catch (err) {
      console.error("Erro ao buscar usuários:", err.response?.data || err.message);
      setError("Falha ao carregar a lista de usuários.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []); // useCallback sem dependências, a função não muda

  // --- useEffect para buscar usuários ao montar ---
  useEffect(() => {
    fetchUsers(); // Chama a função criada com useCallback
  }, [fetchUsers]); // Depende de fetchUsers (que só é criada uma vez)

  // --- FUNÇÕES DE AÇÃO (HANDLERS) ---

  // Abre o modal para ADICIONAR um novo usuário
  const handleAddUser = () => {
    setEditingUser(null); // Garante que não há dados de edição
    setIsModalOpen(true);
  };

  // Abre o modal para EDITAR um usuário existente
  const handleEditUser = async (userId) => {
    try {
      // Busca os dados mais recentes do usuário antes de editar
      console.log("AdminUsersPage: Buscando dados do usuário para editar:", userId);
      const response = await api.get(`/users/${userId}`);
      setEditingUser(response.data); // Define os dados para o modal
      setIsModalOpen(true); // Abre o modal
    } catch (err) {
      console.error("Erro ao buscar usuário para edição:", err);
      toast.error("Não foi possível carregar os dados do usuário para edição.");
    }
  };

  // Função chamada pelo MODAL ao salvar (criação ou edição)
  const handleSaveUser = async (userData, userId) => {
    try {
      if (userId) {
        // Modo Edição
        console.log("AdminUsersPage: Salvando edições para usuário:", userId, userData);
        await api.put(`/users/${userId}`, userData);
        toast.success('Usuário atualizado com sucesso!');
      } else {
        // Modo Criação
        console.log("AdminUsersPage: Criando novo usuário:", userData);
        await api.post('/users/admin-register', userData);
        toast.success('Usuário adicionado com sucesso!');
      }
      setIsModalOpen(false); // Fecha o modal
      fetchUsers(); // Atualiza a lista de usuários
    } catch (err) {
      console.error("Erro ao salvar usuário:", err.response?.data || err.message);
      // Exibe a mensagem de erro da API (ex: email duplicado) ou uma genérica
      toast.error(err.response?.data?.message || 'Erro ao salvar usuário.');
      // Não fecha o modal em caso de erro para o usuário corrigir
      // Lança o erro para que o onSubmit do modal também o pegue se necessário
      throw err; 
    }
  };

  // Deleta um usuário após confirmação
  const handleDeleteUser = async (userId) => {
    // Busca o usuário para mostrar o nome na confirmação
    const userToDelete = users.find(u => u._id === userId);
    const userName = userToDelete ? userToDelete.name : 'este usuário';
    
    // Pede confirmação
    if (window.confirm(`Tem certeza que deseja excluir ${userName}? Esta ação não pode ser desfeita.`)) {
      try {
        console.log("AdminUsersPage: Deletando usuário:", userId);
        await api.delete(`/users/${userId}`);
        toast.success('Usuário excluído com sucesso!');
        // Atualiza a lista localmente (mais rápido que rebuscar)
        setUsers(currentUsers => currentUsers.filter(user => user._id !== userId)); 
      } catch (err) {
        console.error("Erro ao deletar usuário:", err.response?.data || err.message);
        toast.error(err.response?.data?.message || 'Erro ao excluir usuário.');
      }
    }
  };


  return (
    <div className="py-10 px-6 pt-24 font-inter text-gray-800">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Gerenciamento de Usuários
          </h1>
          <button
            onClick={handleAddUser} // Chama a função para abrir o modal
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2" // Adicionado flex e gap
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
             </svg>
            Adicionar Usuário
          </button>
        </div>

        {/* Exibe mensagens de loading ou erro */}
        {loading && <p className="text-center text-gray-500 py-10">Carregando usuários...</p>}
        {error && <p className="text-center text-red-600 py-10">{error}</p>}

        {/* Exibe a Tabela de Usuários */}
        {!loading && !error && (
          <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <UserListTable
              users={users}
              onEdit={handleEditUser} // Passa a função para abrir modal de edição
              onDelete={handleDeleteUser} // Passa a função de deleção
            />
          </div>
        )}
      </motion.div>

      {/* Renderiza o Modal (controlado pelo estado isModalOpen) */}
      <UserFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)} // Função para fechar o modal
        userToEdit={editingUser} // Passa os dados do usuário em edição (ou null)
        onSave={handleSaveUser} // Passa a função de salvar
      />
    </div>
  );
};

export default AdminUsersPage;