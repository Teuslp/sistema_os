import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import NewOSPage from './pages/NewOSPage.jsx';
import OSDetailPage from './pages/OSDetailPage.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx'; 
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Rotas públicas não usam o layout principal */}
        <Route path="/login" element={<LoginPage />} />
        
        {/* Rotas protegidas agora são envolvidas pelo Layout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}> {/* 2. O LAYOUT ENVOLVE AS PÁGINAS */}
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/historico" element={<HistoryPage />} />
            <Route path="/os/new" element={<NewOSPage />} />
            <Route path="/os/:id" element={<OSDetailPage />} />
          </Route>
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