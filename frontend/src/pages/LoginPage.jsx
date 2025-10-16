import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';

const LoginPage = () => {
  const { login } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  // Tornamos a função assíncrona com 'async' e 'await'
  // para que 'isSubmitting' funcione corretamente com a chamada da API.
  const onSubmit = async (data) => {
    await login(data.email, data.password);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0f0f0f] text-gray-100 font-inter">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md px-8 py-10 mx-4 bg-[#181818] rounded-2xl shadow-lg border border-[#2a2a2a]"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-100">Sistema de OS</h1>
          <p className="mt-2 text-gray-400">Entre com suas credenciais</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-gray-300">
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
              className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border 
                ${errors.email ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'}
                focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100`}
            />
            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-300">
              Senha
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              {...register('password', { required: 'A senha é obrigatória' })}
              className={`w-full px-4 py-2 mt-2 rounded-md bg-[#111] border 
                ${errors.password ? 'border-red-500' : 'border-[#2a2a2a] focus:border-gray-500'}
                focus:outline-none focus:ring-1 focus:ring-gray-600 text-gray-100`}
            />
            {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isSubmitting}
            className="w-full flex justify-center items-center py-2 font-semibold rounded-md bg-[#333] hover:bg-[#3d3d3d] 
              text-gray-100 shadow-md transition-colors disabled:bg-[#2a2a2a] disabled:cursor-wait"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Entrando...</span>
              </>
            ) : (
              'Entrar'
            )}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};

export default LoginPage;