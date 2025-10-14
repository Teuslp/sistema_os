import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';

const OSDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [os, setOs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchOsDetails = async () => {
      try {
        const response = await api.get(`/os/${id}`);
        setOs(response.data);
      } catch (err) {
        setError('Falha ao buscar detalhes da OS.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOsDetails();
  }, [id]);

  const handleUpdateStatus = async (newStatus) => {
    let rejectionReason = null;
    if (newStatus === 'Reprovada') {
      rejectionReason = window.prompt('Por favor, insira a justificativa para a reprovação:');
      if (!rejectionReason) {
        alert('A justificativa é obrigatória para reprovar.');
        return;
      }
    }
    setIsSubmitting(true);
    try {
      await api.put(`/os/${id}/status`, { status: newStatus, rejectionReason });
      alert(`OS ${newStatus.toLowerCase()} com sucesso!`);
      navigate('/dashboard');
    } catch (err) {
      alert('Ocorreu um erro ao atualizar a OS.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const pageStyle = { fontFamily: 'sans-serif', background: '#f4f7f6', minHeight: '100vh' };
  const containerStyle = { padding: '2rem', display: 'grid', gridTemplateColumns: '400px 1fr', gap: '2rem', maxWidth: '1400px', margin: '0 auto' };
  const detailBoxStyle = { background: '#fff', padding: '2rem', borderRadius: '8px', height: 'fit-content', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' };
  const actionsStyle = { marginTop: '2rem', display: 'flex', gap: '1rem' };
  const approveButtonStyle = { padding: '0.8rem 1.5rem', border: 'none', background: '#28a745', color: 'white', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold' };
  const rejectButtonStyle = { padding: '0.8rem 1.5rem', border: 'none', background: '#dc3545', color: 'white', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold' };
  const viewerContainerStyle = { border: '1px solid #ccc', borderRadius: '8px', width: '100%', height: '85vh', background: '#fff' };

  if (loading || !os) {
    return <div><Navbar /><p style={{ textAlign: 'center', marginTop: '2rem' }}>Carregando...</p></div>;
  }

  if (error) {
    return <div><Navbar /><p style={{ color: 'red', textAlign: 'center', marginTop: '2rem' }}>{error}</p></div>;
  }

  return (
    <div style={pageStyle}>
      <Navbar />
      <div style={containerStyle}>
        {/* Coluna da Esquerda: Detalhes e Ações */}
        <div>
          <h1>Detalhes da OS</h1>
          <div style={detailBoxStyle}>
            <h3>{os.title}</h3>
            <p><strong>Status:</strong> {os.status}</p>
            <p><strong>Solicitante:</strong> {os.solicitante.name}</p>
            <p><strong>Enviada em:</strong> {new Date(os.createdAt).toLocaleDateString()}</p>
          </div>
          
          {user.role === 'aprovador' && os.status === 'Pendente' && (
            <div style={actionsStyle}>
              <button onClick={() => handleUpdateStatus('Aprovada')} disabled={isSubmitting} style={approveButtonStyle}>
                {isSubmitting ? 'Processando...' : 'Aprovar'}
              </button>
              <button onClick={() => handleUpdateStatus('Reprovada')} disabled={isSubmitting} style={rejectButtonStyle}>
                {isSubmitting ? 'Processando...' : 'Reprovar'}
              </button>
            </div>
          )}
        </div>
        
        {/* Coluna da Direita: Visualizador SIMPLES com iframe */}
        <div>
          <h2>Visualização do Documento</h2>
          <div style={viewerContainerStyle}>
            <iframe
              src={os.fileUrl}
              style={{ width: '100%', height: '100%', border: 'none' }}
              title="Visualizador de OS"
            >
              <p>Seu navegador não suporta a visualização de PDFs. Por favor, baixe o arquivo para visualizá-lo.</p>
            </iframe>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OSDetailPage;