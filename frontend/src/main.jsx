import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom'; // 1. Importe o BrowserRouter
import App from './App.jsx';
import './index.css'; // Limpe o conteúdo deste arquivo se quiser

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter> {/* 2. Envolva o <App /> com ele */}
      <App />
    </BrowserRouter>
  </React.StrictMode>
);