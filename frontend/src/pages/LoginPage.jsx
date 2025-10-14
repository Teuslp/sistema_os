import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext'; // Importa nosso hook!

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const auth = useAuth(); // Acesso a tudo que nosso AuthContext provê

  const handleSubmit = (event) => {
    event.preventDefault(); // Impede o recarregamento da página
    if (!email || !password) {
      alert('Por favor, preencha email e senha.');
      return;
    }
    auth.login(email, password); // Chama a função de login do contexto
  };

  // Estilos simples para centralizar o formulário
  const pageStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    background: '#f0f2f5',
  };

  const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    padding: '2rem',
    background: 'white',
    borderRadius: '8px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
  };
  
  const inputStyle = {
    padding: '0.8rem',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '1rem',
  }

  const buttonStyle = {
    padding: '0.8rem',
    border: 'none',
    borderRadius: '4px',
    background: '#007bff',
    color: 'white',
    fontSize: '1rem',
    cursor: 'pointer',
  }

  return (
    <div style={pageStyle}>
      <form onSubmit={handleSubmit} style={formStyle}>
        <h2>Login</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />
        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />
        <button type="submit" style={buttonStyle}>Entrar</button>
      </form>
    </div>
  );
};

export default LoginPage;