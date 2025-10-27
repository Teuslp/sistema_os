import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const TwoFAPage = () => {
  const { verify2FA, loading } = useAuth();
  const location = useLocation();
  const email = location.state?.email; // email passado da LoginPage
  
  // ==========================
  // --- ADICIONE ESTA LINHA ---
  // ==========================
  const tempToken = location.state?.tempToken; // Captura o tempToken
  // ==========================

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    // =============================================
    // --- ATUALIZE ESTA LINHA PARA ENVIAR O TOKEN ---
    // =============================================
    await verify2FA(email, data.code, tempToken);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-gray-800 font-inter">
      {/* O restante do seu JSX permanece o mesmo... */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md px-8 py-10 mx-4 bg-white rounded-2xl shadow-xl border border-gray-200"
      >
        <div className="text-center mb-6">
          <img className="h-42 w-auto mx-auto mb-4" src="/logo.png" alt="Sistema OS Logo" />
          <p className="text-gray-600">Insira o código enviado ao seu e-mail</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-6">
          <div>
            <label htmlFor="code" className="block text-sm font-semibold text-gray-700">Código 2FA</label>
            <input
              id="code"
              type="text"
              {...register('code', { required: 'O código é obrigatório', minLength: 6, maxLength: 6 })}
              className={`w-full px-4 py-2 mt-2 ${errors.code ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
            />
            {errors.code && <p className="mt-1 text-sm text-red-500">{errors.code.message}</p>}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isSubmitting || loading}
            className="w-full flex justify-center items-center py-3 px-4 font-semibold rounded-md bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-colors disabled:bg-blue-300 disabled:cursor-wait"
          >
            {isSubmitting || loading ? 'Validando...' : 'Verificar'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};

export default TwoFAPage;