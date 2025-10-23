import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';

const LoginPage = () => {
  const { login } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    await login(data.email, data.password);
  };

  return (
    // ATUALIZADO: Fundo claro suave, texto escuro padrão
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-gray-800 font-inter">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        // ATUALIZADO: Card branco, borda cinza clara, sombra maior
        className="w-full max-w-md px-8 py-10 mx-4 bg-white rounded-2xl shadow-xl border border-gray-200"
      >
        <div className="text-center">
          {/* Garanta que o caminho para logo.png esteja correto */}
          <img className="h-42 w-auto mx-auto mb-4" src="/logo.png" alt="Sistema OS Logo" />
          {/* ATUALIZADO: Cor do texto */}
          <p className="text-gray-600">Entre com suas credenciais</p> 
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
          <div>
            {/* ATUALIZADO: Cor do label */}
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              {...register('email', { 
                required: 'O email é obrigatório',
                pattern: { value: /^\S+@\S+$/i, message: 'Insira um email válido' }
              })}
              // ATUALIZADO: Usa estilo base do index.css, ajusta erro
              className={`w-full px-4 py-2 mt-2 ${errors.email ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
            />
            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
          </div>

          <div>
             {/* ATUALIZADO: Cor do label */}
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
              Senha
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              {...register('password', { required: 'A senha é obrigatória' })}
               // ATUALIZADO: Usa estilo base do index.css, ajusta erro
              className={`w-full px-4 py-2 mt-2 ${errors.password ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
            />
            {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isSubmitting}
            // ATUALIZADO: Botão azul primário
            className="w-full flex justify-center items-center py-3 px-4 font-semibold rounded-md bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-colors disabled:bg-blue-300 disabled:cursor-wait"
          >
            {isSubmitting ? (
              <>
                {/* Spinner (cor inalterada, ok) */}
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                <span>Entrando...</span>
              </>
            ) : (
              'Entrar'
            )}
          </motion.button>
        </form>
      </motion.div>

      {/* Link Inferior */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mt-8"
      >
        {/* Mantém o gradiente na borda */}
        <div className="relative p-[1.5px] rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500 bg-[length:200%_200%] animate-gradient-pan">
          {/* ATUALIZADO: Fundo interno branco, cores de texto ajustadas */}
          <div className="flex items-center space-x-2 bg-white px-3 py-1.5 rounded-full"> 
            <a href="https://www.linkedin.com/in/mateuslima2005/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-xs text-gray-500 hover:text-gray-800 transition-colors duration-300 group">
              {/* Ícone (cor inalterada, ajusta no hover) */}
              <svg className="h-4 w-4 text-gray-400 group-hover:text-blue-500 transition-colors duration-300 mr-2" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
              </svg>
              {/* ATUALIZADO: Cor do texto */}
              <span className="font-medium text-gray-700"> 
                Desenvolvedor
              </span>
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;