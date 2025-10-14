import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const OSForm = () => {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title || !file) {
      alert('Por favor, preencha o título e selecione um arquivo.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('osFile', file);

    setLoading(true);
    try {
      await api.post('/os', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      alert('OS criada com sucesso!');
      navigate('/dashboard');
    } catch (error) {
      alert('Falha ao criar a OS. Tente novamente.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    maxWidth: '500px',
    margin: '2rem auto',
    padding: '2rem',
    background: 'white',
    borderRadius: '8px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
  };
  const inputStyle = { padding: '0.8rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '1rem' };
  const buttonStyle = { padding: '0.8rem', border: 'none', borderRadius: '4px', background: '#28a745', color: 'white', fontSize: '1rem', cursor: 'pointer', fontWeight: 'bold' };
  
  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <input
        type="text"
        placeholder="Título da OS"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={inputStyle}
        required
      />
      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
        style={inputStyle}
        required
      />
      <button type="submit" disabled={loading} style={{...buttonStyle, background: loading ? '#ccc' : '#28a745'}}>
        {loading ? 'Enviando...' : 'Enviar OS'}
      </button>
    </form>
  );
};

export default OSForm;