import React from 'react';
import Navbar from '../components/Navbar';
import OSForm from '../components/OSForm';

const NewOSPage = () => {
  return (
    <div style={{ background: '#f4f7f6', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>Criar Nova Ordem de Serviço</h1>
        <OSForm />
      </div>
    </div>
  );
};

export default NewOSPage;