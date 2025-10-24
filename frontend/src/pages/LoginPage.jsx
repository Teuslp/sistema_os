import React from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext.jsx';
import { motion } from 'framer-motion';

const LoginPage = () => {
  const { login, loading, error } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    await login(data.email, data.password);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 font-inter">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md px-8 py-10 mx-4 bg-white rounded-2xl shadow-xl border border-gray-200"
      >
        <div className="text-center mb-6">
          <img className="h-42 w-auto mx-auto mb-4" src="/logo.png" alt="Sistema OS Logo" />
          <h1 className="text-2xl font-bold text-gray-800">Entre com suas credenciais</h1>
          {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700">E-mail</label>
            <input
              id="email"
              type="email"
              {...register('email', { required: 'E-mail é obrigatório' })}
              className={`w-full px-4 py-2 mt-2 ${errors.email ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
            />
            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700">Senha</label>
            <input
              id="password"
              type="password"
              {...register('password', { required: 'Senha é obrigatória' })}
              className={`w-full px-4 py-2 mt-2 ${errors.password ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
            />
            {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isSubmitting || loading}
            className="w-full flex justify-center items-center py-3 px-4 font-semibold rounded-md bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-colors disabled:bg-blue-300 disabled:cursor-wait"
          >
            {isSubmitting || loading ? 'Entrando...' : 'Entrar'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};

export default LoginPage;
