import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import NewOSPage from './pages/NewOSPage.jsx';
import OSDetailPage from './pages/OSDetailPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx'; // 1. IMPORTE A NOVA PÁGINA

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/os/new" element={<NewOSPage />} />
          <Route path="/os/:id" element={<OSDetailPage />} />
          <Route path="/historico" element={<HistoryPage />} /> {/* 2. ADICIONE A NOVA ROTA */}
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" />} />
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