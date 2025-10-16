import React from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import OSForm from '../components/OSForm';

const NewOSPage = () => {
  return (
    <div className="min-h-screen bg-[#0f0f0f] text-gray-100 font-inter">
      <Navbar />
      <main className="max-w-2xl mx-auto py-10 px-6">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-3xl font-bold mb-8 text-center"
        >
          Criar Nova Ordem de Serviço
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-[#181818] border border-[#2a2a2a] p-8 rounded-xl shadow-md"
        >
          <OSForm />
        </motion.div>
      </main>
    </div>
  );
};

export default NewOSPage;
