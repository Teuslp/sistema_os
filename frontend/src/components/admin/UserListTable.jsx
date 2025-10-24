import React from 'react';
import { motion } from 'framer-motion'; // Opcional, para animações de linha

// Componente para exibir a lista de usuários em uma tabela
const UserListTable = ({ users, onEdit, onDelete }) => {

  if (!users || users.length === 0) {
    return <p className="text-center text-gray-500 py-4">Nenhum usuário encontrado.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        {/* Cabeçalho da Tabela */}
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Nome
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Email
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Setor
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Cargo
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Papel
            </th>
            <th scope="col" className="relative px-6 py-3">
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        {/* Corpo da Tabela */}
        <tbody className="bg-white divide-y divide-gray-200">
          {users.map((user) => (
            <motion.tr 
              key={user._id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="hover:bg-gray-50" // Efeito hover suave
            >
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">{user.name}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-600">{user.email}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-600">{user.sector}</div>
              </td>
               <td className="px-6 py-4 whitespace-nowrap">
                 {/* Mostra 'Não informado' se position for null/undefined */}
                <div className="text-sm text-gray-600">{user.position || 'Não informado'}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                 {/* Badge simples para o Papel */}
                 <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    user.role === 'admin' ? 'bg-red-100 text-red-800' :
                    user.role === 'aprovador' ? 'bg-blue-100 text-blue-800' :
                    'bg-green-100 text-green-800' // solicitante
                 }`}>
                   {user.role}
                 </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                <button
                  onClick={() => onEdit(user._id)} // Chama a função onEdit passada como prop
                  className="text-indigo-600 hover:text-indigo-900 transition-colors"
                  title="Editar Usuário"
                >
                  Editar
                </button>
                <button
                  onClick={() => onDelete(user._id)} // Chama a função onDelete passada como prop
                  className="text-red-600 hover:text-red-900 transition-colors"
                  title="Excluir Usuário"
                >
                  Excluir
                </button>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserListTable;