import React from 'react';
import OSForm from '../components/OSForm.jsx'; 

const NewOSPage = () => {
  return (
    <div className="py-10 px-6"> 
      <h1 className="text-3xl font-bold text-center mb-8 text-gray-100">
        Criar Nova Ordem de Serviço
      </h1>
      <OSForm />
    </div>
  );
};

export default NewOSPage;