import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';

const Layout = () => {
  return (
    // Container principal da aplicação
    <div className="min-h-screen bg-gray-100">
      {/* A Navbar é renderizada aqui */}
      <Navbar />
      
      {/* O container do conteúdo principal da página */}
      {/* 'pt-16' adiciona o padding-top de 4rem, exatamente a altura da nossa Navbar */}
      <main className="pt-16">
        {/* O Outlet renderiza a rota filha (DashboardPage, HistoryPage, etc.) */}
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;