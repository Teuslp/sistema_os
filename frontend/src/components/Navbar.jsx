import React from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  const navStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    background: '#333',
    color: 'white',
  };

  const buttonStyle = {
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '4px',
    background: '#dc3545',
    color: 'white',
    cursor: 'pointer',
  };

  return (
    <nav style={navStyle}>
      <h2>Sistema OS</h2>
      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span>Olá, {user.name}</span>
          <button onClick={logout} style={buttonStyle}>Sair</button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;