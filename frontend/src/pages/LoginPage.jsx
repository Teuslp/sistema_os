import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from 'react-hook-form'; // Importamos o hook principal

const LoginPage = () => {
  const { login } = useAuth();

  // Inicializamos o hook, que nos dá várias ferramentas
  const { 
    register, // Função para "registrar" nossos inputs no formulário
    handleSubmit, // Função que valida os dados antes de chamar nosso submit
    formState: { errors, isSubmitting } // Objeto que contém os erros e o estado de submissão
  } = useForm();

  // Nossa função de submit agora recebe os dados validados do formulário
  const onSubmit = (data) => {
    // 'data' será um objeto como { email: 'user@email.com', password: '123' }
    // A função login já lida com a navegação e os toasts
    login(data.email, data.password);
  };

  return (
    // Container principal que ocupa toda a tela e centraliza o conteúdo
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      {/* O "card" do formulário */}
      <div className="w-full max-w-md px-8 py-10 mx-4 bg-white rounded-lg shadow-xl">
        
        {/* Cabeçalho */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800">
            Sistema de OS
          </h1>
          <p className="mt-2 text-gray-500">
            Por favor, entre com suas credenciais
          </p>
        </div>

        {/* O handleSubmit do hook envolve nossa função onSubmit */}
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
          {/* Campo de Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
              Endereço de Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              // "Registramos" o input com regras de validação
              {...register('email', { 
                required: 'O email é obrigatório',
                pattern: {
                  value: /^\S+@\S+$/i,
                  message: 'Por favor, insira um email válido'
                }
              })}
              className={`w-full px-4 py-2 mt-2 border rounded-md shadow-sm transition-colors
                          ${errors.email ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
                                         : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'} 
                          focus:outline-none focus:ring-1`}
            />
            {/* Exibimos a mensagem de erro se ela existir */}
            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
          </div>

          {/* Campo de Senha */}
          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
              Senha
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              {...register('password', { required: 'A senha é obrigatória' })}
              className={`w-full px-4 py-2 mt-2 border rounded-md shadow-sm transition-colors
                          ${errors.password ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
                                            : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'} 
                          focus:outline-none focus:ring-1`}
            />
            {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
          </div>

          {/* Botão de Entrar */}
          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full px-4 py-2 font-bold text-white bg-blue-600 rounded-md 
                         hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 
                         focus:ring-blue-500 disabled:bg-gray-400 transition-colors"
            >
              {isSubmitting ? 'Entrando...' : 'Entrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;