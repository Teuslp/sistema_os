import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';

const Layout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-[#0f0f0f]"> 
      <Navbar />
      <main className="flex-grow pt-16"> 
        <Outlet /> 
      </main>
    </div>
  );
};

export default Layout;