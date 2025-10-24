import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import NewOSPage from './pages/NewOSPage.jsx';
import OSDetailPage from './pages/OSDetailPage.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import TwoFAPage from './pages/TwoFAPage.jsx';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* PÚBLICO */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/2fa" element={<TwoFAPage />} />

        {/* PROTEGIDO */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/historico" element={<HistoryPage />} />
            <Route path="/os/new" element={<NewOSPage />} />
            <Route path="/os/:id" element={<OSDetailPage />} />
          </Route>
        </Route>

        {/* ADMIN */}
        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route element={<Layout />}>
            <Route path="/admin/users" element={<AdminUsersPage />} />
          </Route>
        </Route>

        {/* REDIRECIONAMENTO PADRÃO */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </AuthProvider>
  );
}

export default App;
