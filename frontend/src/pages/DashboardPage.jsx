import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';

const DashboardPage = () => {
  const { user } = useAuth();
  const [osList, setOsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOSs = async () => {
      try {
        setLoading(true);
        const response = await api.get('/os');
        setOsList(response.data);
        setError(null);
      } catch (err) {
        setError('Falha ao buscar as Ordens de Serviço.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOSs();
  }, []);

  const pageStyle = {
    fontFamily: 'sans-serif',
    background: '#f4f7f6',
    minHeight: '100vh',
  };

  const containerStyle = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
  };

  const newOsButtonStyle = {
    display: 'inline-block',
    padding: '0.8rem 1.5rem',
    background: '#007bff',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '4px',
    fontWeight: 'bold',
  };

  const osItemStyle = {
    background: '#fff',
    border: '1px solid #ddd',
    padding: '1.5rem',
    marginBottom: '1rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
    transition: 'transform 0.2s',
    cursor: 'pointer',
  };

  const osItemHoverStyle = {
    transform: 'translateY(-3px)',
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
  };

  return (
    <div style={pageStyle}>
      <Navbar />
      <div style={containerStyle}>
        <div style={headerStyle}>
          <h1>{user.role === 'aprovador' ? 'OSs Pendentes de Aprovação' : 'Minhas Ordens de Serviço'}</h1>
          
          {user.role === 'solicitante' && (
            <Link to="/os/new" style={newOsButtonStyle}>
              + Criar Nova OS
            </Link>
          )}
        </div>

        {loading && <p>Carregando...</p>}
        {error && <p style={{ color: 'red' }}>{error}</p>}
        
        {!loading && osList.length === 0 && <p>Nenhuma Ordem de Serviço encontrada.</p>}

        {osList.map((os) => (
          <Link to={`/os/${os._id}`} key={os._id} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div 
              style={osItemStyle}
              onMouseOver={e => Object.assign(e.currentTarget.style, osItemHoverStyle)}
              onMouseOut={e => Object.assign(e.currentTarget.style, osItemStyle)}
            >
              <h3>{os.title}</h3>
              <p>Status: <strong>{os.status}</strong></p>
              <p>Solicitante: {os.solicitante.name}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;